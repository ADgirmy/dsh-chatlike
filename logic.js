// Pure session-log planning for dsh-chatlike.
//
// This module has no DeepSeek Harness imports so its behavior can be tested
// with plain Node fixtures. Callers supply the current surface order produced
// by the host's official foldSurface; the functions here only reason about
// event brackets, message roles, text blocks, branch metadata, and the two
// session records this plugin writes (variant overrides and delete carriers).

export const PLUGIN_ID = 'dsh-chatlike'
export const SOURCE_KIND = `plugin:${PLUGIN_ID}/delete`
export const DELETE_OP = 'delete-turn'
export const SHADOW_SOURCE_KIND = `plugin:${PLUGIN_ID}/shadow`
export const SHADOW_OP = 'regenerate-turn'
export const PATH_SWITCH_OP = 'switch-path'
export const GOAL_REPLAY_SOURCE_KIND = 'dsh-chatlike:goal-replay'
export const PLUGIN_SOURCE_PREFIX = `plugin:${PLUGIN_ID}/`
export const VARIANT_RECORD_TYPE = `plugin:${PLUGIN_ID}/variant`
export const VARIANT_VERSION = 1
export const OPERATION_RECORD_TYPE = `plugin:${PLUGIN_ID}/operation`
export const OPERATION_VERSION = 1
export const VISIBILITY_VERSION = 2
export const EXCHANGE_VERSION = 5
export const VIRTUAL_ANSWER_PREFIX = 'dshcl-virtual-answer:'
const HIDDEN_MESSAGE_TEXT = '\u200b'

const EXPLICIT_TURN_TYPES = new Set([
  'turn/start', 'turn/end', 'step/start', 'step/end',
  'system/message', 'developer/message', 'assistant/message', 'assistant/attempt',
  'tool/call', 'tool/result',
])

const BRANCH2_KINDS = new Set(['original', 'edit', 'regenerate', 'continue', 'copy', 'unfinished'])

/** A planning failure with a small machine-readable code. */
export class LogicError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'LogicError'
    this.code = code
  }
}

/**
 * Mirror of the official surface fold for node order. Message projections do
 * not change which nodes are present, so this local version is sufficient for
 * reading a cold session; live sessions use their own authoritative surface.
 */
export function foldSurfaceNodes(events) {
  const nodes = []
  const replacements = []
  for (const event of events) {
    const op = event.surfaceOp
    if (op === undefined) continue
    if (op === 'append') {
      nodes.push(event.seq)
      continue
    }
    if (op === null || typeof op !== 'object' || op.op !== 'replace') continue
    const startIdx = nodes.indexOf(op.startSeq)
    const endIdx = nodes.indexOf(op.endSeq)
    if (startIdx === -1 || endIdx === -1 || startIdx > endIdx) continue
    const shadowed = nodes.slice(startIdx, endIdx + 1)
    nodes.splice(startIdx, endIdx - startIdx + 1, event.seq)
    replacements.push({ seq: event.seq, startSeq: op.startSeq, endSeq: op.endSeq, shadowed })
  }
  return { nodes, replacements }
}

/**
 * Index the turn brackets and event coordinates of one contiguous log.
 * Explicit event turn coordinates win; turn-less messages inherit the bracket
 * that encloses them.
 */
export function indexEvents(events) {
  const bySeq = new Map()
  for (const event of events) bySeq.set(event.seq, event)
  const turnOf = new Map()
  const brackets = []
  let current
  for (const event of events) {
    if (event.type === 'turn/start') {
      const turn = event.data?.turn
      current = { turn, startSeq: event.seq, endSeq: undefined }
      brackets.push(current)
      if (typeof turn === 'number') turnOf.set(event.seq, turn)
      continue
    }
    if (event.type === 'turn/end') {
      const turn = event.data?.turn
      if (typeof turn === 'number') turnOf.set(event.seq, turn)
      if (current !== undefined && (turn === undefined || turn === current.turn)) {
        current.endSeq = event.seq
        current = undefined
      } else if (typeof turn === 'number') {
        for (let i = brackets.length - 1; i >= 0; i -= 1) {
          if (brackets[i].turn === turn && brackets[i].endSeq === undefined) {
            brackets[i].endSeq = event.seq
            break
          }
        }
      }
      continue
    }
    let turn
    if (EXPLICIT_TURN_TYPES.has(event.type) && typeof event.data?.turn === 'number') {
      turn = event.data.turn
    } else {
      turn = current?.turn
    }
    if (typeof turn === 'number') turnOf.set(event.seq, turn)
  }
  return { bySeq, turnOf, brackets }
}

/** Highest turn number opened in the log, or 0 for an empty log. */
export function maxTurnOf(index) {
  let max = 0
  for (const bracket of index.brackets) {
    if (typeof bracket.turn === 'number' && bracket.turn > max) max = bracket.turn
  }
  return max
}

/**
 * Locate the turn bracket containing one event, preferring one with the
 * requested turn when several brackets reuse a number.
 */
export function bracketFor(index, seq, turn) {
  let fallback
  for (const bracket of index.brackets) {
    if (typeof bracket.startSeq !== 'number') continue
    const end = bracket.endSeq ?? Number.POSITIVE_INFINITY
    if (seq < bracket.startSeq || seq > end) continue
    if (turn === undefined || bracket.turn === turn) {
      if (turn !== undefined && bracket.turn === turn) return bracket
      fallback ??= bracket
    }
  }
  if (fallback !== undefined) return fallback
  if (turn !== undefined) {
    for (let i = index.brackets.length - 1; i >= 0; i -= 1) {
      if (index.brackets[i].turn === turn) return index.brackets[i]
    }
  }
  return undefined
}

/**
 * Current surface messages addressable by this plugin.
 * Human prompts use source.kind === 'user' and automatic goal rounds use
 * source.kind === 'goal'; assistant replies use their durable message id.
 * Branch data and the replay tree key off these ids, so goal rounds must be
 * represented here to keep their turns on every restored branch path.
 */
export function surfaceMessages(surfaceNodes, index) {
  const goalLockedTurns = goalProtectedTurns(surfaceNodes, index)
  const out = []
  for (const seq of surfaceNodes) {
    const event = index.bySeq.get(seq)
    if (event === undefined) continue
    if (event.type === 'user/message') {
      const sourceKind = event.data?.source?.kind
      if ((sourceKind !== 'user' && sourceKind !== 'goal' && sourceKind !== GOAL_REPLAY_SOURCE_KIND)
        || typeof event.data.id !== 'string') continue
      const turn = index.turnOf.get(seq)
      if (typeof turn !== 'number') continue
      out.push({
        messageId: event.data.id, role: 'user', turn, seq, event, sourceKind,
        goalLocked: goalLockedTurns.has(turn),
      })
      continue
    }
    if (event.type === 'assistant/message') {
      const messageId = event.data?.message?.id
      const turn = typeof event.data?.turn === 'number' ? event.data.turn : index.turnOf.get(seq)
      if (typeof messageId !== 'string' || typeof turn !== 'number') continue
      out.push({ messageId, role: 'assistant', turn, seq, event, goalLocked: goalLockedTurns.has(turn) })
    }
  }
  return out
}

/**
 * Goal-related turns are read-only history. A turn is protected when it is an
 * automatic goal round, a goal notice, or a human turn whose tools changed the
 * persisted goal (`create_goal` / `update_goal`). Walking only the current
 * surface avoids freezing unrelated history that is no longer reachable.
 */
export function goalProtectedTurns(surfaceNodes, index) {
  const turns = new Set()
  for (const seq of surfaceNodes) {
    const event = index.bySeq.get(seq)
    if (event === undefined) continue
    const turn = goalProtectedTurnOfEvent(event, index)
    if (turn !== undefined) turns.add(turn)
  }
  return turns
}

function goalProtectedTurnOfEvent(event, index) {
  if (event?.type === 'user/message') {
    const kind = event.data?.source?.kind
    if (kind === 'goal' || kind === GOAL_REPLAY_SOURCE_KIND || kind === 'tool-goal') {
      const turn = index.turnOf.get(event.seq)
      return Number.isInteger(turn) ? turn : undefined
    }
    return undefined
  }
  if (event?.type === 'tool/call'
    && (event.data?.name === 'create_goal' || event.data?.name === 'update_goal')) {
    const turn = typeof event.data?.turn === 'number' ? event.data.turn : index.turnOf.get(event.seq)
    return Number.isInteger(turn) ? turn : undefined
  }
  return undefined
}

/**
 * Turns that were goal-protected at their own turn-end snapshot. This avoids
 * rebuilding and folding the complete prefix once per reply version when a
 * branch tree has hundreds of versions; one pass over the log is enough.
 */
export function goalProtectedTurnsAtTurnEnds(events, index = indexEvents(events)) {
  const protectedTurns = new Set()
  let hasGoalMarker = false
  for (const event of events) {
    if (goalProtectedTurnOfEvent(event, index) !== undefined) {
      hasGoalMarker = true
      break
    }
  }
  if (!hasGoalMarker) return protectedTurns
  const endingTurnBySeq = new Map()
  for (const bracket of index.brackets) {
    if (typeof bracket.endSeq === 'number' && Number.isInteger(bracket.turn)) {
      endingTurnBySeq.set(bracket.endSeq, bracket.turn)
    }
  }
  const nodes = []
  const goalCountByTurn = new Map()
  const adjustGoal = (seq, delta) => {
    const turn = goalProtectedTurnOfEvent(index.bySeq.get(seq), index)
    if (turn === undefined) return
    const next = (goalCountByTurn.get(turn) ?? 0) + delta
    if (next === 0) goalCountByTurn.delete(turn)
    else goalCountByTurn.set(turn, next)
  }
  for (const event of events) {
    const op = event.surfaceOp
    if (op === 'append') {
      nodes.push(event.seq)
      adjustGoal(event.seq, 1)
    } else if (op !== null && typeof op === 'object' && op.op === 'replace') {
      const startIdx = nodes.indexOf(op.startSeq)
      const endIdx = nodes.indexOf(op.endSeq)
      if (startIdx !== -1 && endIdx !== -1 && startIdx <= endIdx) {
        for (let idx = startIdx; idx <= endIdx; idx += 1) adjustGoal(nodes[idx], -1)
        nodes.splice(startIdx, endIdx - startIdx + 1, event.seq)
        adjustGoal(event.seq, 1)
      }
    }
    const endingTurn = endingTurnBySeq.get(event.seq)
    if (endingTurn !== undefined && (goalCountByTurn.get(endingTurn) ?? 0) > 0) {
      protectedTurns.add(endingTurn)
    }
  }
  return protectedTurns
}

/** Map durable message ids to their current surface coordinates. */
export function messageIndex(surfaceNodes, index) {
  const map = new Map()
  for (const item of surfaceMessages(surfaceNodes, index)) map.set(item.messageId, item)
  return map
}

/** The current human prompt of one turn, when it is still on the surface. */
export function humanPromptOfTurn(surfaceNodes, turn, index) {
  for (const item of surfaceMessages(surfaceNodes, index)) {
    if (item.role === 'user' && item.turn === turn) return item
  }
  return undefined
}

/**
 * The message text a branch action targets. Assistant messages carry their
 * durable payload under data.message; user messages carry it directly.
 */
export function messageContentOf(item) {
  if (item.role === 'user') return item.event.data?.content
  return item.event.data?.message?.content
}

/** Every surface node that belongs to one turn, excluding the system head. */
export function turnMembers(surfaceNodes, turn, index) {
  const members = []
  for (let i = 0; i < surfaceNodes.length; i += 1) {
    const event = index.bySeq.get(surfaceNodes[i])
    if (event === undefined || event.type === 'system/message') continue
    if (index.turnOf.get(event.seq) === turn) members.push({ index: i, seq: event.seq })
  }
  return members
}

/**
 * Plan deletion of a message turn and every later visible turn. The returned
 * surface range runs from the target turn through the current tail, so all
 * visible descendant branches leave the model surface together. The system
 * prompt at surface node 0 is never part of the range.
 * @param surfaceNodes - current surface node sequences.
 * @param turn - target turn number.
 * @param index - `indexEvents()` result.
 * @returns range, shadowed sequences, and turns the client should hide.
 */
export function planSubtreeDelete(surfaceNodes, turn, index) {
  const members = turnMembers(surfaceNodes, turn, index)
  if (members.length === 0) throw new LogicError('nothing-to-delete', 'this turn has no surface content left')
  let start = members[0].index
  const head = index.bySeq.get(surfaceNodes[0])
  if (start === 0 && head?.type === 'system/message') start = 1
  if (start > surfaceNodes.length - 1 || !members.some(member => member.index >= start)) {
    throw new LogicError('nothing-to-delete', 'the turn only contains a protected system node')
  }
  const shadowedSeqs = surfaceNodes.slice(start)
  if (shadowedSeqs.length === 0) throw new LogicError('nothing-to-delete', 'the turn has no deletable range')
  const deletedTurns = new Set([turn])
  for (const seq of shadowedSeqs) {
    const owner = index.turnOf.get(seq)
    if (typeof owner === 'number' && owner > 0) deletedTurns.add(owner)
  }
  return {
    turn,
    startSeq: shadowedSeqs[0],
    endSeq: shadowedSeqs[shadowedSeqs.length - 1],
    shadowedSeqs,
    deletedTurns: [...deletedTurns].sort((a, b) => a - b),
    memberSeqs: members.map(member => member.seq),
  }
}

/**
 * Plan deletion of one visible turn without the turns that follow it. The
 * protected system prompt at surface node 0 is excluded and any unexpected
 * foreign turn inside the target range is a consistency failure.
 * @param surfaceNodes - current surface node sequences.
 * @param turn - target turn number.
 * @param index - `indexEvents()` result.
 * @returns the single-turn range and the one turn the client should hide.
 */
export function planSingleTurnDelete(surfaceNodes, turn, index) {
  const members = turnMembers(surfaceNodes, turn, index)
  if (members.length === 0) throw new LogicError('nothing-to-delete', 'this turn has no surface content left')
  let start = members[0].index
  const end = members[members.length - 1].index
  const head = index.bySeq.get(surfaceNodes[0])
  if (start === 0 && head?.type === 'system/message') start = 1
  if (start > end) throw new LogicError('nothing-to-delete', 'the turn only contains a protected system node')
  for (let i = start; i <= end; i += 1) {
    const event = index.bySeq.get(surfaceNodes[i])
    if (event === undefined) continue
    const owner = index.turnOf.get(event.seq)
    if (typeof owner === 'number' && owner !== turn && event.type !== 'system/message') {
      throw new LogicError('foreign-turn', 'the single-turn range would remove content from another turn')
    }
  }
  const shadowedSeqs = surfaceNodes.slice(start, end + 1)
  if (shadowedSeqs.length === 0) throw new LogicError('nothing-to-delete', 'the turn has no deletable range')
  return {
    turn,
    startSeq: shadowedSeqs[0],
    endSeq: shadowedSeqs[shadowedSeqs.length - 1],
    shadowedSeqs,
    deletedTurns: [turn],
    memberSeqs: members.map(member => member.seq),
  }
}

/** The turn-less silent carrier that retires one subtree and its visible turns. */
export function deleteTurnsCarrier(turns, messageId) {
  const deletedTurns = [...new Set(turns.filter(value => (
    typeof value === 'number' && Number.isInteger(value) && value > 0
  )))].sort((a, b) => a - b)
  if (deletedTurns.length === 0) throw new LogicError('nothing-to-delete', 'no turns were selected for deletion')
  return {
    id: messageId,
    role: 'user',
    content: [{ type: 'text', text: '\u200b' }],
    source: {
      kind: SOURCE_KIND,
      op: DELETE_OP,
      deletedTurns,
    },
  }
}

/**
 * The turn-free silent carrier that temporarily hides a target prompt and
 * everything after it while the official agent loop regenerates a reply.
 * `maskedTurns` is what the client hides; the carrier itself is a replacement
 * user message with no readable text and is not an input-message Chat node.
 */
export function shadowCarrier(input) {
  return {
    id: input.id,
    role: 'user',
    content: [{ type: 'text', text: '\u200b' }],
    source: {
      kind: SHADOW_SOURCE_KIND,
      op: SHADOW_OP,
      branchOperationId: input.operationId,
      branchRequestId: input.requestId,
      targetPromptSeq: input.targetPromptSeq,
      targetAssistantSeq: input.targetAssistantSeq,
      targetTurn: input.targetTurn,
      maskedTurns: [...input.maskedTurns],
    },
  }
}

/** The turn-free silent carrier that swaps one branch's descendant surface path. */
export function pathSwitchCarrier(input) {
  return {
    id: input.id,
    role: 'user',
    content: [{ type: 'text', text: '\u200b' }],
    source: {
      kind: SHADOW_SOURCE_KIND,
      op: PATH_SWITCH_OP,
      branchOperationId: input.operationId,
      targetPromptSeq: input.targetPromptSeq,
      targetAssistantSeq: input.targetAssistantSeq,
      targetTurn: input.targetTurn,
      maskedTurns: [...input.maskedTurns],
      ...(input.supersededTurns === undefined ? {} : { supersededTurns: [...input.supersededTurns] }),
    },
  }
}

/** Whether this event is one of this plugin's silent surface carriers. */
export function isPluginCarrier(event) {
  if (event?.type !== 'user/message') return false
  const source = event.data?.source
  return typeof source?.kind === 'string' && source.kind.startsWith(PLUGIN_SOURCE_PREFIX)
}

/** A zero-width user message that only carries Chatlike surface bookkeeping. */
export function isPluginCarrierMessage(message) {
  return message?.role === 'user' && isPluginCarrier({ type: 'user/message', data: message })
}

/** Whether a projected message is a zero-width placeholder for a hidden turn. */
export function isHiddenPlaceholderMessage(message) {
  return message?.chatlikeHiddenPlaceholder === true
}

/** Turns hidden by this plugin's delete carriers, rebuilt from the raw log. */
export function hiddenTurns(events) {
  const turns = new Set()
  for (const event of events) {
    if (event.type !== 'user/message') continue
    const source = event.data?.source
    if (source?.kind === SOURCE_KIND && source?.op === DELETE_OP) {
      if (Array.isArray(source.deletedTurns)) {
        for (const value of source.deletedTurns) {
          if (typeof value === 'number' && Number.isInteger(value) && value > 0) turns.add(value)
        }
      } else if (typeof source.deleteTurn === 'number' && Number.isInteger(source.deleteTurn) && source.deleteTurn > 0) {
        turns.add(source.deleteTurn)
      }
      continue
    }
    if (source?.kind === SHADOW_SOURCE_KIND
      && (source?.op === SHADOW_OP || source?.op === PATH_SWITCH_OP)
      && Array.isArray(source.maskedTurns)) {
      for (const value of source.maskedTurns) {
        if (typeof value === 'number' && Number.isInteger(value) && value > 0) turns.add(value)
      }
    }
  }
  return [...turns].sort((a, b) => a - b)
}

/** Superseded version rows hidden in addition to the masked turn paths. */
export function supersededTurns(events) {
  const turns = new Set()
  for (const event of events) {
    if (event.type !== 'user/message') continue
    const source = event.data?.source
    if (source?.kind !== SHADOW_SOURCE_KIND || !Array.isArray(source?.supersededTurns)) continue
    for (const value of source.supersededTurns) {
      if (typeof value === 'number' && Number.isInteger(value) && value > 0) turns.add(value)
    }
  }
  return [...turns].sort((a, b) => a - b)
}

/** Whether a turn is open or a compaction transaction is unfinished. */
export function isBusyEvents(events) {
  let open = 0
  let compacting = false
  for (const event of events) {
    if (event.type === 'turn/start') open += 1
    else if (event.type === 'turn/end') open = Math.max(0, open - 1)
    else if (event.type === 'compaction/start') compacting = true
    else if (event.type === 'compaction/end') compacting = false
  }
  return open > 0 || compacting
}

/** Concatenated readable text of content blocks. */
export function extractText(content) {
  if (!Array.isArray(content)) return ''
  const parts = []
  for (const block of content) {
    if (block?.type === 'text' && typeof block.text === 'string') parts.push(block.text)
  }
  return parts.join('\n\n')
}

/** Whether any text block currently carries non-whitespace text. */
export function hasNonEmptyText(content) {
  if (!Array.isArray(content)) return false
  return content.some(block => block?.type === 'text' && typeof block.text === 'string' && block.text.trim() !== '')
}

/** Number of content blocks the text editor leaves untouched. */
export function nonTextCount(content) {
  if (!Array.isArray(content)) return 0
  let count = 0
  for (const block of content) {
    if (block?.type !== 'text') count += 1
  }
  return count
}

/** Number of text blocks in one message body. */
export function textBlockCount(content) {
  if (!Array.isArray(content)) return 0
  let count = 0
  for (const block of content) {
    if (block?.type === 'text') count += 1
  }
  return count
}

/**
 * Find the contiguous text/image block run the inline editor can own. A
 * leading reasoning/tool prefix and any trailing non-text blocks stay in
 * place. If a later text block is separated by anything else, exposing a
 * single editable region would reorder it, so the message stays read-only.
 */
export function assistantEditableRegion(content) {
  if (!Array.isArray(content)) return undefined
  let start = -1
  for (let index = 0; index < content.length; index += 1) {
    const type = content[index]?.type
    if (type === 'text' || type === 'image') {
      start = index
      break
    }
  }
  if (start < 0) return undefined
  let end = start
  while (end < content.length) {
    const type = content[end]?.type
    if (type !== 'text' && type !== 'image') break
    end += 1
  }
  // A body made only of images is not an editable assistant answer.
  if (!content.slice(start, end).some(block => block?.type === 'text')) return undefined
  if (content.slice(end).some(block => block?.type === 'text')) return undefined
  return { start, end }
}

/** Replace only the editor-owned text/image run, keeping all other blocks. */
export function replaceAssistantEditableBlocks(content, blocks) {
  const region = assistantEditableRegion(content)
  if (region === undefined) return undefined
  return [...content.slice(0, region.start), ...blocks, ...content.slice(region.end)]
}

/** The fixed model-facing placeholder used for assistant image blocks. */
export const ASSISTANT_IMAGE_MODEL_PLACEHOLDER = '[image]'

/**
 * Convert the provider-neutral request history into DeepSeek Chat Completions
 * messages for official chat-prefix completion. The last message must remain
 * an assistant message and carries `prefix: true`; this function returns
 * undefined when the history contains a block that cannot be represented by
 * that protocol, so the caller can keep the existing continuation path.
 */
export function chatPrefixCompletionMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) return undefined
  const out = []
  const systemTexts = []
  const textOf = content => {
    if (!Array.isArray(content)) return undefined
    const texts = []
    for (const block of content) {
      if (block?.type !== 'text' || typeof block.text !== 'string') return undefined
      if (block.text !== '') texts.push(block.text)
    }
    return texts.join('\n\n')
  }
  const push = (wire) => {
    const previous = out.at(-1)
    if (previous !== undefined && previous.role === 'user' && wire.role === 'user') {
      previous.content = `${previous.content}\n\n${wire.content}`
      return
    }
    if (previous !== undefined && previous.role === 'assistant' && wire.role === 'assistant') {
      previous.content += wire.content
      if (wire.reasoning_content !== undefined) {
        previous.reasoning_content = `${previous.reasoning_content ?? ''}${wire.reasoning_content}`
      }
      if (wire.prefix === true) previous.prefix = true
      return
    }
    out.push(wire)
  }
  for (let index = 0; index < messages.length; index += 1) {
    const message = messages[index]
    if (message === null || typeof message !== 'object' || typeof message.role !== 'string'
      || !Array.isArray(message.content)) return undefined
    const last = index === messages.length - 1
    if (message.role === 'system' || message.role === 'developer') {
      const texts = []
      for (const block of message.content) {
        if (block?.type === 'text' && typeof block.text === 'string' && block.text !== '') {
          texts.push(block.text)
        } else if (block?.type !== 'text'
          && block?.type !== 'tool-addition' && block?.type !== 'tool-removal') {
          return undefined
        }
      }
      if (texts.length > 0) systemTexts.push(texts.join('\n\n'))
      continue
    }
    if (message.role === 'user') {
      const text = textOf(message.content)
      if (text === undefined) return undefined
      push({ role: 'user', content: text })
      continue
    }
    if (message.role === 'tool') {
      const text = textOf(message.content)
      if (text === undefined || typeof message.toolCallId !== 'string') return undefined
      // Prefix completion cannot be combined with function-call messages, so
      // retain the tool output as ordinary user-visible text in the request.
      push({ role: 'user', content: `[Tool result ${message.toolCallId}]\n${text}` })
      continue
    }
    if (message.role !== 'assistant') return undefined
    const texts = []
    const reasoning = []
    const toolTexts = []
    for (const block of message.content) {
      if (block?.type === 'text' && typeof block.text === 'string') {
        if (block.text !== '') texts.push(block.text)
      } else if (block?.type === 'reasoning' && typeof block.text === 'string') {
        if (block.text !== '') reasoning.push(block.text)
      } else if (block?.type === 'tool-call' && !last) {
        if (typeof block.id !== 'string' || typeof block.name !== 'string'
          || typeof block.arguments !== 'string') return undefined
        // DeepSeek rejects prefix completion when the history still carries
        // function calls. Keep the call readable as text instead.
        toolTexts.push(`[Tool call ${block.id}: ${block.name}(${block.arguments})]`)
      } else if (block?.type === 'image' || block?.type === 'file') {
        return undefined
      } else if (block?.type !== 'text' && block?.type !== 'reasoning' && block?.type !== 'tool-call') {
        return undefined
      } else if (block?.type === 'tool-call' && last) {
        return undefined
      }
    }
    if (texts.length === 0 && reasoning.length === 0 && toolTexts.length === 0) {
      if (last) return undefined
      continue
    }
    // Content blocks are adjacent pieces, not paragraphs. In particular an
    // image mapped to a text block must stay directly next to its surrounding
    // text (for example "今天" + "怎" must remain one uninterrupted prefix).
    const chat = {
      role: 'assistant',
      content: [texts.join(''), ...toolTexts].filter(part => part !== '').join('\n\n'),
    }
    if (reasoning.length > 0) chat.reasoning_content = reasoning.join('')
    if (last) chat.prefix = true
    push(chat)
  }
  if (systemTexts.length > 0) out.unshift({ role: 'system', content: systemTexts.join('\n\n') })
  if (out.length === 0 || out.at(-1).role !== 'assistant' || out.at(-1).prefix !== true) return undefined
  return out
}

/**
 * DeepSeek's Messages adapter accepts images only in user/tool messages.
 * Build a request-only copy of the history where every assistant image block
 * becomes the same plain text placeholder. Block positions (and therefore
 * provider replay indexes) stay aligned; the durable content and UI are
 * untouched.
 */
export function projectAssistantImagesForModel(messages, placeholder = ASSISTANT_IMAGE_MODEL_PLACEHOLDER) {
  if (!Array.isArray(messages)) return messages
  let changed = false
  const projected = messages.map((message) => {
    if (message?.role !== 'assistant' || !Array.isArray(message.content)
      || !message.content.some(block => block?.type === 'image')) return message
    changed = true
    const texts = placeholder instanceof Map ? placeholder.get(message.id) : undefined
    let imageIndex = 0
    return {
      ...message,
      content: message.content.map(block => {
        if (block?.type !== 'image') return block
        const index = imageIndex
        imageIndex += 1
        const selected = Array.isArray(texts) ? texts[index] : undefined
        const text = (typeof placeholder === 'string'
          ? placeholder
          : typeof selected === 'string'
            ? selected
            : '')
          .trim()
        return { type: 'text', text: text === '' ? ASSISTANT_IMAGE_MODEL_PLACEHOLDER : text }
      }),
    }
  })
  return changed ? projected : messages
}

/**
 * Replace the body text without moving any block when exactly one text block
 * exists. Returns undefined when the body cannot be edited in place without
 * reordering content.
 */
export function replaceSingleTextBlock(content, text) {
  if (!Array.isArray(content) || textBlockCount(content) !== 1) return undefined
  return content.map(block => (block?.type === 'text' ? { ...block, text } : block))
}

/**
 * Replace the body text in place. A body with no text block gains one at the
 * end. Multiple text blocks are rejected because collapsing them would move
 * every non-text block between and after them.
 */
export function replaceTextContent(content, text) {
  const source = Array.isArray(content) ? content : []
  const count = textBlockCount(source)
  if (count > 1) {
    throw new LogicError(
      'multiple-text-blocks',
      'Messages with several text blocks cannot be edited without changing their block order.',
    )
  }
  if (count === 1) return source.map(block => (block?.type === 'text' ? { ...block, text } : block))
  return [...source, { type: 'text', text }]
}

/**
 * Build the assistant prefix for a continuation request. All content blocks
 * are retained in order, except tool calls whose id has no leading tool
 * result after this assistant message. A retained tool call is followed by
 * its result message by the caller.
 */
export function continuationPrefixBlocks(content, completedToolCallIds) {
  if (!Array.isArray(content)) return undefined
  return content.filter(block => {
    if (block?.type !== 'tool-call') return true
    const id = typeof block.id === 'string'
      ? block.id
      : (typeof block.callId === 'string' ? block.callId : undefined)
    return id !== undefined && completedToolCallIds?.has(id) === true
  }).map(block => structuredClone(block))
}

/**
 * Append newly streamed continuation blocks without inserting any separator.
 * Text joins the existing text block and reasoning joins the existing
 * reasoning block, so the continued answer still has one editable text region
 * (new reasoning goes before the first text block when none exists yet).
 * Other block kinds append in stream order.
 */
export function appendContinuationBlocks(content, addition) {
  if (!Array.isArray(content) || !Array.isArray(addition)) return undefined
  const next = content.map(block => structuredClone(block))
  for (const block of addition) {
    if (block === null || typeof block !== 'object' || typeof block.type !== 'string') continue
    if (block.type === 'reasoning' && typeof block.text === 'string') {
      let target = -1
      for (let index = next.length - 1; index >= 0; index -= 1) {
        if (next[index]?.type === 'reasoning') { target = index; break }
      }
      if (target >= 0) {
        next[target] = { ...next[target], text: String(next[target].text ?? '') + block.text }
      } else {
        const textIndex = next.findIndex(candidate => candidate?.type === 'text')
        const inserted = structuredClone(block)
        if (textIndex >= 0) next.splice(textIndex, 0, inserted)
        else next.push(inserted)
      }
      continue
    }
    if (block.type === 'text' && typeof block.text === 'string') {
      if (next[next.length - 1]?.type === 'text') {
        next[next.length - 1] = { ...next[next.length - 1], text: String(next[next.length - 1].text ?? '') + block.text }
      } else {
        next.push(structuredClone(block))
      }
      continue
    }
    next.push(structuredClone(block))
  }
  return next
}

/**
 * The closing assistant message of one completed turn: the last durable,
 * non-interrupted surface assistant message carrying readable text.
 * @param messages - `surfaceMessages()` result.
 * @param turn - turn number.
 * @returns the closing message item, or undefined.
 */
export function closingAssistantOfTurn(messages, turn) {
  let closing
  for (const item of messages) {
    if (item.role !== 'assistant' || item.turn !== turn) continue
    if (!hasNonEmptyText(item.event?.data?.message?.content)) continue
    closing = item
  }
  return closing
}

/** Whether a closing anchor is a synthetic unfinished answer (no durable assistant message). */
export function isVirtualAnswerMessageId(messageId) {
  return typeof messageId === 'string' && messageId.startsWith(VIRTUAL_ANSWER_PREFIX)
}

function virtualAnswerOfTurn(prompt, endSeq) {
  const messageId = `${VIRTUAL_ANSWER_PREFIX}${prompt.turn}:${endSeq}`
  return {
    messageId,
    role: 'assistant',
    turn: prompt.turn,
    seq: endSeq,
    virtual: true,
    event: {
      type: 'assistant/message',
      seq: endSeq,
      data: {
        turn: prompt.turn,
        step: 0,
        interrupted: true,
        virtual: true,
        message: {
          id: messageId,
          role: 'assistant',
          content: [],
        },
      },
    },
  }
}

/**
 * Resolve the answer anchor of a closed turn for branch history and UI state.
 *
 * A reply with readable text is preferred so the host can render its normal
 * action row (including interrupted partials that already contain text).
 * A turn that stopped after producing only reasoning/tool blocks still uses
 * its durable assistant message. A turn with no durable assistant message at
 * all receives a virtual, empty unfinished answer anchored at its turn end.
 */
export function answerAnchorOfTurn(messages, turn, index) {
  const primary = closingAssistantOfTurn(messages, turn)
  if (primary !== undefined) return primary
  let fallback
  for (const item of messages) {
    if (item.role === 'assistant' && item.turn === turn) fallback = item
  }
  if (fallback !== undefined) return fallback
  if (index === undefined) return undefined
  const prompt = messages.find(item => item.role === 'user' && item.turn === turn)
  if (prompt === undefined) return undefined
  const endSeq = bracketFor(index, prompt.seq, turn)?.endSeq
  if (endSeq === undefined) return undefined
  return virtualAnswerOfTurn(prompt, endSeq)
}

// ---------------------------------------------------------------------------
// Message-projection records
// ---------------------------------------------------------------------------

function parseVariantTargetBase(target, seen) {
  if (target === null || typeof target !== 'object' || Array.isArray(target)) {
    throw new LogicError('invalid-variant-record', 'variant target must be an object')
  }
  if (!Number.isSafeInteger(target.seq) || target.seq < 0) {
    throw new LogicError('invalid-variant-record', 'variant target seq must be a non-negative safe integer')
  }
  if (typeof target.messageId !== 'string' || target.messageId === '') {
    throw new LogicError('invalid-variant-record', 'variant target messageId must be a nonempty string')
  }
  if (seen.has(target.seq)) {
    throw new LogicError('invalid-variant-record', 'variant targets must not repeat a sequence')
  }
  seen.add(target.seq)
  return { seq: target.seq, messageId: target.messageId }
}

/**
 * Validate one variant or visibility record payload.
 * Version 1 records replace body text. Version 2 records either hide their
 * target messages from the model or restore them.
 * @param data - record payload.
 * @returns normalized record (`{ version: 1, targets }` or
 *   `{ version: 2, mode: 'hide' | 'show', targets }`).
 * @throws when malformed.
 */
export function parseVariantRecordData(data) {
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    throw new LogicError('invalid-variant-record', 'variant record data must be an object')
  }
  if (data.version !== VARIANT_VERSION && data.version !== VISIBILITY_VERSION) {
    throw new LogicError('invalid-variant-record', `unsupported variant record version: ${String(data.version)}`)
  }
  if (!Array.isArray(data.targets) || data.targets.length === 0) {
    throw new LogicError('invalid-variant-record', 'variant record targets must be a nonempty array')
  }
  if (data.version === VISIBILITY_VERSION) {
    if (data.mode !== 'hide' && data.mode !== 'show') {
      throw new LogicError('invalid-variant-record', 'visibility record mode must be hide or show')
    }
    const seen = new Set()
    const targets = data.targets.map(target => parseVariantTargetBase(target, seen))
    return { version: VISIBILITY_VERSION, mode: data.mode, targets }
  }
  const seen = new Set()
  const targets = data.targets.map((target) => {
    const base = parseVariantTargetBase(target, seen)
    if (typeof target.text !== 'string') {
      throw new LogicError('invalid-variant-record', 'variant target text must be a string')
    }
    if (target.content !== undefined && !Array.isArray(target.content)) {
      throw new LogicError('invalid-variant-record', 'variant target content must be an array')
    }
    return {
      ...base,
      text: target.text,
      ...(target.content === undefined ? {} : { content: structuredClone(target.content) }),
    }
  })
  return { version: VARIANT_VERSION, targets }
}

/**
 * Build a validated variant record payload.
 * @param targets - `[{ seq, messageId, text }]`.
 * @returns the payload for `appendPluginRecord`.
 */
export function buildVariantRecordData(targets) {
  return parseVariantRecordData({ version: VARIANT_VERSION, targets })
}

/**
 * Build a validated message-visibility projection payload.
 * @param mode - `hide` removes the target messages from model input; `show`
 *   restores their recorded messages.
 * @param targets - `[{ seq, messageId }]`.
 * @returns the payload for `appendPluginRecord`.
 */
export function buildVisibilityRecordData(mode, targets) {
  return parseVariantRecordData({ version: VISIBILITY_VERSION, mode, targets })
}

/** Extract the durable message payload carried by a surface event. */
function messageOfSurfaceEvent(event) {
  if (event?.type === 'user/message') return event.data
  if (event?.type === 'assistant/message') return event.data?.message
  return undefined
}

/** Extract the payload of every message-producing surface event. */
function surfaceMessageOfEvent(event) {
  if (event?.type === 'user/message') return event.data
  if (event?.type === 'assistant/message'
    || event?.type === 'tool/result'
    || event?.type === 'system/message'
    || event?.type === 'developer/message') {
    return event.data?.message
  }
  return undefined
}

/** Whether a surface event derives one model-facing message. */
function contributesModelMessage(event, message) {
  if (message === undefined || message === null || !Array.isArray(message.content)) return false
  if (event.type === 'assistant/message'
    || event.type === 'system/message'
    || event.type === 'developer/message') {
    return message.content.length > 0
  }
  return event.type === 'user/message' || event.type === 'tool/result'
}

/**
 * A content-free stand-in for one hidden message. Tool/system/developer
 * entries become empty user turns so no dangling tool-call protocol remains;
 * user and assistant turns keep their role, a stable id, and clean sources.
 */
function hiddenMessageFor(event, message) {
  const content = [{ type: 'text', text: HIDDEN_MESSAGE_TEXT }]
  if (event.type === 'assistant/message') {
    const source = message.source
    const provider = typeof source?.provider === 'string' && source.provider !== '' ? source.provider : 'hidden'
    const model = typeof source?.model === 'string' && source.model !== '' ? source.model : 'hidden'
    return {
      id: message.id, role: 'assistant', content,
      source: { kind: 'model', provider, model },
      chatlikeHiddenPlaceholder: true,
    }
  }
  return {
    id: message.id,
    role: 'user',
    content,
    source: { kind: 'user' },
    chatlikeHiddenPlaceholder: true,
  }
}

/**
 * Replace a message's single text block without changing its identity, block
 * order, source metadata, or replay metadata. Returns undefined when the target
 * message is not a current user/assistant message with exactly one text block.
 */
export function applyVariantContent(event, previous, text, content) {
  const base = previous ?? messageOfSurfaceEvent(event)
  if (base === undefined || base === null || typeof base !== 'object') return undefined
  if (!Array.isArray(base.content)) return undefined
  if (Array.isArray(content)) return { ...base, content: structuredClone(content) }
  const replaced = replaceSingleTextBlock(base.content, text)
  if (replaced === undefined) return undefined
  return { ...base, content: replaced }
}

/**
 * Interpret one of this plugin's variant records against the surface fold
 * context. Pure and non-throwing: an invalid record or a target that is no
 * longer on the surface is skipped.
 * @param data - record payload.
 * @param context - host projection context.
 * @returns map of changed messages keyed by the target sequence.
 */
export function projectVariantData(data, context) {
  const out = new Map()
  let record
  try {
    record = parseVariantRecordData(data)
  } catch {
    return out
  }
  const nodes = context !== null && typeof context === 'object' && context.nodes !== undefined ? context.nodes : []
  const events = context !== null && typeof context === 'object' && context.events !== undefined ? context.events : []
  const baseSeq = typeof context?.baseSeq === 'number' ? context.baseSeq : 0
  const previousMessages = context?.messages
  const nodeSet = new Set(nodes)
  const visibility = record.version === VISIBILITY_VERSION
  for (const target of record.targets) {
    if (!nodeSet.has(target.seq)) continue
    const sourceIndex = target.seq - baseSeq
    if (!Number.isSafeInteger(sourceIndex) || sourceIndex < 0) continue
    const event = events[sourceIndex]
    if (event === undefined) continue
    const message = visibility ? surfaceMessageOfEvent(event) : messageOfSurfaceEvent(event)
    if (message === undefined || String(message.id) !== target.messageId) continue
    if (visibility) {
      if (!contributesModelMessage(event, message)) continue
      out.set(target.seq, record.mode === 'hide' ? hiddenMessageFor(event, message) : message)
      continue
    }
    const previous = typeof previousMessages?.get === 'function' ? previousMessages.get(target.seq) : undefined
    const next = applyVariantContent(event, previous, target.text, target.content)
    if (next !== undefined) out.set(target.seq, next)
  }
  return out
}

/**
 * Message events that belong to one completed turn and contribute model
 * input. The range starts at the human prompt and ends at the turn's closing
 * event, so a global system prompt or an earlier turn never becomes a target.
 * @param surfaceNodes - current surface node sequences.
 * @param index - `indexEvents()` result.
 * @param exchange - stored exchange record with current anchors.
 * @returns `[{ seq, messageId }]` in surface order.
 */
export function visibilityTargetsForExchange(surfaceNodes, index, exchange) {
  const promptEvent = index?.bySeq?.get?.(exchange?.userSeq)
  const closingEvent = index?.bySeq?.get?.(exchange?.assistantSeq)
  const virtual = isVirtualAnswerMessageId(exchange?.assistantMessageId)
  if (promptEvent?.type !== 'user/message' || (!virtual && closingEvent?.type !== 'assistant/message')) {
    throw new LogicError('nothing-to-hide', 'the exchange does not have current user and assistant anchors')
  }
  if (index.turnOf.get(exchange.userSeq) !== exchange.turn
    || index.turnOf.get(exchange.assistantSeq) !== exchange.turn) {
    throw new LogicError('nothing-to-hide', 'the exchange anchors do not belong to its recorded turn')
  }
  const bracket = bracketFor(index, exchange.userSeq, exchange.turn)
  if (bracket?.endSeq === undefined) {
    throw new LogicError('nothing-to-hide', 'the exchange turn is not complete')
  }
  const targets = []
  for (const seq of surfaceNodes) {
    if (typeof seq !== 'number' || seq < exchange.userSeq || seq > bracket.endSeq) continue
    const event = index.bySeq.get(seq)
    if (event === undefined || isPluginCarrier(event)) continue
    const message = surfaceMessageOfEvent(event)
    if (!contributesModelMessage(event, message)) continue
    if (typeof message.id !== 'string' || message.id === '') continue
    targets.push({ seq, messageId: message.id })
  }
  if (!targets.some(target => target.seq === exchange.userSeq)
    || (!virtual && !targets.some(target => target.seq === exchange.assistantSeq))) {
    throw new LogicError('nothing-to-hide', 'the exchange messages are not on the current surface')
  }
  return targets
}

/** Message projection definition for the variant record type. */
export function variantProjection() {
  return {
    type: VARIANT_RECORD_TYPE,
    project(event, context) {
      try {
        return projectVariantData(event?.data, context)
      } catch {
        return new Map()
      }
    },
  }
}

// ---------------------------------------------------------------------------
// Branch exchange records
// ---------------------------------------------------------------------------

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function requireString(value, label) {
  if (typeof value !== 'string' || value.length === 0) {
    throw new LogicError('invalid-exchange-record', `${label} must be a nonempty string`)
  }
  return value
}

function requireTextString(value, label) {
  if (typeof value !== 'string') {
    throw new LogicError('invalid-exchange-record', `${label} must be a string`)
  }
  return value
}

function requireTime(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new LogicError('invalid-exchange-record', `${label} must be a finite number`)
  }
  return value
}

function requireSeq(value, label) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new LogicError('invalid-exchange-record', `${label} must be a non-negative safe integer`)
  }
  return value
}

function parseBranchContent(value, label) {
  if (!Array.isArray(value)) {
    throw new LogicError('invalid-exchange-record', `${label} must be an array`)
  }
  return value.map((block, index) => {
    if (!isRecord(block) || typeof block.type !== 'string' || block.type === '') {
      throw new LogicError('invalid-exchange-record', `${label}[${index}] must be a content block`)
    }
    return structuredClone(block)
  })
}

function parseGitRefs(value, label) {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) {
    throw new LogicError('invalid-exchange-record', `${label} must be an array`)
  }
  const ids = new Set()
  const refs = value.map((entry, index) => {
    const at = `${label}[${index}]`
    if (!isRecord(entry)) {
      throw new LogicError('invalid-exchange-record', `${at} must be an object`)
    }
    const id = requireString(entry.id, `${at}.id`)
    if (ids.has(id)) {
      throw new LogicError('invalid-exchange-record', `${at}.id duplicates another git reference`)
    }
    ids.add(id)
    const repo = requireString(entry.repo, `${at}.repo`).trim()
    if (repo === '') {
      throw new LogicError('invalid-exchange-record', `${at}.repo must be nonempty`)
    }
    const commit = requireString(entry.commit, `${at}.commit`).trim()
    if (commit === '') {
      throw new LogicError('invalid-exchange-record', `${at}.commit must be nonempty`)
    }
    const subject = entry.subject === undefined
      ? undefined
      : requireTextString(entry.subject, `${at}.subject`)
    const committedAt = entry.committedAt === undefined
      ? undefined
      : requireTime(entry.committedAt, `${at}.committedAt`)
    const name = parseBranchName(entry.name, `${at}.name`)
    const note = parseBranchNote(entry.note, `${at}.note`)
    return {
      id,
      repo,
      commit,
      ...(subject === undefined ? {} : { subject }),
      ...(committedAt === undefined ? {} : { committedAt }),
      ...(name === undefined ? {} : { name }),
      ...(note === undefined ? {} : { note }),
    }
  })
  return refs.length === 0 ? undefined : refs
}

function parseBranch2(record, label) {
  if (!isRecord(record)) throw new LogicError('invalid-exchange-record', `${label} must be an object`)
  const id = requireString(record.id, `${label}.id`)
  const kind = typeof record.kind === 'string' && BRANCH2_KINDS.has(record.kind)
    ? record.kind
    : (() => { throw new LogicError('invalid-exchange-record', `${label}.kind is invalid`) })()
  const messageId = record.messageId === undefined ? undefined : requireString(record.messageId, `${label}.messageId`)
  if (record.usage !== undefined && !isRecord(record.usage)) {
    throw new LogicError('invalid-exchange-record', `${label}.usage must be an object`)
  }
  const content = record.content === undefined
    ? undefined
    : parseBranchContent(record.content, `${label}.content`)
  const imageTexts = parseImageTexts(record.imageTexts, content, `${label}.imageTexts`)
  const name = parseBranchName(record.name, `${label}.name`)
  const note = parseBranchNote(record.note, `${label}.note`)
  const gitRefs = parseGitRefs(record.gitRefs, `${label}.gitRefs`)
  return {
    id,
    kind,
    text: requireTextString(record.text, `${label}.text`),
    createdAt: requireTime(record.createdAt, `${label}.createdAt`),
    ...(messageId === undefined ? {} : { messageId }),
    ...(record.usage === undefined ? {} : { usage: structuredClone(record.usage) }),
    ...(content === undefined ? {} : { content }),
    ...(imageTexts === undefined ? {} : { imageTexts }),
    ...(name === undefined ? {} : { name }),
    ...(note === undefined ? {} : { note }),
    ...(gitRefs === undefined ? {} : { gitRefs }),
  }
}

function parseImageTexts(value, content, label) {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) {
    throw new LogicError('invalid-exchange-record', `${label} must be an array`)
  }
  const texts = value.map((text, index) => {
    if (typeof text !== 'string') {
      throw new LogicError('invalid-exchange-record', `${label}[${index}] must be a string`)
    }
    const normalized = text.trim()
    return normalized
  })
  const normalized = texts.some(text => text !== '') ? texts : undefined
  // A compacted branch row keeps only the image-text metadata; its message
  // content lives in the DSH event log and is resolved when the row is read.
  if (content === undefined) return normalized
  const imageCount = content.filter(block => block?.type === 'image').length
  if (value.length !== imageCount) {
    throw new LogicError('invalid-exchange-record', `${label} must have one entry per image block`)
  }
  return normalized
}

function parseBranchAttachments(value, label) {
  if (!Array.isArray(value)) {
    throw new LogicError('invalid-exchange-record', `${label} must be an array`)
  }
  return value.map((block, index) => {
    const at = `${label}[${index}]`
    if (!isRecord(block) || (block.type !== 'image' && block.type !== 'file')
      || !isRecord(block.attachment)
      || typeof block.attachment.attachmentId !== 'string'
      || block.attachment.attachmentId === '') {
      throw new LogicError('invalid-exchange-record', `${at} must be a durable image or file block`)
    }
    return { type: block.type, attachment: structuredClone(block.attachment) }
  })
}

function parseBranch1(record, label) {
  if (!isRecord(record)) throw new LogicError('invalid-exchange-record', `${label} must be an object`)
  const id = requireString(record.id, `${label}.id`)
  const text = requireTextString(record.text, `${label}.text`)
  const createdAt = requireTime(record.createdAt, `${label}.createdAt`)
  const messageId = record.messageId === undefined ? undefined : requireString(record.messageId, `${label}.messageId`)
  const attachments = record.attachments === undefined
    ? undefined
    : parseBranchAttachments(record.attachments, `${label}.attachments`)
  const name = parseBranchName(record.name, `${label}.name`)
  const note = parseBranchNote(record.note, `${label}.note`)
  if (!Array.isArray(record.branch2s) || record.branch2s.length === 0) {
    throw new LogicError('invalid-exchange-record', `${label}.branch2s must be nonempty`)
  }
  const branch2s = record.branch2s.map((entry, index) => parseBranch2(entry, `${label}.branch2s[${index}]`))
  const activeBranch2Id = requireString(record.activeBranch2Id, `${label}.activeBranch2Id`)
  if (!branch2s.some(entry => entry.id === activeBranch2Id)) {
    throw new LogicError('invalid-exchange-record', `${label}.activeBranch2Id does not name a branch2`)
  }
  return {
    id, text, createdAt,
    ...(messageId === undefined ? {} : { messageId }),
    ...(attachments === undefined ? {} : { attachments }),
    ...(name === undefined ? {} : { name }),
    ...(note === undefined ? {} : { note }),
    activeBranch2Id, branch2s,
  }
}

function parseBranchName(value, label) {
  if (value === undefined) return undefined
  if (typeof value !== 'string') {
    throw new LogicError('invalid-exchange-record', `${label} must be a string`)
  }
  const name = value.replace(/\s+/g, ' ').trim()
  if (name.length > 80) {
    throw new LogicError('invalid-exchange-record', `${label} must be at most 80 characters`)
  }
  return name === '' ? undefined : name
}

function parseBranchNote(value, label) {
  if (value === undefined) return undefined
  if (typeof value !== 'string') {
    throw new LogicError('invalid-exchange-record', `${label} must be a string`)
  }
  const note = value.trim()
  if (note.length > 2000) {
    throw new LogicError('invalid-exchange-record', `${label} must be at most 2000 characters`)
  }
  return note === '' ? undefined : note
}

function parseHiddenPairs(branch1s, value) {
  if (!Array.isArray(value)) {
    throw new LogicError('invalid-exchange-record', 'hiddenPairs must be an array')
  }
  const seen = new Set()
  return value.map((entry, index) => {
    const label = `hiddenPairs[${index}]`
    if (!isRecord(entry)) throw new LogicError('invalid-exchange-record', `${label} must be an object`)
    const branch1Id = requireString(entry.branch1Id, `${label}.branch1Id`)
    const branch2Id = requireString(entry.branch2Id, `${label}.branch2Id`)
    const branch1 = branch1s.find(candidate => candidate.id === branch1Id)
    if (branch1 === undefined || !branch1.branch2s.some(candidate => candidate.id === branch2Id)) {
      throw new LogicError('invalid-exchange-record', `${label} does not name existing question and answer versions`)
    }
    const key = `${branch1Id}\u0000${branch2Id}`
    if (seen.has(key)) {
      throw new LogicError('invalid-exchange-record', `${label} duplicates another hidden pair`)
    }
    seen.add(key)
    return { branch1Id, branch2Id }
  })
}

/**
 * Validate one persisted exchange record and return a normalized copy.
 * @param record - storage value.
 * @returns normalized exchange record.
 * @throws when malformed.
 */
export function parseExchangeRecord(record) {
  if (!isRecord(record)) throw new LogicError('invalid-exchange-record', 'exchange record must be an object')
  if (record.version !== 1 && record.version !== 2 && record.version !== 3 && record.version !== 4
    && record.version !== EXCHANGE_VERSION) {
    throw new LogicError('invalid-exchange-record', `unsupported exchange record version: ${String(record.version)}`)
  }
  const id = requireString(record.id, 'id')
  const sessionId = requireString(record.sessionId, 'sessionId')
  const turn = Number.isSafeInteger(record.turn) && record.turn > 0
    ? record.turn
    : (() => { throw new LogicError('invalid-exchange-record', 'turn must be a positive integer') })()
  const createdAt = requireTime(record.createdAt, 'createdAt')
  const updatedAt = requireTime(record.updatedAt, 'updatedAt')
  const userSeq = requireSeq(record.userSeq, 'userSeq')
  const userMessageId = requireString(record.userMessageId, 'userMessageId')
  const assistantSeq = requireSeq(record.assistantSeq, 'assistantSeq')
  const assistantMessageId = requireString(record.assistantMessageId, 'assistantMessageId')
  if (!Array.isArray(record.branch1s) || record.branch1s.length === 0) {
    throw new LogicError('invalid-exchange-record', 'branch1s must be nonempty')
  }
  const branch1s = record.branch1s.map((entry, index) => parseBranch1(entry, `branch1s[${index}]`))
  const activeBranch1Id = requireString(record.activeBranch1Id, 'activeBranch1Id')
  if (!branch1s.some(entry => entry.id === activeBranch1Id)) {
    throw new LogicError('invalid-exchange-record', 'activeBranch1Id does not name a branch1')
  }
  const base = {
    version: record.version,
    id,
    sessionId,
    turn,
    createdAt,
    updatedAt,
    userSeq,
    userMessageId,
    assistantSeq,
    assistantMessageId,
    activeBranch1Id,
    branch1s,
  }
  if (record.version === 1) return base
  const parentBranch2Id = record.parentBranch2Id
  if (parentBranch2Id !== null
    && (typeof parentBranch2Id !== 'string' || parentBranch2Id.length === 0)) {
    throw new LogicError('invalid-exchange-record', 'parentBranch2Id must be null or a nonempty string')
  }
  if (record.version === 2) return { ...base, parentBranch2Id }
  if (record.version === 3) {
    if (typeof record.hidden !== 'boolean') {
      throw new LogicError('invalid-exchange-record', 'hidden must be a boolean')
    }
    return { ...base, parentBranch2Id, hidden: record.hidden }
  }
  return { ...base, parentBranch2Id, hiddenPairs: parseHiddenPairs(branch1s, record.hiddenPairs) }
}

/**
 * Build the initial exchange record from the original prompt and reply texts.
 * @param input - anchors, texts, ids, and timestamp.
 * @returns a valid exchange record.
 */
export function createExchangeRecord(input) {
  const {
    id, sessionId, turn, userSeq, userMessageId, assistantSeq, assistantMessageId,
    userText, assistantText, branch1Id, branch2Id, branch2Kind = 'original',
    parentBranch2Id = null, usage, assistantContent, now, userTime = now, assistantTime = now,
  } = input
  const record = {
    version: EXCHANGE_VERSION,
    id,
    sessionId,
    turn,
    createdAt: now,
    updatedAt: now,
    userSeq,
    userMessageId,
    assistantSeq,
    assistantMessageId,
    activeBranch1Id: branch1Id,
    parentBranch2Id,
    hiddenPairs: [],
    branch1s: [{
      id: branch1Id,
      messageId: userMessageId,
      text: userText,
      createdAt: userTime,
      activeBranch2Id: branch2Id,
      branch2s: [{
        id: branch2Id,
        kind: branch2Kind,
        text: assistantText,
        createdAt: assistantTime,
        messageId: assistantMessageId,
        ...(usage === undefined ? {} : { usage }),
        ...(assistantContent === undefined ? {} : { content: structuredClone(assistantContent) }),
      }],
    }],
  }
  return parseExchangeRecord(record)
}

/** Stable host message id for one assistant reply version. */
export function branch2MessageId(branch2) {
  return branch2?.messageId ?? `chatlike-assistant:${branch2?.id}`
}

/** The selected branch1 of one valid exchange record. */
export function activeBranch1Of(exchange) {
  return exchange.branch1s.find(entry => entry.id === exchange.activeBranch1Id)
}

/** The selected branch2 inside one branch1. */
export function activeBranch2Of(branch1) {
  return branch1?.branch2s?.find(entry => entry.id === branch1.activeBranch2Id)
}

/**
 * Flatten the currently selected path of every fully detached root for the
 * share picker. A root that still has any active descendant stays in the
 * current tree; only roots with no active records belong to history.
 * @param records - every exchange record of one session.
 * @param activeMessageIds - message ids present on the current model surface.
 * @returns share inputs for the active path of each detached historical root.
 */
export function historicalShareMessages(records, activeMessageIds) {
  const list = Array.isArray(records) ? records : []
  const active = activeMessageIds instanceof Set ? activeMessageIds : new Set(activeMessageIds ?? [])
  const roots = list.filter(record => typeof record?.parentBranch2Id !== 'string')
  const children = new Map()
  for (const record of list) {
    if (typeof record?.parentBranch2Id === 'string') children.set(record.parentBranch2Id, record)
  }
  // A root is current when any exchange under it is still on the surface.
  // DSH compaction can remove a root prompt while keeping later descendants,
  // so checking only root.userMessageId would misclassify the active suffix as
  // a detached history fragment.
  const activeRootIds = new Set()
  for (const root of roots) {
    const stack = [root]
    const seen = new Set()
    let rootActive = false
    while (stack.length > 0) {
      const record = stack.pop()
      if (record === undefined || seen.has(record.id)) continue
      seen.add(record.id)
      if (active.has(record.userMessageId)) {
        rootActive = true
        break
      }
      for (const branch1 of record.branch1s ?? []) {
        for (const branch2 of branch1.branch2s ?? []) {
          const child = children.get(branch2.id)
          if (child !== undefined) stack.push(child)
        }
      }
    }
    if (rootActive) activeRootIds.add(root.id)
  }
  // Match the tree: historical roots only exist underneath an active root;
  // a session with no active record treats all roots as the primary tree.
  if (activeRootIds.size === 0) return []
  const messages = []
  for (const root of roots) {
    if (activeRootIds.has(root.id)) continue
    const seen = new Set()
    let current = root
    while (current !== undefined && !seen.has(current.id)) {
      seen.add(current.id)
      const branch1 = activeBranch1Of(current)
      const branch2 = activeBranch2Of(branch1)
      if (branch1 === undefined || branch2 === undefined) break
      messages.push({
        shareId: `history:${root.id}:${current.id}:${branch1.id}:${branch2.id}`,
        turn: current.turn,
        question: typeof branch1.text === 'string' ? branch1.text : '',
        questionAttachments: Array.isArray(branch1.attachments) ? branch1.attachments : [],
        answerText: typeof branch2.text === 'string' ? branch2.text : '',
        ...(Array.isArray(branch2.content) ? { answerContent: branch2.content } : {}),
        answerMessageId: typeof branch2.messageId === 'string' ? branch2.messageId : undefined,
        usage: branch2.usage,
        unfinished: branch2.kind === 'unfinished',
      })
      current = children.get(branch2.id)
    }
  }
  return messages
}

/**
 * Enumerate every complete conversation version in one branch tree: a path
 * chooses one branch1 and one of its branch2s per exchange, then continues
 * through the child exchange owned by that branch2. A path is complete when
 * the chosen branch2 has no child exchange.
 * @param records - every exchange record of one Session.
 * @returns leaf paths, each an array of branch choices from root to leaf.
 */
export function leafVersionPaths(records) {
  const childrenByParent = new Map()
  for (const record of records) {
    const parent = record?.parentBranch2Id
    if (typeof parent !== 'string') continue
    const children = childrenByParent.get(parent)
    if (children === undefined) childrenByParent.set(parent, [record])
    else children.push(record)
  }
  const roots = records.filter(record => typeof record?.parentBranch2Id !== 'string')
  const leaves = []
  const visit = (record, path, seen) => {
    if (seen.has(record.id)) return
    const branch1s = Array.isArray(record.branch1s) ? record.branch1s : []
    for (const branch1 of branch1s) {
      const branch2s = Array.isArray(branch1?.branch2s) ? branch1.branch2s : []
      for (const branch2 of branch2s) {
        const choice = {
          exchangeId: record.id,
          branch1Id: branch1.id,
          branch2Id: branch2.id,
          branch2MessageId: branch2.messageId,
        }
        const next = [...path, choice]
        const children = childrenByParent.get(branch2.id) ?? []
        if (children.length === 0) {
          leaves.push(next)
          continue
        }
        for (const child of children) visit(child, next, new Set([...seen, record.id]))
      }
    }
  }
  for (const root of roots) visit(root, [], new Set())
  return leaves
}

/** 0-based index of the active branch1, or -1. */
export function branch1IndexOf(exchange) {
  return exchange.branch1s.findIndex(entry => entry.id === exchange.activeBranch1Id)
}

/** 0-based index of the active branch2, or -1. */
export function branch2IndexOf(branch1) {
  return branch1?.branch2s?.findIndex(entry => entry.id === branch1.activeBranch2Id) ?? -1
}

/**
 * The hidden question+answer pairs of an exchange. Version 4 stores the pairs
 * directly; version 3's whole-turn `hidden` flag is interpreted as the pair
 * that was selected when that record was migrated.
 */
export function hiddenPairsOf(exchange) {
  if (Array.isArray(exchange?.hiddenPairs)) {
    return exchange.hiddenPairs.map(pair => ({
      branch1Id: pair.branch1Id,
      branch2Id: pair.branch2Id,
    }))
  }
  if (exchange?.hidden === true) {
    const branch1 = activeBranch1Of(exchange)
    const branch2 = activeBranch2Of(branch1)
    if (branch1 !== undefined && branch2 !== undefined) {
      return [{ branch1Id: branch1.id, branch2Id: branch2.id }]
    }
  }
  return []
}

/** Whether the currently selected question+answer pair is hidden from the model. */
export function isActivePairHidden(exchange) {
  const branch1 = activeBranch1Of(exchange)
  const branch2 = activeBranch2Of(branch1)
  if (branch1 === undefined || branch2 === undefined) return false
  return hiddenPairsOf(exchange).some(pair => (
    pair.branch1Id === branch1.id && pair.branch2Id === branch2.id
  ))
}

/** Clone an exchange and add or remove its currently selected pair's hidden flag. */
export function setActivePairHidden(exchange, hidden, now = Date.now()) {
  const next = structuredClone(exchange)
  const branch1 = activeBranch1Of(next)
  const branch2 = activeBranch2Of(branch1)
  if (branch1 === undefined || branch2 === undefined) {
    throw new LogicError('invalid-branch', 'the exchange has no active question+answer version')
  }
  const pairs = hiddenPairsOf(next).filter(pair => !(
    pair.branch1Id === branch1.id && pair.branch2Id === branch2.id
  ))
  if (hidden) pairs.push({ branch1Id: branch1.id, branch2Id: branch2.id })
  next.version = EXCHANGE_VERSION
  next.hiddenPairs = usableHiddenPairs(next, pairs)
  next.updatedAt = now
  return parseExchangeRecord({
    ...next,
    version: EXCHANGE_VERSION,
    hiddenPairs: next.hiddenPairs,
  })
}

function usableHiddenPairs(exchange, pairs) {
  const seen = new Set()
  const usable = []
  for (const pair of pairs) {
    if (!isRecord(pair)) continue
    const branch1 = exchange.branch1s.find(entry => entry.id === pair.branch1Id)
    if (branch1 === undefined || !branch1.branch2s.some(entry => entry.id === pair.branch2Id)) continue
    const key = `${pair.branch1Id}\u0000${pair.branch2Id}`
    if (seen.has(key)) continue
    seen.add(key)
    usable.push({ branch1Id: pair.branch1Id, branch2Id: pair.branch2Id })
  }
  return usable
}

function pruneHiddenPairs(exchange) {
  if (exchange?.version === EXCHANGE_VERSION && Array.isArray(exchange.hiddenPairs)) {
    exchange.hiddenPairs = usableHiddenPairs(exchange, exchange.hiddenPairs)
  }
  return exchange
}

/** Clone and select one branch1 by 1-based index. */
export function selectBranch1(exchange, index, now = Date.now()) {
  if (!Number.isInteger(index) || index < 1 || index > exchange.branch1s.length) {
    throw new LogicError('invalid-branch', 'branch1 index is out of range')
  }
  const next = structuredClone(exchange)
  next.activeBranch1Id = next.branch1s[index - 1].id
  next.updatedAt = now
  return next
}

/** Clone and select one branch2 inside the active branch1 by 1-based index. */
export function selectBranch2(exchange, index, now = Date.now()) {
  const next = structuredClone(exchange)
  const branch1 = activeBranch1Of(next)
  if (branch1 === undefined || !Number.isInteger(index) || index < 1 || index > branch1.branch2s.length) {
    throw new LogicError('invalid-branch', 'branch2 index is out of range')
  }
  branch1.activeBranch2Id = branch1.branch2s[index - 1].id
  next.updatedAt = now
  return next
}

/**
 * Add a branch1 (an edited user bubble) and select it. The new branch1 starts
 * with one copy of the source branch1's currently selected branch2 answer.
 */
export function addBranch1(exchange, input) {
  const {
    id, branch2Id, text, now = Date.now(), userMessageId, attachments,
    branch2MessageId: copiedAssistantMessageId,
  } = input
  const next = structuredClone(exchange)
  const source = activeBranch1Of(next)
  const sourceBranch2 = activeBranch2Of(source)
  if (source === undefined || sourceBranch2 === undefined) {
    throw new LogicError('invalid-branch', 'the exchange has no active branch1 to extend')
  }
  next.branch1s.push({
    id,
    messageId: userMessageId ?? id,
    text,
    ...(attachments === undefined ? {} : { attachments: structuredClone(attachments) }),
    createdAt: now,
    activeBranch2Id: branch2Id,
    branch2s: [{
      id: branch2Id,
      kind: 'copy',
      text: sourceBranch2.text,
      createdAt: now,
      messageId: copiedAssistantMessageId ?? branch2Id,
      ...(sourceBranch2.usage === undefined ? {} : { usage: structuredClone(sourceBranch2.usage) }),
      ...(sourceBranch2.content === undefined ? {} : { content: structuredClone(sourceBranch2.content) }),
      ...(sourceBranch2.imageTexts === undefined ? {} : { imageTexts: [...sourceBranch2.imageTexts] }),
    }],
  })
  next.activeBranch1Id = id
  next.updatedAt = now
  return next
}

/** Add a branch2 (an edited or regenerated reply) under the active branch1 and select it. */
export function addBranch2(exchange, input) {
  const { id, text, kind, now = Date.now(), messageId, usage, content, imageTexts } = input
  if (!BRANCH2_KINDS.has(kind) || kind === 'original' || kind === 'copy') {
    throw new LogicError('invalid-branch', 'a new branch2 must be an edit or a regenerated answer')
  }
  const next = structuredClone(exchange)
  const branch1 = activeBranch1Of(next)
  if (branch1 === undefined) throw new LogicError('invalid-branch', 'the exchange has no active branch1')
  branch1.branch2s.push({
    id,
    kind,
    text,
    createdAt: now,
    messageId: messageId ?? id,
    ...(usage === undefined ? {} : { usage }),
    ...(content === undefined ? {} : { content: structuredClone(content) }),
    ...(imageTexts === undefined ? {} : { imageTexts: [...imageTexts] }),
  })
  branch1.activeBranch2Id = id
  next.updatedAt = now
  return next
}

/**
 * Replace one branch2 in place and select it. This is used when an edit's
 * automatic regeneration should occupy one of the new branch1's initial reply
 * slots rather than append another reply version.
 */
export function replaceBranch2(exchange, input) {
  const { branch1Id, branch2Id, id, text, kind, now = Date.now(), messageId, usage, content, imageTexts } = input
  if (!BRANCH2_KINDS.has(kind) || kind === 'original' || kind === 'copy') {
    throw new LogicError('invalid-branch', 'a replacement branch2 must be an edit or a regenerated answer')
  }
  const next = structuredClone(exchange)
  const branch1 = next.branch1s.find(entry => entry.id === branch1Id)
  if (branch1 === undefined) throw new LogicError('invalid-branch', 'the branch1 to update is missing')
  const branch2Index = branch1.branch2s.findIndex(entry => entry.id === branch2Id)
  if (branch2Index === -1) throw new LogicError('invalid-branch', 'the branch2 to replace is missing')
  branch1.branch2s[branch2Index] = {
    id,
    kind,
    text,
    createdAt: now,
    messageId: messageId ?? id,
    ...(usage === undefined ? {} : { usage }),
    ...(content === undefined ? {} : { content: structuredClone(content) }),
    ...(imageTexts === undefined ? {} : { imageTexts: [...imageTexts] }),
  }
  branch1.activeBranch2Id = id
  next.updatedAt = now
  return pruneHiddenPairs(next)
}

/**
 * Remove the currently selected question+answer pair from an exchange. The
 * question version is removed only when it has no other answer versions left;
 * sibling versions stay. A natural neighbouring version becomes selected.
 *
 * @returns `{ record, removedBranch1Id, removedBranch2Id }`; `record` is null
 * when the exchange has no versions left.
 */
export function removeActivePair(exchange, now = Date.now()) {
  const next = structuredClone(exchange)
  const branch1Index = branch1IndexOf(next)
  const branch1 = activeBranch1Of(next)
  const branch2 = activeBranch2Of(branch1)
  if (branch1Index < 0 || branch1 === undefined || branch2 === undefined) {
    throw new LogicError('invalid-branch', 'the exchange has no active question+answer version to remove')
  }
  const branch2Index = branch2IndexOf(branch1)
  branch1.branch2s.splice(branch2Index, 1)
  let removedBranch1Id
  if (branch1.branch2s.length === 0) {
    removedBranch1Id = branch1.id
    next.branch1s.splice(branch1Index, 1)
  } else {
    branch1.activeBranch2Id = branch1.branch2s[Math.min(branch2Index, branch1.branch2s.length - 1)].id
  }
  if (next.branch1s.length === 0) {
    return { record: null, removedBranch1Id, removedBranch2Id: branch2.id }
  }
  if (removedBranch1Id !== undefined) {
    const nextBranch1 = next.branch1s[Math.min(branch1Index, next.branch1s.length - 1)]
    next.activeBranch1Id = nextBranch1.id
  }
  const active = activeBranch1Of(next)
  if (active === undefined) {
    throw new LogicError('invalid-branch', 'the exchange lost its active question version')
  }
  if (!active.branch2s.some(entry => entry.id === active.activeBranch2Id)) {
    active.activeBranch2Id = active.branch2s[0].id
  }
  pruneHiddenPairs(next)
  next.updatedAt = now
  return { record: next, removedBranch1Id, removedBranch2Id: branch2.id }
}

/**
 * Merge the remaining question versions of one exchange into another. The
 * target's answer versions, active selections, and timing remain, and its
 * question-version group is placed at `sourceInsertAt` inside the source's
 * branch1 order. The default 0 puts the target group first.
 */
export function mergeExchangeVersions(target, source, now = Date.now(), sourceInsertAt = 0) {
  const next = structuredClone(target)
  const branch1Ids = new Set(next.branch1s.map(entry => entry.id))
  const branch2Ids = new Set(next.branch1s.flatMap(entry => entry.branch2s.map(branch2 => branch2.id)))
  const sourceBranch1s = source.branch1s.map(branch1 => structuredClone(branch1))
  for (const branch1 of sourceBranch1s) {
    if (branch1Ids.has(branch1.id)) {
      throw new LogicError('invalid-branch', 'cannot merge two exchanges with the same question version')
    }
    for (const branch2 of branch1.branch2s) {
      if (branch2Ids.has(branch2.id)) {
        throw new LogicError('invalid-branch', 'cannot merge two exchanges with the same answer version')
      }
    }
    branch1Ids.add(branch1.id)
    for (const branch2 of branch1.branch2s) branch2Ids.add(branch2.id)
  }
  const at = Math.max(0, Math.min(sourceInsertAt, sourceBranch1s.length))
  next.branch1s = [
    ...sourceBranch1s.slice(0, at),
    ...next.branch1s,
    ...sourceBranch1s.slice(at),
  ]
  next.hiddenPairs = usableHiddenPairs(next, [...hiddenPairsOf(next), ...hiddenPairsOf(source)])
  next.updatedAt = now
  return next
}
