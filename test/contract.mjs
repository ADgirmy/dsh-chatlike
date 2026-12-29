import assert from 'node:assert/strict'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import {
  GOAL_REPLAY_SOURCE_KIND,
  OPERATION_RECORD_TYPE,
  OPERATION_VERSION,
  VARIANT_RECORD_TYPE,
  buildVariantRecordData,
  buildVisibilityRecordData,
  deleteTurnsCarrier,
  foldSurfaceNodes,
  hiddenTurns,
  indexEvents,
  pathSwitchCarrier,
  planSubtreeDelete,
  shadowCarrier,
  variantProjection,
} from '../logic.js'
import { buildReplayWrites } from '../native.js'
import { messageUsageFromSummary, zeroUsageLike } from '../index.js'
import { buildCleanConversationWrites, findLeafSnapshot } from '../exporting.js'
import { HEALED_REPLAY_RECORD_TYPE, repairBranchReplayEvents } from '../session-repair.js'
import { convertPreparedConversation, prepareConversation } from '../deepseek-import.js'
import {
  LINEAGE_CONTENT_RECORD_TYPE,
  LINEAGE_CONTENT_VERSION,
  parseLineageContentAnchor,
} from '../lineage.js'

const installRoot = path.resolve(process.env.DSH_INSTALL_DIR, '..')
const load = relative => import(pathToFileURL(path.join(installRoot, relative)).href)
const { foldSurface, validateSessionLog } = await load('dsh-session-store/lib/index.js')
const { SESSION_FORMAT_VERSION, KNOWN_SESSION_EVENT_TYPES } = await load('dsh-session/lib/index.js')
const { restoreReleasedV4Artifact } = await load('dsh-session-format-v3-to-v4/lib/index.js')
const { deriveTurnTokenUsage } = await load('dsh-token-meter/lib/types/client.js')
const { foldGoal } = await load('dsh-goal/lib/index.js')

function event(seq, type, data, extra = {}) {
  return { seq, time: seq, type, data, ...extra }
}

function fixture() {
  return [
    event(0, 'turn/start', { turn: 1 }),
    event(1, 'step/start', { turn: 1, step: 1 }),
    event(2, 'system/message', {
      turn: 1,
      step: 1,
      message: { id: 's', role: 'system', content: [], source: { kind: 'system-prompt' } },
    }, { surfaceOp: 'append' }),
    event(3, 'user/message', {
      id: 'u1',
      role: 'user',
      content: [{ type: 'text', text: 'first prompt' }],
      source: { kind: 'user' },
    }, { surfaceOp: 'append' }),
    event(4, 'assistant/message', {
      turn: 1,
      step: 1,
      message: {
        id: 'a1',
        role: 'assistant',
        content: [{ type: 'text', text: 'first answer' }],
        source: { kind: 'model', provider: 'p', model: 'm', replayState: { old: true } },
      },
      stream: [],
    }, { surfaceOp: 'append' }),
    event(5, 'step/end', { turn: 1, step: 1 }),
    event(6, 'turn/end', { turn: 1, reason: { kind: 'completed' } }),
    event(7, 'turn/start', { turn: 2 }),
    event(8, 'step/start', { turn: 2, step: 1 }),
    event(9, 'user/message', {
      id: 'u2',
      role: 'user',
      content: [{ type: 'text', text: 'second prompt' }],
      source: { kind: 'user' },
    }, { surfaceOp: 'append' }),
    event(10, 'assistant/message', {
      turn: 2,
      step: 1,
      message: {
        id: 'a2',
        role: 'assistant',
        content: [{ type: 'text', text: 'second answer' }],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
    }, { surfaceOp: 'append' }),
    event(11, 'step/end', { turn: 2, step: 1 }),
    event(12, 'turn/end', { turn: 2, reason: { kind: 'completed' } }),
  ]
}

function fixtureWithTail() {
  return [
    ...fixture(),
    event(13, 'turn/start', { turn: 3 }),
    event(14, 'step/start', { turn: 3, step: 1 }),
    event(15, 'user/message', {
      id: 'u3',
      role: 'user',
      content: [{ type: 'text', text: 'third prompt' }],
      source: { kind: 'user' },
    }, { surfaceOp: 'append' }),
    event(16, 'assistant/message', {
      turn: 3,
      step: 1,
      message: {
        id: 'a3',
        role: 'assistant',
        content: [{ type: 'text', text: 'third answer' }],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
    }, { surfaceOp: 'append' }),
    event(17, 'step/end', { turn: 3, step: 1 }),
    event(18, 'turn/end', { turn: 3, reason: { kind: 'completed' } }),
  ]
}

function fixtureWithToolTail() {
  return [
    event(0, 'turn/start', { turn: 1 }),
    event(1, 'step/start', { turn: 1, step: 1 }),
    event(2, 'system/message', {
      turn: 1,
      step: 1,
      message: { id: 's', role: 'system', content: [], source: { kind: 'system-prompt' } },
    }, { surfaceOp: 'append' }),
    event(3, 'user/message', {
      id: 'u1',
      role: 'user',
      content: [{ type: 'text', text: 'first prompt' }],
      source: { kind: 'user' },
    }, { surfaceOp: 'append' }),
    event(4, 'assistant/message', {
      turn: 1,
      step: 1,
      message: {
        id: 'a1',
        role: 'assistant',
        content: [{ type: 'text', text: 'first answer' }],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
    }, { surfaceOp: 'append' }),
    event(5, 'step/end', { turn: 1, step: 1 }),
    event(6, 'turn/end', { turn: 1, reason: { kind: 'completed' } }),
    event(7, 'turn/start', { turn: 2 }),
    event(8, 'step/start', { turn: 2, step: 1 }),
    event(9, 'user/message', {
      id: 'u2',
      role: 'user',
      content: [{ type: 'text', text: 'second prompt' }],
      source: { kind: 'user' },
    }, { surfaceOp: 'append' }),
    event(10, 'assistant/message', {
      turn: 2,
      step: 1,
      message: {
        id: 'a2-tool',
        role: 'assistant',
        content: [
          { type: 'reasoning', text: 'need a lookup' },
          { type: 'tool-call', id: 'call-1', name: 'lookup', arguments: '{}' },
        ],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
    }, { surfaceOp: 'append' }),
    event(11, 'tool/call', { turn: 2, step: 1, callId: 'call-1', name: 'lookup', arguments: '{}' }),
    event(12, 'tool/result', {
      turn: 2,
      step: 1,
      message: {
        id: 'tr-1',
        role: 'tool',
        toolCallId: 'call-1',
        source: { kind: 'tool', callId: 'call-1' },
        content: [{ type: 'text', text: 'found' }],
      },
    }, { surfaceOp: 'append', sourceEventSeqs: [10] }),
    event(13, 'step/end', { turn: 2, step: 1 }),
    event(14, 'step/start', { turn: 2, step: 2 }),
    event(15, 'assistant/message', {
      turn: 2,
      step: 2,
      message: {
        id: 'a2-final',
        role: 'assistant',
        content: [
          { type: 'reasoning', text: 'got it' },
          { type: 'text', text: 'second answer' },
        ],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
    }, { surfaceOp: 'append' }),
    event(16, 'step/end', { turn: 2, step: 2 }),
    event(17, 'turn/end', { turn: 2, reason: { kind: 'completed' } }),
  ]
}

function appendEvent(events, type, data, intent) {
  const seq = events.reduce((max, item) => Math.max(max, item.seq), -1) + 1
  const item = event(seq, type, data)
  if (intent?.surfaceOp !== undefined) item.surfaceOp = intent.surfaceOp
  if (intent?.sourceEventSeqs !== undefined) item.sourceEventSeqs = intent.sourceEventSeqs
  events.push(item)
  return item
}

function appendReplay(events, writes) {
  for (const write of writes) {
    const item = appendEvent(events, write.type, write.data, {
      ...(write.surfaceOp === undefined ? {} : { surfaceOp: write.surfaceOp }),
      ...(write.sourceEventSeqs === undefined ? {} : { sourceEventSeqs: write.sourceEventSeqs }),
    })
    write.__landedSeq = item.seq
  }
  return writes
}

function header(id) {
  return {
    version: SESSION_FORMAT_VERSION,
    id,
    createdAt: 1,
    cwd: 'C:/work',
    isSeeded: false,
    agentPreset: 'standard',
  }
}

function validateStoredV4Log(headerValue, events, inheritedEventCount = 0) {
  const { type: _physicalType, ...logicalHeader } = headerValue
  restoreReleasedV4Artifact({
    header: { delegationDepth: 0, ...logicalHeader },
    inheritedEventCount,
    events,
  }, KNOWN_SESSION_EVENT_TYPES)
}

testContract('the fixture log is valid', () => {
  const events = fixture()
  validateSessionLog(header('source'), events, undefined, undefined, [])
})

testContract('a branch variant record is accepted and the real fold projects message text', () => {
  const projection = variantProjection()
  const record = event(13, VARIANT_RECORD_TYPE, buildVariantRecordData([
    { seq: 3, messageId: 'u1', text: 'edited prompt' },
    { seq: 4, messageId: 'a1', text: 'edited answer' },
  ]), { ignorable: true })
  const events = [...fixture(), record]
  validateSessionLog(header('source'), events, undefined, undefined, [projection])
  const folded = foldSurface(events, [projection])
  assert.deepEqual(folded.nodes, [2, 3, 4, 9, 10])
  const user = folded.projectedMessages.get(3)
  assert.equal(user.id, 'u1')
  assert.deepEqual(user.content, [{ type: 'text', text: 'edited prompt' }])
  const assistant = folded.projectedMessages.get(4)
  assert.equal(assistant.id, 'a1')
  assert.deepEqual(assistant.content, [{ type: 'text', text: 'edited answer' }])
  assert.equal(assistant.source.replayState.old, true)
  // The original event still holds the native text.
  assert.equal(events.find(item => item.seq === 4).data.message.content[0].text, 'first answer')
  // With the owning plugin disabled, the ignorable record is skipped rather
  // than making the session unreadable.
  const cold = foldSurface(events, [])
  assert.deepEqual(cold.nodes, [2, 3, 4, 9, 10])
  validateSessionLog(header('source'), events, undefined, undefined, [])
})

testContract('a lineage content anchor is ignorable and stays off the surface', () => {
  const anchor = event(13, LINEAGE_CONTENT_RECORD_TYPE, parseLineageContentAnchor({
    version: LINEAGE_CONTENT_VERSION,
    sessionId: 'source',
    role: 'assistant',
    messageId: 'orphan-answer',
    content: [{ type: 'text', text: 'orphan answer' }],
  }), { ignorable: true })
  const events = [...fixture(), anchor]
  validateSessionLog(header('source'), events, undefined, undefined, [])
  const folded = foldSurface(events, [])
  assert.deepEqual(folded.nodes, [2, 3, 4, 9, 10])
  assert.equal(anchor.ignorable, true)
  assert.equal(anchor.surfaceOp, undefined)
})

testContract('a visibility record is accepted and the real fold hides and restores target messages', () => {
  const projection = variantProjection()
  const targets = [{ seq: 3, messageId: 'u1' }, { seq: 4, messageId: 'a1' }]
  const hide = event(13, VARIANT_RECORD_TYPE, buildVisibilityRecordData('hide', targets), { ignorable: true })
  const events = [...fixture(), hide]
  validateSessionLog(header('source'), events, undefined, undefined, [projection])
  const folded = foldSurface(events, [projection])
  assert.deepEqual(folded.nodes, [2, 3, 4, 9, 10])
  const hiddenUser = folded.projectedMessages.get(3)
  assert.equal(hiddenUser.id, 'u1')
  assert.equal(hiddenUser.role, 'user')
  assert.deepEqual(hiddenUser.content, [{ type: 'text', text: '\u200b' }])
  assert.equal(JSON.stringify(hiddenUser).includes('first prompt'), false)
  const hiddenAssistant = folded.projectedMessages.get(4)
  assert.equal(hiddenAssistant.id, 'a1')
  assert.equal(hiddenAssistant.role, 'assistant')
  assert.deepEqual(hiddenAssistant.content, [{ type: 'text', text: '\u200b' }])
  assert.equal(hiddenAssistant.source.replayState, undefined)

  const show = event(14, VARIANT_RECORD_TYPE, buildVisibilityRecordData('show', targets), { ignorable: true })
  const restoredEvents = [...events, show]
  validateSessionLog(header('source'), restoredEvents, undefined, undefined, [projection])
  const restored = foldSurface(restoredEvents, [projection])
  assert.deepEqual(restored.projectedMessages.get(3).content, fixture().find(item => item.seq === 3).data.content)
  assert.deepEqual(restored.projectedMessages.get(4).content, fixture().find(item => item.seq === 4).data.message.content)
  // With the plugin disabled the ignorable record is skipped and the raw
  // conversation remains readable; hiding is a projection, not log erasure.
  const cold = foldSurface(events, [])
  assert.deepEqual(cold.nodes, [2, 3, 4, 9, 10])
  assert.equal(cold.projectedMessages.get(3), undefined)
  validateSessionLog(header('source'), events, undefined, undefined, [])
})

testContract('a subtree delete carrier is accepted and retires every visible turn after it', () => {
  const events = fixtureWithTail()
  const index = indexEvents(events)
  const surface = foldSurface(events, []).nodes
  const plan = planSubtreeDelete(surface, 2, index)
  assert.deepEqual(plan.shadowedSeqs, [9, 10, 15, 16])
  assert.deepEqual(plan.deletedTurns, [2, 3])
  const carrier = deleteTurnsCarrier(plan.deletedTurns, 'carrier-subtree')
  const appended = event(19, 'user/message', carrier, {
    surfaceOp: { op: 'replace', startSeq: plan.startSeq, endSeq: plan.endSeq },
    sourceEventSeqs: plan.shadowedSeqs,
  })
  const next = [...events, appended]
  validateSessionLog(header('source'), next, undefined, undefined, [])
  assert.deepEqual(foldSurface(next, []).nodes, [2, 3, 4, 19])
  assert.deepEqual(hiddenTurns(next), [2, 3])
  assert.deepEqual(carrier.source.deletedTurns, [2, 3])
  assert.equal(carrier.source.deleteTurn, undefined)
})

testContract('a native mask plus later-turn replay is accepted by the real validator', () => {
  const events = fixtureWithTail()
  const surface = foldSurfaceNodes(events).nodes
  const targetPromptSeq = 9
  const shadowed = surface.slice(surface.indexOf(targetPromptSeq))
  assert.deepEqual(shadowed, [9, 10, 15, 16])
  const maskedTurns = [2, 3]
  const carrier = shadowCarrier({
    id: 'native-mask',
    operationId: 'op-1',
    requestId: 'request-1',
    targetPromptSeq: 9,
    targetAssistantSeq: 10,
    targetTurn: 2,
    maskedTurns,
  })
  appendEvent(events, 'user/message', carrier, {
    surfaceOp: { op: 'replace', startSeq: 9, endSeq: 16 },
    sourceEventSeqs: shadowed,
  })
  validateSessionLog(header('source'), events, undefined, undefined, [])
  assert.deepEqual(hiddenTurns(events), [2, 3])

  // The official prompt's new turn (what the browser sees streaming).
  const regeneratedTurn = 4
  appendEvent(events, 'turn/start', { turn: regeneratedTurn })
  appendEvent(events, 'step/start', { turn: regeneratedTurn, step: 1 })
  appendEvent(events, 'user/message', {
    id: 'u-new',
    role: 'user',
    content: [{ type: 'text', text: 'second prompt' }],
    source: { kind: 'user', rpcId: 'request-1' },
  }, { surfaceOp: 'append' })
  appendEvent(events, 'assistant/message', {
    turn: regeneratedTurn,
    step: 1,
    message: {
      id: 'a-new',
      role: 'assistant',
      content: [{ type: 'text', text: 'fresh answer' }],
      source: { kind: 'model', provider: 'p', model: 'm' },
    },
    stream: [],
  }, { surfaceOp: 'append' })
  appendEvent(events, 'step/end', { turn: regeneratedTurn, step: 1 })
  appendEvent(events, 'turn/end', { turn: regeneratedTurn, reason: { kind: 'completed' } })

  const plan = { shadowed, promptSeq: targetPromptSeq, turn: 2 }
  const nextSeq = events.reduce((max, item) => Math.max(max, item.seq), -1) + 1
  const writes = buildReplayWrites({
    events,
    plan,
    promptCopied: false,
    baseTurn: regeneratedTurn + 1,
    startSeq: nextSeq,
    operationId: 'op-1',
  })
  assert.ok(writes.length > 0)
  appendReplay(events, writes)
  validateSessionLog(header('source'), events, undefined, undefined, [])

  const finalSurface = foldSurfaceNodes(events).nodes
  const finalEvents = events.filter(item => finalSurface.includes(item.seq))
  const copied = finalEvents.filter(item => (
    item.type === 'user/message' && item.data.source?.branchReplayOriginalSeq === 15
  ))
  assert.equal(copied.length, 1)
  const copiedAssistant = finalEvents.find(item => (
    item.type === 'assistant/message' && item.data.message.source?.branchReplayOriginalSeq === 16
  ))
  assert.ok(copiedAssistant)
  assert.equal(copiedAssistant.data.message.content[0].text, 'third answer')
  assert.equal(finalSurface.includes(9), false)
  assert.equal(finalSurface.includes(10), false)
})

testContract('a rollback replay restores the masked turn and tail with valid events', () => {
  const events = fixtureWithTail()
  const surface = foldSurfaceNodes(events).nodes
  const shadowed = surface.slice(surface.indexOf(9))
  const carrier = shadowCarrier({
    id: 'rollback-mask',
    operationId: 'op-2',
    requestId: 'request-2',
    targetPromptSeq: 9,
    targetAssistantSeq: 10,
    targetTurn: 2,
    maskedTurns: [2, 3],
  })
  appendEvent(events, 'user/message', carrier, {
    surfaceOp: { op: 'replace', startSeq: 9, endSeq: 16 },
    sourceEventSeqs: shadowed,
  })
  const nextSeq = events.reduce((max, item) => Math.max(max, item.seq), -1) + 1
  const writes = buildReplayWrites({
    events,
    plan: { shadowed, promptSeq: 9, turn: 2 },
    promptCopied: true,
    baseTurn: 4,
    startSeq: nextSeq,
    operationId: 'op-2',
  })
  appendReplay(events, writes)
  validateSessionLog(header('source'), events, undefined, undefined, [])
  const finalSurface = foldSurfaceNodes(events).nodes
  const finalEvents = events.filter(item => finalSurface.includes(item.seq))
  assert.equal(finalEvents.some(item => item.type === 'user/message' && item.data.source?.branchReplayOriginalSeq === 9), true)
  assert.equal(finalEvents.some(item => item.type === 'assistant/message' && item.data.message.source?.branchReplayOriginalSeq === 10), true)
  assert.equal(finalEvents.some(item => item.type === 'user/message' && item.data.source?.branchReplayOriginalSeq === 15), true)
})

testContract('a path-switch carrier and replayed descendants are accepted by the real validator', () => {
  const events = fixtureWithTail()
  const surface = foldSurfaceNodes(events).nodes
  const tail = surface.slice(surface.indexOf(4) + 1)
  assert.deepEqual(tail, [9, 10, 15, 16])
  const carrier = pathSwitchCarrier({
    id: 'path-switch',
    operationId: 'op-path',
    targetPromptSeq: 3,
    targetAssistantSeq: 4,
    targetTurn: 1,
    maskedTurns: [2, 3],
  })
  appendEvent(events, 'user/message', carrier, {
    surfaceOp: { op: 'replace', startSeq: 9, endSeq: 16 },
    sourceEventSeqs: tail,
  })
  validateSessionLog(header('source'), events, undefined, undefined, [])
  assert.deepEqual(hiddenTurns(events), [2, 3])

  const nextSeq = events.reduce((max, item) => Math.max(max, item.seq), -1) + 1
  const writes = buildReplayWrites({
    events,
    plan: { shadowed: tail, promptSeq: -1, turn: 0 },
    promptCopied: true,
    baseTurn: 4,
    startSeq: nextSeq,
    operationId: 'op-path',
    turnOrder: [2, 3],
  })
  appendReplay(events, writes)
  validateSessionLog(header('source'), events, undefined, undefined, [])
  assert.deepEqual(hiddenTurns(events), [2, 3])
  const finalSurface = foldSurfaceNodes(events).nodes
  assert.equal(events.some(item => finalSurface.includes(item.seq)
    && item.type === 'user/message'
    && item.data.source?.branchReplayOriginalSeq === 9), true)
  assert.equal(events.some(item => finalSurface.includes(item.seq)
    && item.type === 'assistant/message'
    && item.data.message.source?.branchReplayOriginalSeq === 16), true)

  const secondSurface = foldSurfaceNodes(events).nodes
  const secondTail = secondSurface.slice(secondSurface.indexOf(4) + 1)
  const secondCarrier = pathSwitchCarrier({
    id: 'path-switch-2',
    operationId: 'op-path-2',
    targetPromptSeq: 3,
    targetAssistantSeq: 4,
    targetTurn: 1,
    maskedTurns: [4, 5],
  })
  appendEvent(events, 'user/message', secondCarrier, {
    surfaceOp: { op: 'replace', startSeq: secondTail[0], endSeq: secondTail[secondTail.length - 1] },
    sourceEventSeqs: secondTail,
  })
  validateSessionLog(header('source'), events, undefined, undefined, [])
  assert.deepEqual(hiddenTurns(events), [2, 3, 4, 5])
})

testContract('a replayed later turn keeps paired tool calls and remaps tool-result source seqs', () => {
  const events = fixtureWithToolTail()
  validateSessionLog(header('source'), events, undefined, undefined, [])
  const surface = foldSurfaceNodes(events).nodes
  const shadowed = surface.slice(surface.indexOf(3))
  const carrier = shadowCarrier({
    id: 'tool-mask',
    operationId: 'op-tool',
    requestId: 'request-tool',
    targetPromptSeq: 3,
    targetAssistantSeq: 4,
    targetTurn: 1,
    maskedTurns: [1, 2],
  })
  appendEvent(events, 'user/message', carrier, {
    surfaceOp: { op: 'replace', startSeq: 3, endSeq: 15 },
    sourceEventSeqs: shadowed,
  })
  const generatedTurn = 3
  appendEvent(events, 'turn/start', { turn: generatedTurn })
  appendEvent(events, 'step/start', { turn: generatedTurn, step: 1 })
  appendEvent(events, 'user/message', {
    id: 'u-new',
    role: 'user',
    content: [{ type: 'text', text: 'first prompt' }],
    source: { kind: 'user', rpcId: 'request-tool' },
  }, { surfaceOp: 'append' })
  appendEvent(events, 'assistant/message', {
    turn: generatedTurn,
    step: 1,
    message: {
      id: 'a-new',
      role: 'assistant',
      content: [{ type: 'text', text: 'fresh answer' }],
      source: { kind: 'model', provider: 'p', model: 'm' },
    },
    stream: [],
  }, { surfaceOp: 'append' })
  appendEvent(events, 'step/end', { turn: generatedTurn, step: 1 })
  appendEvent(events, 'turn/end', { turn: generatedTurn, reason: { kind: 'completed' } })

  const nextSeq = events.reduce((max, item) => Math.max(max, item.seq), -1) + 1
  const writes = buildReplayWrites({
    events,
    plan: { shadowed, promptSeq: 3, turn: 1 },
    promptCopied: false,
    baseTurn: generatedTurn + 1,
    startSeq: nextSeq,
    operationId: 'op-tool',
    turnOrder: [2],
  })
  appendReplay(events, writes)
  validateSessionLog(header('source'), events, undefined, undefined, [])
  const finalSurface = foldSurfaceNodes(events).nodes
  const copiedCall = events.find(item => (
    item.type === 'assistant/message'
    && item.data.message.source?.branchReplayOriginalSeq === 10
  ))
  const copiedResult = events.find(item => (
    item.type === 'tool/result'
    && item.data.message.source?.branchReplayOriginalSeq === 12
  ))
  assert.ok(copiedCall)
  assert.ok(copiedResult)
  assert.deepEqual(copiedResult.sourceEventSeqs, [copiedCall.seq])
  assert.equal(finalSurface.includes(copiedCall.seq), true)
  assert.equal(finalSurface.includes(copiedResult.seq), true)
})

testContract('a path switch reuses the newest tool-result replacement under its original turn', () => {
  const events = fixtureWithToolTail()

  // DSH's tool-result pruner appends the replacement while the next turn is
  // open but before its first step starts.  The replacement keeps the
  // original turn/step payload, just like the pruned event in a real log.
  appendEvent(events, 'turn/start', { turn: 3 })
  appendEvent(events, 'compaction/prune', {
    shadowedRange: { start: 12, end: 12 },
    shadowedSeqs: [12],
    shadowedTokenCount: 1,
  })
  const originalResult = events.find(item => item.seq === 12)
  appendEvent(events, 'tool/result', {
    ...originalResult.data,
    message: {
      ...originalResult.data.message,
      content: [{ type: 'text', text: 'pruned result' }],
    },
  }, {
    surfaceOp: { op: 'replace', startSeq: 12, endSeq: 12 },
    sourceEventSeqs: [12],
  })
  appendEvent(events, 'step/start', { turn: 3, step: 1 })
  appendEvent(events, 'user/message', {
    id: 'u3',
    role: 'user',
    content: [{ type: 'text', text: 'third prompt' }],
    source: { kind: 'user' },
  }, { surfaceOp: 'append' })
  appendEvent(events, 'assistant/message', {
    turn: 3,
    step: 1,
    message: {
      id: 'a3',
      role: 'assistant',
      content: [{ type: 'text', text: 'third answer' }],
      source: { kind: 'model', provider: 'p', model: 'm' },
    },
    stream: [],
  }, { surfaceOp: 'append' })
  appendEvent(events, 'step/end', { turn: 3, step: 1 })
  appendEvent(events, 'turn/end', { turn: 3, reason: { kind: 'completed' } })
  validateSessionLog(header('source'), events, undefined, undefined, [])

  // Path switching collects every non-carrier turn-2 event, including both
  // the original result (12) and its later surface replacement (20).
  const shadowed = [9, 10, 12, 15, 20]
  const nextSeq = events.reduce((max, item) => Math.max(max, item.seq), -1) + 1
  const writes = buildReplayWrites({
    events,
    plan: { shadowed, promptSeq: -1, turn: 0 },
    promptCopied: true,
    baseTurn: 4,
    startSeq: nextSeq,
    operationId: 'op-pruned-tool-result',
    turnOrder: [2],
  })
  const resultWrites = writes.filter(write => write.type === 'tool/result')
  assert.equal(resultWrites.length, 1)
  assert.equal(resultWrites[0].data.turn, 4)
  assert.equal(resultWrites[0].data.message.content[0].text, 'pruned result')
  assert.equal(writes.some(write => write.type === 'turn/start' && write.data.turn === 5), false)

  appendReplay(events, writes)
  validateSessionLog(header('source'), events, undefined, undefined, [])
  validateStoredV4Log(header('source'), events)
  assert.equal(events.some(item => item.type === 'tool/result'
    && item.data.message.source?.branchReplayOriginalSeq === 12), false)
  assert.equal(events.some(item => item.type === 'tool/result'
    && item.data.message.source?.branchReplayOriginalSeq === 20), true)
})

testContract('the manual repair neutralizes an orphan replay tool result with valid references', () => {
  const events = fixtureWithToolTail()
  appendEvent(events, 'turn/start', { turn: 3 })
  appendEvent(events, 'step/start', { turn: 3, step: 1 })
  appendEvent(events, 'tool/result', {
    turn: 2,
    step: 1,
    message: {
      id: 'tr-orphan',
      role: 'tool',
      toolCallId: 'call-1',
      source: {
        kind: 'tool',
        callId: 'call-1',
        branchReplayBy: 'dsh-chatlike',
        branchReplayOriginalSeq: 12,
      },
      content: [{ type: 'text', text: 'orphan duplicate result' }],
    },
  }, { surfaceOp: 'append', sourceEventSeqs: [10] })
  appendEvent(events, 'step/end', { turn: 3, step: 1 })
  appendEvent(events, 'turn/end', { turn: 3, reason: { kind: 'completed' } })
  const shadowed = [9, 10, 12, 15, 20]
  appendEvent(events, 'compaction/prune', {
    shadowedRange: { start: 9, end: 20 },
    shadowedSeqs: shadowed,
    shadowedTokenCount: 123,
  })
  appendEvent(events, 'user/message', shadowCarrier({
    id: 'repair-mask',
    operationId: 'repair-op',
    requestId: 'repair-request',
    targetPromptSeq: 9,
    targetAssistantSeq: 15,
    targetTurn: 2,
    maskedTurns: [2, 3],
  }), {
    surfaceOp: { op: 'replace', startSeq: 9, endSeq: 20 },
    sourceEventSeqs: shadowed,
  })
  assert.throws(
    () => validateStoredV4Log(header('source'), events),
    /tool\/result does not match an open turn and step/,
  )

  const repaired = repairBranchReplayEvents(events, { estimateMessage: () => 7 })
  assert.equal(repaired.repaired, true)
  assert.deepEqual(repaired.repairedSeqs, [20])
  assert.equal(events[20].type, HEALED_REPLAY_RECORD_TYPE)
  assert.equal(events[20].ignorable, true)
  assert.deepEqual(events[23].data.shadowedSeqs, [9, 10, 12, 15])
  assert.equal(events[23].data.shadowedTokenCount, 116)
  assert.deepEqual(events[24].sourceEventSeqs, [9, 10, 12, 15])
  assert.deepEqual(events[24].surfaceOp, { op: 'replace', startSeq: 9, endSeq: 15 })
  validateSessionLog(header('source'), events, undefined, undefined, [])
  validateStoredV4Log(header('source'), events)
})

testContract('an unfinished error turn and its replay are accepted', () => {
  const events = fixture()
  const failure = { message: 'provider failed', code: 'E_TEST' }
  events.push(
    event(13, 'turn/start', { turn: 3 }),
    event(14, 'step/start', { turn: 3, step: 1 }),
    event(15, 'user/message', {
      id: 'u3',
      role: 'user',
      content: [{ type: 'text', text: 'unfinished prompt' }],
      source: { kind: 'user' },
    }, { surfaceOp: 'append' }),
    event(16, 'assistant/attempt', {
      turn: 3,
      step: 1,
      stream: [{
        type: 'chunk',
        time: 16,
        chunk: { type: 'finish', reason: { kind: 'error', failure } },
      }],
    }),
    event(17, 'step/end', { turn: 3, step: 1 }),
    event(18, 'turn/end', {
      turn: 3,
      reason: { kind: 'error', error: failure },
    }),
  )
  validateSessionLog(header('source'), events, undefined, undefined, [])
  assert.deepEqual(foldSurfaceNodes(events).nodes, [2, 3, 4, 9, 10, 15])

  const writes = buildReplayWrites({
    events,
    plan: { shadowed: [15], promptSeq: -1, turn: 0 },
    promptCopied: true,
    baseTurn: 4,
    startSeq: 19,
    operationId: 'op-unfinished',
    turnOrder: [3],
  })
  appendReplay(events, writes)
  validateSessionLog(header('source'), events, undefined, undefined, [])
  const finalSurface = foldSurfaceNodes(events).nodes
  const copiedPrompt = events.find(item => (
    item.type === 'user/message'
    && item.data.source?.branchReplayOriginalSeq === 15
  ))
  assert.ok(copiedPrompt)
  assert.equal(finalSurface.includes(copiedPrompt.seq), true)
  const copiedTurnEnd = events.find(item => (
    item.type === 'turn/end'
    && item.seq > copiedPrompt.seq
    && item.data.reason?.kind === 'error'
  ))
  assert.ok(copiedTurnEnd)
})

testContract('a native operation journal record is accepted and stays off the surface', () => {
  const events = fixture()
  const pending = event(13, OPERATION_RECORD_TYPE, {
    version: OPERATION_VERSION,
    sessionId: 'source',
    operationId: 'op-contract',
    phase: 'pending',
    startedAt: 1,
    plan: {
      operationId: 'op-contract',
      promptRequestId: 'req-contract',
      targetPromptSeq: 9,
      targetPromptMessageId: 'u2',
      targetAssistantSeq: 10,
      targetAssistantMessageId: 'a2',
      targetTurn: 2,
      previousKey: 's1:9',
      previousExchange: null,
      replaceBranch2: null,
      branch1Text: 'second prompt',
      previousAssistantText: 'second answer',
      shadowed: [9, 10],
      maskedTurns: [2],
    },
  }, { ignorable: true })
  const settled = event(14, OPERATION_RECORD_TYPE, {
    version: OPERATION_VERSION,
    sessionId: 'source',
    operationId: 'op-contract',
    phase: 'settled',
    outcome: 'rolled-back',
    at: 2,
  }, { ignorable: true })
  const log = [...events, pending, settled]
  validateSessionLog(header('source'), log, undefined, undefined, [])
  assert.deepEqual(foldSurfaceNodes(log).nodes, [2, 3, 4, 9, 10])
})

testContract('a replayed turn keeps the exact token usage shown by DSH', () => {
  const usage = { inputTokens: 100, outputTokens: 20, totalTokens: 120 }
  const secondUsage = { inputTokens: 50, outputTokens: 10, totalTokens: 60 }
  const usageMessage = (seq, turn, step, id, text, sample) => event(seq, 'assistant/message', {
    turn,
    step,
    message: {
      id,
      role: 'assistant',
      content: [{ type: 'text', text }],
      source: { kind: 'model', provider: 'p', model: 'm' },
    },
    stream: [],
    usage: sample,
  })
  const original = [
    event(0, 'turn/start', { turn: 1 }),
    event(1, 'step/start', { turn: 1, step: 1 }),
    usageMessage(2, 1, 1, 'answer-1', 'first step', usage),
    event(3, 'step/end', { turn: 1, step: 1 }),
    event(4, 'step/start', { turn: 1, step: 2 }),
    usageMessage(5, 1, 2, 'answer-2', 'final step', secondUsage),
    event(6, 'step/end', { turn: 1, step: 2 }),
    event(7, 'turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]
  const summary = deriveTurnTokenUsage(original)
  assert.deepEqual(summary, {
    uncachedInputTokens: 150,
    outputTokens: 30,
    totalTokens: 180,
    routes: [{ provider: 'p', model: 'm' }],
  })
  const sample = messageUsageFromSummary(summary)
  assert.deepEqual(sample, { inputTokens: 150, outputTokens: 30, totalTokens: 180 })
  const replayed = [
    event(10, 'turn/start', { turn: 2 }),
    event(11, 'step/start', { turn: 2, step: 1 }),
    usageMessage(12, 2, 1, 'answer-1-copy', 'first step', zeroUsageLike(sample)),
    event(13, 'step/end', { turn: 2, step: 1 }),
    event(14, 'step/start', { turn: 2, step: 2 }),
    usageMessage(15, 2, 2, 'answer-2-copy', 'final step', sample),
    event(16, 'step/end', { turn: 2, step: 2 }),
    event(17, 'turn/end', { turn: 2, reason: { kind: 'completed' } }),
  ]
  assert.deepEqual(deriveTurnTokenUsage(replayed), summary)
})

testContract('a leaf snapshot rebuilds into a clean standalone conversation log', () => {
  const events = fixtureWithTail()
  const snapshot = findLeafSnapshot(events, 'a2')
  assert.equal(snapshot.seq, 12)
  assert.deepEqual(snapshot.nodes, [2, 3, 4, 9, 10])
  const writes = buildCleanConversationWrites({
    events,
    snapshot,
    startSeq: 0,
    baseTurn: 1,
    operationId: 'export-contract',
  })
  const log = []
  appendReplay(log, writes)
  validateSessionLog(header('exported-version'), log, undefined, undefined, [])
  assert.equal(writes.some(write => write.type === 'assistant/message'
    && write.data.message.id === 'a2'), false)
  assert.equal(JSON.stringify(log).includes('third prompt'), false)
  assert.equal(JSON.stringify(log).includes('second answer'), true)
  assert.equal(log.filter(item => item.type === 'turn/end').length, 2)
})

testContract('the DSH session surface accepts an assistant image content block', () => {
  const events = fixture()
  events.find(item => item.seq === 4).data.message.content.push({
    type: 'image',
    attachment: {
      attachmentId: 'assistant-image-contract',
      mediaType: 'image/png',
      bytes: 3,
      width: 1,
      height: 1,
      name: 'diagram.png',
    },
  })
  validateSessionLog(header('assistant-image-contract'), events, undefined, undefined, [])
})

testContract('a Chatlike delete carrier leaves the DSH goal fold and rounds intact', () => {
  const goalEvents = [
    {
      seq: 0,
      time: 0,
      type: 'goal/change',
      data: {
        kind: 'goal/change',
        version: 1,
        operation: 'create',
        goal: {
          id: 'goal-contract',
          revision: 1,
          objective: 'finish the goal contract',
          phase: 'active',
          maxGoalRounds: 8,
        },
        roundsStarted: 0,
        createdAt: 0,
        updatedAt: 0,
      },
    },
    {
      seq: 1,
      time: 1,
      type: 'user/message',
      data: {
        id: 'goal-round-contract',
        role: 'user',
        source: {
          kind: 'goal',
          goalId: 'goal-contract',
          revision: 1,
          round: 1,
        },
        content: [{ type: 'text', text: '<goal_round>Round: 1/8' }],
      },
      surfaceOp: 'append',
    },
  ]
  const before = foldGoal(goalEvents)
  assert.equal(before.roundsStarted, 1)
  const after = foldGoal([
    ...goalEvents,
    {
      seq: 2,
      time: 2,
      type: 'user/message',
      data: deleteTurnsCarrier([2], 'delete-goal-round'),
      surfaceOp: { op: 'replace', startSeq: 1, endSeq: 1 },
    },
  ])
  assert.deepEqual(after, before)
})

testContract('a copied goal prompt stays replay data in the DSH goal fold', () => {
  const events = fixture()
  const goalPrompt = events.find(item => item.seq === 9)
  goalPrompt.data = {
    ...goalPrompt.data,
    source: {
      kind: 'goal',
      goalId: 'goal-contract',
      revision: 1,
      round: 1,
    },
    content: [{ type: 'text', text: '<goal_round>Round: 1/8' }],
  }
  const snapshot = findLeafSnapshot(events, 'a2')
  assert.ok(snapshot)
  const writes = buildCleanConversationWrites({
    events,
    snapshot,
    startSeq: 0,
    baseTurn: 1,
    operationId: 'goal-replay-contract',
  })
  const copied = writes.find(write => (
    write.type === 'user/message' && write.replayOf === goalPrompt.seq
  ))
  assert.ok(copied)
  assert.equal(copied.data.source.kind, GOAL_REPLAY_SOURCE_KIND)
  const goalEvents = [
    {
      seq: 0,
      time: 0,
      type: 'goal/change',
      data: {
        kind: 'goal/change',
        version: 1,
        operation: 'create',
        goal: {
          id: 'goal-contract',
          revision: 1,
          objective: 'finish the goal contract',
          phase: 'active',
          maxGoalRounds: 8,
        },
        roundsStarted: 0,
        createdAt: 0,
        updatedAt: 0,
      },
    },
    {
      ...goalPrompt,
      seq: 1,
      time: 1,
    },
  ]
  const before = foldGoal(goalEvents)
  assert.equal(before.roundsStarted, 1)
  const after = foldGoal([
    ...goalEvents,
    {
      seq: 2,
      time: 2,
      type: 'user/message',
      data: copied.data,
      surfaceOp: 'append',
    },
  ])
  assert.deepEqual(after, before)
})

function deepseekBranchImportFixture() {
  const time = index => `2026-01-01T00:00:${String(index).padStart(2, '0')}Z`
  const message = (id, parentId, role, content, index) => ({
    id,
    parent_id: parentId,
    role,
    status: 'FINISHED',
    inserted_at: time(index),
    fragments: [{ type: role === 'USER' ? 'REQUEST' : 'RESPONSE', content }],
  })
  return {
    id: 'conv-import-branch',
    title: 'Imported branch',
    current_message_id: 5,
    inserted_at: time(0),
    messages: [
      message(1, null, 'USER', 'root Q1', 1),
      message(2, 1, 'ASSISTANT', 'answer 2', 2),
      message(3, 1, 'ASSISTANT', 'alt root answer', 3),
      message(4, 2, 'USER', 'follow-up Q1', 4),
      message(5, 4, 'ASSISTANT', 'answer 5', 5),
      message(6, 3, 'USER', 'branch Q', 6),
      message(7, 6, 'ASSISTANT', 'answer 7', 7),
      message(8, 6, 'ASSISTANT', 'answer 8', 8),
      message(9, null, 'USER', 'other root', 9),
    ],
  }
}

testContract('DeepSeek branch import builds a stored-valid protected head and carrier', () => {
  const prepared = prepareConversation(deepseekBranchImportFixture(), { sessionId: 'session-import-branch' })
  let id = 0
  const converted = convertPreparedConversation(prepared, {
    createId: () => `id${++id}`,
    row: { insertedAt: 1, updatedAt: 9 },
    maxTitleBytes: 80,
  })
  const header = {
    version: SESSION_FORMAT_VERSION,
    id: 'session-import-branch',
    createdAt: 1,
    cwd: 'C:/work',
    isSeeded: false,
    delegationDepth: 0,
  }
  validateSessionLog(header, converted.events, undefined, undefined, [])
  restoreReleasedV4Artifact({
    header,
    inheritedEventCount: 0,
    events: structuredClone(converted.events),
  }, KNOWN_SESSION_EVENT_TYPES)
  foldSurface(converted.events, [])

  const systems = converted.events.filter(event => event.type === 'system/message')
  assert.equal(systems.length, 1)
  assert.equal(systems[0].surfaceOp, 'append')
  const carrier = converted.events.find(event => (
    event.type === 'user/message' && event.data?.source?.kind === 'plugin:dsh-chatlike/shadow'
  ))
  assert.ok(carrier)
  assert.equal(carrier.data.source.op, 'switch-path')
  assert.equal(carrier.surfaceOp?.op, 'replace')
  const surface = foldSurfaceNodes(converted.events)
  assert.equal(converted.events[surface.nodes[0]].type, 'system/message')
})

function testContract(name, fn) {
  try {
    fn()
    console.log(`ok - ${name}`)
  } catch (error) {
    console.error(`not ok - ${name}`)
    console.error(error)
    process.exitCode = 1
  }
}
