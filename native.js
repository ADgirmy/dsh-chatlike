// Native-agent regeneration helpers for dsh-chatlike.
//
// The replay writer is adapted from the MIT-licensed dsh-rerun-turn plugin
// (https://github.com/DDDMUC/dsh-rerun-turn, lib/index.js), Copyright (c)
// 2026 DDDMUC.  See THIRD-PARTY-NOTICES.md for the license text.  This copy
// is trimmed for our log shape and carries our own source markers so surface
// copies can be mapped back to branch exchange anchors.

import { randomUUID } from 'node:crypto'
import {
  GOAL_REPLAY_SOURCE_KIND,
  PLUGIN_ID,
  foldSurfaceNodes,
  indexEvents,
  isPluginCarrier,
} from './logic.js'

const SURFACE_TYPES = new Set([
  'system/message',
  'developer/message',
  'user/message',
  'assistant/message',
  'tool/result',
])

/** Highest turn number mentioned by the log. */
export function lastTurnOf(events) {
  let last = 0
  for (const event of events) {
    const turn = event.data?.turn
    if (typeof turn === 'number' && turn > last) last = turn
  }
  return last
}

/** Find the user message admitted for one official prompt request. */
export function findPromptEvent(events, requestId) {
  if (typeof requestId !== 'string' || requestId === '') return undefined
  for (const event of events) {
    if (event.type !== 'user/message') continue
    if (event.data?.source?.rpcId === requestId) return event
  }
  return undefined
}

/** Find the closing turn/end for one prompt after a lower bound. */
export function findTurnEnd(events, turn, afterSeq = -Infinity) {
  if (typeof turn !== 'number') return undefined
  for (const event of events) {
    if (event.type !== 'turn/end' || event.seq <= afterSeq) continue
    if (event.data?.turn === turn) return event
  }
  return undefined
}

/**
 * Re-point the idle agent-loop turn counter after appending completed turns.
 * The loop caches its last turn until the next real prompt, so an external
 * writer must update it or the next prompt can collide with a copied turn.
 */
export function syncAgentTurn(agent, maxTurn) {
  try {
    const phase = agent?.phase
    if (!phase || typeof phase !== 'object' || typeof phase.lastTurn !== 'number' || phase.kind !== 'idle') {
      return 'unavailable'
    }
    if (maxTurn > phase.lastTurn) {
      phase.lastTurn = maxTurn
      return 'synced'
    }
    return 'already-current'
  } catch {
    return 'unavailable'
  }
}

function isSurfaceType(event) {
  return typeof event?.type === 'string' && SURFACE_TYPES.has(event.type)
}

function replaySource(source, operationId, originalSeq) {
  return {
    ...(source && typeof source === 'object' ? source : {}),
    branchReplayBy: PLUGIN_ID,
    branchReplayId: operationId,
    branchReplayOriginalSeq: originalSeq,
  }
}

/**
 * Replay history must never look like a newly admitted goal round. DSH's goal
 * fold validates every `source.kind === "goal"` prompt in the log, so a copied
 * historical round keeps its provenance fields but is marked as replay data.
 */
function replayUserSource(source, operationId, originalSeq) {
  const replayed = replaySource(source, operationId, originalSeq)
  if (replayed.kind === 'goal') replayed.kind = GOAL_REPLAY_SOURCE_KIND
  return replayed
}

/**
 * Build official-format writes that replay the shadowed surface after an
 * earlier turn.  Every copied message carries markers naming the operation and
 * original seq; tool results get their sourceEventSeqs remapped to the copied
 * assistant message.  The caller appends these writes consecutively at
 * `startSeq`.
 *
 * @param input.events - complete raw event log before appending the copies.
 * @param input.plan - `{ shadowed, promptSeq, turn }` from the operation start.
 * @param input.promptCopied - true to include the target prompt's own turn
 *  (rollback), false to replay only the turns after the target (success).
 * @param input.baseTurn - first new turn number.
 * @param input.startSeq - predicted seq of the first appended write.
 * @param input.operationId - marker id for this native operation.
 * @param input.turnOrder - optional explicit source-turn order for path replays.
 * @returns writes with `replayOf` on copied user/assistant messages.
 */
export function buildReplayWrites({
  events,
  plan,
  promptCopied,
  baseTurn,
  startSeq,
  operationId,
  turnOrder,
}) {
  const index = indexEvents(events)
  const bySeq = index.bySeq
  const shadowedSet = new Set(plan.shadowed)
  const fold = foldSurfaceNodes(events)
  const carrierTargets = new Map()
  for (const replacement of fold.replacements) carrierTargets.set(replacement.seq, replacement.shadowed)

  const turnFor = (seq) => {
    const own = index.turnOf.get(seq)
    if (typeof own === 'number') return own
    const seen = new Set([seq])
    let queue = [...(carrierTargets.get(seq) ?? [])]
    while (queue.length > 0) {
      const next = queue.shift()
      if (seen.has(next)) continue
      seen.add(next)
      const turn = index.turnOf.get(next)
      if (typeof turn === 'number') return turn
      queue = queue.concat(carrierTargets.get(next) ?? [])
    }
    return undefined
  }

  // Surface nodes keep the turn/step coordinates of their original log
  // position.  A replacement carrier appended after a turn closed may have no
  // placement; its slot is resolved through the replacement chain above.
  const placement = new Map()
  {
    let openTurn
    let openStep
    for (const event of events) {
      if (event.type === 'turn/start') {
        openTurn = event.data?.turn
        openStep = undefined
        continue
      }
      if (event.type === 'turn/end') {
        openTurn = undefined
        openStep = undefined
        continue
      }
      if (event.type === 'step/start') {
        openStep = event.data?.step
        continue
      }
      if (event.type === 'step/end') {
        openStep = undefined
        continue
      }
      if (shadowedSet.has(event.seq) && isSurfaceType(event)) placement.set(event.seq, { turn: openTurn, step: openStep })
    }
  }

  const placeOf = (seq) => {
    const event = bySeq.get(seq)
    // Explicit turn/step coordinates describe where the content belongs.
    // A later surface replacement (such as DSH's tool-result pruner) keeps the
    // original payload coordinates even though it is appended in a later turn.
    if (typeof event?.data?.turn === 'number') {
      return {
        turn: event.data.turn,
        step: typeof event.data?.step === 'number' ? event.data.step : null,
      }
    }
    const placed = placement.get(seq)
    if (placed !== undefined && typeof placed.turn === 'number') return placed
    return { turn: turnFor(seq), step: null }
  }

  // A call has one final result; later events for the same call are surface
  // replacements. Keep the newest one so the replay does not advertise a
  // second result for an already-settled tool lifecycle.
  const resultKey = (event) => {
    const callId = event.data?.message?.source?.callId ?? event.data?.callId
    return typeof callId === 'string'
      ? JSON.stringify([callId, event.data?.turn ?? null, event.data?.step ?? null])
      : undefined
  }
  const latestResultSeq = new Map()
  for (const seq of plan.shadowed) {
    const event = bySeq.get(seq)
    if (event?.type !== 'tool/result') continue
    const key = resultKey(event)
    if (key === undefined) continue
    const prior = latestResultSeq.get(key)
    if (prior === undefined || seq > prior) latestResultSeq.set(key, seq)
  }

  const copyFromTurn = promptCopied === true ? plan.turn : plan.turn + 1
  const buckets = new Map()
  for (const seq of plan.shadowed) {
    const event = bySeq.get(seq)
    if (event === undefined) continue
    if (event.type === 'tool/result') {
      const key = resultKey(event)
      if (key !== undefined && latestResultSeq.get(key) !== seq) continue
    }
    const place = placeOf(seq)
    if (typeof place.turn !== 'number' || place.turn < copyFromTurn) continue
    let bucket = buckets.get(place.turn)
    if (bucket === undefined) {
      bucket = { level: [], steps: new Map() }
      buckets.set(place.turn, bucket)
    }
    if (place.step === null) {
      bucket.level.push(event)
    } else {
      const list = bucket.steps.get(place.step)
      if (list === undefined) bucket.steps.set(place.step, [event])
      else list.push(event)
    }
  }

  const bracketOf = (type, turn, step) => events.find((event) => (
    event.type === type
    && event.data
    && event.data.turn === turn
    && (step === undefined || event.data.step === step)
  ))
  const callIdsOf = (turn, step) => events.filter((event) => (
    event.type === 'tool/call'
    && event.data
    && event.data.turn === turn
    && event.data.step === step
  ))
  const orderedTurns = Array.isArray(turnOrder)
    ? [...new Set(turnOrder.filter(turn => buckets.has(turn)))]
    : []
  const missingTurns = [...buckets.keys()]
    .filter(turn => !orderedTurns.includes(turn))
    .sort((left, right) => left - right)
  const range = []
  for (const turn of [...orderedTurns, ...missingTurns]) {
    const bucket = buckets.get(turn)
    range.push(bracketOf('turn/start', turn) ?? { type: 'turn/start', data: { turn } })
    for (const event of bucket.level) {
      range.push(event)
      if (event.type === 'assistant/message' && typeof event.data?.step === 'number') {
        for (const call of callIdsOf(turn, event.data.step)) {
          if (!range.includes(call)) range.push(call)
        }
      }
    }
    for (const step of [...bucket.steps.keys()].sort((left, right) => left - right)) {
      range.push(bracketOf('step/start', turn, step) ?? { type: 'step/start', data: { turn, step } })
      for (const event of bucket.steps.get(step)) {
        range.push(event)
        if (event.type === 'assistant/message' && typeof event.data?.step === 'number') {
          for (const call of callIdsOf(turn, event.data.step)) {
            if (!range.includes(call)) range.push(call)
          }
        }
      }
      range.push(bracketOf('step/end', turn, step) ?? { type: 'step/end', data: { turn, step } })
    }
    range.push(bracketOf('turn/end', turn) ?? { type: 'turn/end', data: { turn, reason: { kind: 'completed' } } })
  }

  const calledIds = new Set()
  const resultIds = new Set()
  const repairIds = new Set()
  for (const event of range) {
    if (event.type === 'tool/call') calledIds.add(event.data?.callId)
    else if (event.type === 'tool/result') {
      const resultId = event.data?.message?.source?.callId ?? event.data?.callId
      resultIds.add(resultId)
      const error = event.data?.error
      if (error?.name === 'ToolNotStartedError' && error?.code === 'TOOL_NOT_STARTED' && event.sourceEventSeqs === undefined) {
        repairIds.add(resultId)
      }
    }
  }
  const healthyIds = new Set()
  for (const id of calledIds) if (resultIds.has(id)) healthyIds.add(id)
  for (const id of repairIds) if (!calledIds.has(id)) healthyIds.add(id)
  const pairedResultIds = new Set()
  for (const id of calledIds) if (resultIds.has(id)) pairedResultIds.add(id)
  for (const id of repairIds) if (!calledIds.has(id)) pairedResultIds.add(id)

  const writes = []
  let predicted = startSeq
  let nextTurn = baseTurn
  const turnMap = new Map()
  const assistantSeqById = new Map()
  let lastAssistantSeq = null
  const seqOf = () => {
    const seq = predicted
    predicted += 1
    return seq
  }

  for (const event of range) {
    const data = event.data ?? {}
    if (event.type === 'turn/start') {
      turnMap.set(data.turn, nextTurn)
      writes.push({ type: 'turn/start', data: { turn: nextTurn } })
      seqOf()
      continue
    }
    if (event.type === 'turn/end') {
      writes.push({ type: 'turn/end', data: { turn: turnMap.get(data.turn), reason: data.reason } })
      seqOf()
      nextTurn += 1
      continue
    }
    if (event.type === 'step/start' || event.type === 'step/end') {
      writes.push({ type: event.type, data: { turn: turnMap.get(data.turn), step: data.step } })
      seqOf()
      continue
    }
    if (event.type === 'user/message') {
      if (event.seq === plan.promptSeq && promptCopied !== true) continue
      if (isPluginCarrier(event)) continue
      writes.push({
        type: 'user/message',
        surfaceOp: 'append',
        data: {
          id: randomUUID(),
          role: 'user',
          content: data.content,
          source: replayUserSource(data.source, operationId, event.seq),
        },
        replayOf: event.seq,
      })
      seqOf()
      continue
    }
    if (event.type === 'assistant/message') {
      const message = data.message ?? {}
      const source = { ...(message.source ?? {}) }
      delete source.replayState
      const content = (Array.isArray(message.content) ? message.content : [])
        .filter((block) => !(block?.type === 'tool-call' && !healthyIds.has(block.id)))
      writes.push({
        type: 'assistant/message',
        surfaceOp: 'append',
        data: {
          turn: turnMap.get(data.turn),
          step: data.step,
          message: {
            id: randomUUID(),
            role: 'assistant',
            content,
            source: replaySource(source, operationId, event.seq),
          },
          stream: [],
          ...(data.interrupted === true ? { interrupted: true } : {}),
        },
        replayOf: event.seq,
      })
      assistantSeqById.set(event.seq, predicted)
      lastAssistantSeq = predicted
      seqOf()
      continue
    }
    if (event.type === 'tool/call') {
      if (!pairedResultIds.has(data.callId)) continue
      writes.push({
        type: 'tool/call',
        data: {
          turn: turnMap.get(data.turn),
          step: data.step,
          callId: data.callId,
          name: data.name,
          arguments: data.arguments,
        },
      })
      seqOf()
      continue
    }
    if (event.type === 'tool/result') {
      const callId = data.message?.source?.callId ?? data.callId
      if (!pairedResultIds.has(callId)) continue
      const message = data.message
      const source = replaySource(message?.source, operationId, event.seq)
      let sourceEventSeqs
      if (!repairIds.has(callId)) {
        const remapped = Array.isArray(event.sourceEventSeqs)
          ? event.sourceEventSeqs.map((seq) => assistantSeqById.get(seq)).filter((seq) => typeof seq === 'number')
          : []
        if (remapped.length > 0) sourceEventSeqs = remapped
        else if (typeof lastAssistantSeq === 'number') sourceEventSeqs = [lastAssistantSeq]
      }
      const originalMessage = message ?? {}
      const rest = { ...originalMessage }
      delete rest.id
      delete rest.content
      delete rest.source
      const messageId = repairIds.has(callId) ? `interrupted-tool-result-${callId}-${predicted}` : randomUUID()
      writes.push({
        type: 'tool/result',
        surfaceOp: 'append',
        ...(sourceEventSeqs === undefined ? {} : { sourceEventSeqs }),
        data: {
          turn: turnMap.get(data.turn),
          step: data.step,
          message: {
            ...rest,
            id: messageId,
            content: originalMessage.content ?? [],
            source,
          },
          ...(data.error === undefined ? {} : { error: data.error }),
          ...(data.meta === undefined ? {} : { meta: data.meta }),
        },
      })
      seqOf()
      continue
    }
    // system/message, developer/message and every log-only record are skipped
    // on purpose: the agent loop reconciles its own system prompt.
  }
  return writes
}
