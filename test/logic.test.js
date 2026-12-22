import test from 'node:test'
import assert from 'node:assert/strict'
import {
  SOURCE_KIND,
  VIRTUAL_ANSWER_PREFIX,
  activeBranch1Of,
  activeBranch2Of,
  addBranch1,
  addBranch2,
  appendContinuationBlocks,
  answerAnchorOfTurn,
  ASSISTANT_IMAGE_MODEL_PLACEHOLDER,
  assistantEditableRegion,
  bracketFor,
  chatPrefixCompletionMessages,
  buildVariantRecordData,
  buildVisibilityRecordData,
  closingAssistantOfTurn,
  continuationPrefixBlocks,
  createExchangeRecord,
  deleteTurnsCarrier,
  extractText,
  foldSurfaceNodes,
  goalProtectedTurnsAtTurnEnds,
  hiddenPairsOf,
  hiddenTurns,
  historicalShareMessages,
  humanPromptOfTurn,
  indexEvents,
  isActivePairHidden,
  isBusyEvents,
  isHiddenPlaceholderMessage,
  isPluginCarrierMessage,
  leafVersionPaths,
  maxTurnOf,
  mergeExchangeVersions,
  messageContentOf,
  messageIndex,
  nonTextCount,
  pathSwitchCarrier,
  parseExchangeRecord,
  planSubtreeDelete,
  planSingleTurnDelete,
  projectAssistantImagesForModel,
  projectVariantData,
  removeActivePair,
  replaceBranch2,
  replaceAssistantEditableBlocks,
  replaceSingleTextBlock,
  replaceTextContent,
  selectBranch1,
  selectBranch2,
  setActivePairHidden,
  surfaceMessages,
  textBlockCount,
  visibilityTargetsForExchange,
} from '../logic.js'

function event(seq, type, data, extra = {}) {
  return { seq, time: seq, type, data, ...extra }
}

function message(id, role, content, extra = {}) {
  return {
    id,
    role,
    content,
    source: role === 'assistant'
      ? { kind: 'model', provider: 'p', model: 'm', ...extra.source }
      : { kind: 'user' },
  }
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
    event(3, 'user/message', message('u1', 'user', [
      { type: 'text', text: 'first prompt' },
      { type: 'image', attachment: { attachmentId: 'img', mediaType: 'image/png', bytes: 10, width: 1, height: 1 } },
    ]), { surfaceOp: 'append' }),
    event(4, 'assistant/message', {
      turn: 1,
      step: 1,
      message: message('a1', 'assistant', [
        { type: 'reasoning', text: 'think' },
        { type: 'text', text: 'first answer' },
      ], { source: { replayState: { response: 'old' } } }),
      stream: [{ type: 'text-chunks', time0: 0, index: 0, dt: [], texts: ['first answer'] }],
    }, { surfaceOp: 'append' }),
    event(5, 'step/end', { turn: 1, step: 1 }),
    event(6, 'turn/end', { turn: 1, reason: { kind: 'completed' } }),
    event(7, 'turn/start', { turn: 2 }),
    event(8, 'step/start', { turn: 2, step: 1 }),
    event(9, 'user/message', message('u2', 'user', [{ type: 'text', text: 'second prompt' }]), { surfaceOp: 'append' }),
    event(10, 'assistant/message', {
      turn: 2,
      step: 1,
      message: message('a2', 'assistant', [{ type: 'text', text: 'second answer' }]),
      stream: [],
    }, { surfaceOp: 'append' }),
    event(11, 'step/end', { turn: 2, step: 1 }),
    event(12, 'turn/end', { turn: 2, reason: { kind: 'completed' } }),
  ]
}

test('indexes turns and resolves turn-less prompts through brackets', () => {
  const events = fixture()
  const index = indexEvents(events)
  assert.equal(index.turnOf.get(3), 1)
  assert.equal(index.turnOf.get(9), 2)
  assert.equal(index.turnOf.get(10), 2)
  assert.equal(maxTurnOf(index), 2)
  const bracket = bracketFor(index, 9, 2)
  assert.equal(bracket.startSeq, 7)
  assert.equal(bracket.endSeq, 12)
})

test('maps current surface messages by durable id', () => {
  const events = fixture()
  const index = indexEvents(events)
  const surface = [2, 3, 4, 9, 10]
  const messages = surfaceMessages(surface, index)
  assert.deepEqual(messages.map(item => [item.messageId, item.role, item.turn]), [
    ['u1', 'user', 1],
    ['a1', 'assistant', 1],
    ['u2', 'user', 2],
    ['a2', 'assistant', 2],
  ])
  assert.equal(messageIndex(surface, index).get('a2').seq, 10)
  assert.equal(humanPromptOfTurn(surface, 2, index).messageId, 'u2')
  assert.equal(humanPromptOfTurn(surface, 3, index), undefined)
  assert.equal(messageContentOf(messages[0])[0].text, 'first prompt')
})

test('the closing assistant prefers a reply with text and keeps interrupted text', () => {
  const events = fixture()
  const messages = surfaceMessages([2, 3, 4, 9, 10], indexEvents(events))
  assert.equal(closingAssistantOfTurn(messages, 1).messageId, 'a1')

  const interrupted = fixture()
  interrupted.find(item => item.seq === 4).data.interrupted = true
  assert.equal(closingAssistantOfTurn(
    surfaceMessages([2, 3, 4, 9, 10], indexEvents(interrupted)), 1,
  ).messageId, 'a1')

  const blank = fixture()
  blank.find(item => item.seq === 4).data.message.content = [{ type: 'reasoning', text: 'only thinking' }]
  assert.equal(closingAssistantOfTurn(
    surfaceMessages([2, 3, 4, 9, 10], indexEvents(blank)), 1,
  ), undefined)
})

test('answer anchors preserve textless, interrupted, and virtual replies', () => {
  const interrupted = fixture()
  interrupted.find(item => item.seq === 4).data.interrupted = true
  const interruptedIndex = indexEvents(interrupted)
  const interruptedMessages = surfaceMessages([2, 3, 4, 9, 10], interruptedIndex)
  assert.equal(answerAnchorOfTurn(interruptedMessages, 1, interruptedIndex).messageId, 'a1')

  const blank = fixture()
  blank.find(item => item.seq === 4).data.message.content = [{ type: 'reasoning', text: 'only thinking' }]
  const blankIndex = indexEvents(blank)
  const blankMessages = surfaceMessages([2, 3, 4, 9, 10], blankIndex)
  assert.equal(answerAnchorOfTurn(blankMessages, 1, blankIndex).messageId, 'a1')

  const noReply = fixture().filter(item => item.seq !== 4)
  const noReplyIndex = indexEvents(noReply)
  const anchor = answerAnchorOfTurn(surfaceMessages([2, 3], noReplyIndex), 1, noReplyIndex)
  assert.equal(anchor.virtual, true)
  assert.equal(anchor.seq, 6)
  assert.ok(anchor.messageId.startsWith(VIRTUAL_ANSWER_PREFIX))
  assert.equal(answerAnchorOfTurn(surfaceMessages([2, 3], noReplyIndex), 1), undefined)
})

test('hidden turn extraction covers current and legacy delete carriers', () => {
  const current = deleteTurnsCarrier([2, 3], 'carrier-current')
  const legacy = {
    id: 'carrier-legacy',
    role: 'user',
    content: [{ type: 'text', text: '\u200b' }],
    source: { kind: SOURCE_KIND, op: 'delete-turn', deleteTurn: 2 },
  }
  const legacyList = {
    ...legacy,
    id: 'carrier-legacy-list',
    source: { kind: SOURCE_KIND, op: 'delete-turn', deletedTurns: [1, 4, 4, -1, 0] },
  }
  assert.deepEqual(hiddenTurns([event(0, 'user/message', current)]), [2, 3])
  assert.deepEqual(hiddenTurns([event(0, 'user/message', legacy)]), [2])
  assert.deepEqual(hiddenTurns([event(0, 'user/message', legacyList)]), [1, 4])
})

test('path-switch carriers hide the descendant turns they replace', () => {
  const carrier = pathSwitchCarrier({
    id: 'switch-1',
    operationId: 'op-switch',
    targetPromptSeq: 3,
    targetAssistantSeq: 4,
    targetTurn: 1,
    maskedTurns: [2, 3, 3, 0, -1],
  })
  assert.equal(carrier.role, 'user')
  assert.equal(carrier.content[0].text, '\u200b')
  assert.deepEqual(carrier.source.maskedTurns, [2, 3, 3, 0, -1])
  assert.deepEqual(hiddenTurns([
    event(0, 'user/message', carrier, {
      surfaceOp: { op: 'replace', startSeq: 9, endSeq: 16 },
      sourceEventSeqs: [9, 10, 15, 16],
    }),
  ]), [2, 3])
})

test('goal-protected turns are resolved once from each turn-end surface snapshot', () => {
  const events = fixture()
  const prompt = events.find(item => item.type === 'user/message' && item.data.id === 'u2')
  prompt.data = {
    ...prompt.data,
    source: { kind: 'goal', goalId: 'goal-test', revision: 1, round: 1 },
  }
  events.push(
    event(13, 'user/message', deleteTurnsCarrier([2], 'carrier-2'), {
      surfaceOp: { op: 'replace', startSeq: 9, endSeq: 10 },
      sourceEventSeqs: [9, 10],
    }),
    event(14, 'turn/start', { turn: 3 }),
    event(15, 'user/message', message('u3', 'user', [{ type: 'text', text: 'third prompt' }]), {
      surfaceOp: 'append',
    }),
    event(16, 'assistant/message', {
      turn: 3,
      step: 1,
      message: message('a3', 'assistant', [{ type: 'text', text: 'third answer' }]),
      stream: [],
    }, { surfaceOp: 'append' }),
    event(17, 'turn/end', { turn: 3, reason: { kind: 'completed' } }),
  )
  const index = indexEvents(events)
  assert.deepEqual([...goalProtectedTurnsAtTurnEnds(events, index)].sort((a, b) => a - b), [2])
})

test('local surface fold mirrors append and replace operations', () => {
  const events = fixture()
  assert.deepEqual(foldSurfaceNodes(events).nodes, [2, 3, 4, 9, 10])
  const carrier = deleteTurnsCarrier([2], 'carrier-2')
  const next = [
    ...events,
    event(13, 'user/message', carrier, {
      surfaceOp: { op: 'replace', startSeq: 9, endSeq: 10 },
      sourceEventSeqs: [9, 10],
    }),
  ]
  const folded = foldSurfaceNodes(next)
  assert.deepEqual(folded.nodes, [2, 3, 4, 13])
  assert.deepEqual(folded.replacements.at(-1).shadowed, [9, 10])
  // A stale replacement anchor is ignored rather than throwing during a read.
  assert.deepEqual(foldSurfaceNodes([
    ...events,
    event(13, 'user/message', carrier, {
      surfaceOp: { op: 'replace', startSeq: 99, endSeq: 99 },
      sourceEventSeqs: [99],
    }),
  ]).nodes, [2, 3, 4, 9, 10])
})

test('extracts text and only replaces a single text block in place', () => {
  const content = [
    { type: 'image', attachment: { attachmentId: 'img' } },
    { type: 'text', text: 'one' },
    { type: 'reasoning', text: 'keep' },
    { type: 'text', text: 'two' },
  ]
  assert.equal(extractText(content), 'one\n\ntwo')
  assert.equal(nonTextCount(content), 2)
  assert.equal(textBlockCount(content), 2)
  assert.equal(replaceSingleTextBlock(content, 'edited'), undefined)
  assert.throws(() => replaceTextContent(content, 'edited'), error => error.code === 'multiple-text-blocks')
  assert.deepEqual(replaceSingleTextBlock([
    { type: 'image', attachment: { attachmentId: 'img' } },
    { type: 'text', text: 'one' },
    { type: 'reasoning', text: 'keep' },
  ], 'edited'), [
    { type: 'image', attachment: { attachmentId: 'img' } },
    { type: 'text', text: 'edited' },
    { type: 'reasoning', text: 'keep' },
  ])
  assert.equal(replaceSingleTextBlock([{ type: 'image' }], 'only text'), undefined)
})

test('the assistant editor owns one contiguous text/image region and replaces only that region', () => {
  const content = [
    { type: 'reasoning', text: 'think' },
    { type: 'text', text: 'first' },
    { type: 'image', attachment: { attachmentId: 'one' } },
    { type: 'text', text: 'second' },
    { type: 'tool-call', id: 'tail' },
  ]
  assert.deepEqual(assistantEditableRegion(content), { start: 1, end: 4 })
  const replacement = [
    { type: 'text', text: 'edited' },
    { type: 'image', attachment: { attachmentId: 'two' } },
  ]
  assert.deepEqual(replaceAssistantEditableBlocks(content, replacement), [
    { type: 'reasoning', text: 'think' },
    ...replacement,
    { type: 'tool-call', id: 'tail' },
  ])
  // A text block after another block kind cannot be reordered by one region.
  assert.equal(assistantEditableRegion([
    { type: 'text', text: 'one' },
    { type: 'reasoning', text: 'middle' },
    { type: 'text', text: 'two' },
  ]), undefined)
  assert.equal(replaceAssistantEditableBlocks([{ type: 'reasoning', text: 'only' }], replacement), undefined)
  assert.equal(assistantEditableRegion([
    { type: 'reasoning', text: 'think' },
    { type: 'image', attachment: { attachmentId: 'only' } },
  ]), undefined)
})

test('continuation keeps completed content, drops unresolved tool calls, and appends without separators', () => {
  const content = [
    { type: 'reasoning', text: 'thinking' },
    { type: 'text', text: 'body' },
    { type: 'tool-call', id: 'call-complete', name: 'read', arguments: '{}' },
    { type: 'tool-call', id: 'call-open', name: 'write', arguments: '{' },
  ]
  const prefix = continuationPrefixBlocks(content, new Set(['call-complete']))
  assert.deepEqual(prefix, [
    { type: 'reasoning', text: 'thinking' },
    { type: 'text', text: 'body' },
    { type: 'tool-call', id: 'call-complete', name: 'read', arguments: '{}' },
  ])
  assert.equal(content.length, 4)
  assert.deepEqual(appendContinuationBlocks([
    { type: 'reasoning', text: 'think' },
    { type: 'text', text: 'body' },
  ], [
    { type: 'text', text: ' continuation' },
    { type: 'reasoning', text: 'more' },
  ]), [
    { type: 'reasoning', text: 'thinkmore' },
    { type: 'text', text: 'body continuation' },
  ])
  assert.deepEqual(appendContinuationBlocks([
    { type: 'reasoning', text: 'think' },
  ], [
    { type: 'reasoning', text: ' more' },
    { type: 'text', text: 'answer' },
  ]), [
    { type: 'reasoning', text: 'think more' },
    { type: 'text', text: 'answer' },
  ])
  assert.deepEqual(continuationPrefixBlocks([
    { type: 'reasoning', text: 'only reasoning' },
    { type: 'tool-call', callId: 'legacy-tool' },
  ], new Set()), [{ type: 'reasoning', text: 'only reasoning' }])
})

test('continuation preserves image/text order and appends after a trailing image', () => {
  const image = { type: 'image', attachment: { attachmentId: 'continued-image' } }
  const withImageInMiddle = [
    { type: 'reasoning', text: 'thinking' },
    { type: 'text', text: 'before' },
    image,
    { type: 'text', text: 'after' },
  ]
  assert.deepEqual(appendContinuationBlocks(withImageInMiddle, [
    { type: 'reasoning', text: ' more' },
    { type: 'text', text: ' continued' },
  ]), [
    { type: 'reasoning', text: 'thinking more' },
    { type: 'text', text: 'before' },
    image,
    { type: 'text', text: 'after continued' },
  ])
  assert.deepEqual(appendContinuationBlocks([
    { type: 'reasoning', text: 'thinking' },
    { type: 'text', text: 'before' },
    image,
  ], [
    { type: 'text', text: 'continued after image' },
  ]), [
    { type: 'reasoning', text: 'thinking' },
    { type: 'text', text: 'before' },
    image,
    { type: 'text', text: 'continued after image' },
  ])
})

test('assistant image blocks are projected to [image] text only for model requests', () => {
  const userImage = { type: 'image', attachment: { attachmentId: 'user-image' } }
  const assistantImageA = { type: 'image', attachment: { attachmentId: 'assistant-a' } }
  const assistantImageB = { type: 'image', attachment: { attachmentId: 'assistant-b' } }
  const messages = [
    { role: 'user', content: [{ type: 'text', text: 'question' }, userImage] },
    {
      role: 'assistant',
      content: [
        { type: 'reasoning', text: 'thinking' },
        { type: 'text', text: 'before' },
        assistantImageA,
        { type: 'text', text: 'after' },
        assistantImageB,
      ],
    },
    { role: 'tool', toolCallId: 'call', content: [userImage] },
  ]
  const projected = projectAssistantImagesForModel(messages)
  assert.notEqual(projected, messages)
  assert.equal(projected[0], messages[0])
  assert.equal(projected[2], messages[2])
  assert.equal(projected[1].role, 'assistant')
  assert.equal(projected[1].content.length, messages[1].content.length)
  assert.deepEqual(projected[1].content, [
    { type: 'reasoning', text: 'thinking' },
    { type: 'text', text: 'before' },
    { type: 'text', text: ASSISTANT_IMAGE_MODEL_PLACEHOLDER },
    { type: 'text', text: 'after' },
    { type: 'text', text: ASSISTANT_IMAGE_MODEL_PLACEHOLDER },
  ])
  assert.equal(ASSISTANT_IMAGE_MODEL_PLACEHOLDER, '[image]')
  assert.equal(messages[1].content[2], assistantImageA)
  const userOnly = [messages[0]]
  assert.equal(projectAssistantImagesForModel(userOnly), userOnly)
})

test('chat prefix completion conversion marks the last assistant message as a forced prefix', () => {
  const messages = [
    { role: 'system', content: [{ type: 'text', text: 'system prompt' }] },
    { role: 'user', content: [{ type: 'text', text: 'first prompt' }] },
    {
      role: 'assistant',
      content: [
        { type: 'reasoning', text: 'earlier thought' },
        { type: 'text', text: 'earlier answer' },
        { type: 'tool-call', id: 'call-1', name: 'lookup', arguments: '{"q":1}' },
      ],
    },
    { role: 'tool', toolCallId: 'call-1', content: [{ type: 'text', text: 'tool output' }] },
    {
      role: 'assistant',
      content: [{ type: 'reasoning', text: 'thinking' }, { type: 'text', text: 'partial' }],
    },
  ]
  assert.deepEqual(chatPrefixCompletionMessages(messages), [
    { role: 'system', content: 'system prompt' },
    { role: 'user', content: 'first prompt' },
    {
      role: 'assistant',
      content: 'earlier answer\n\n[Tool call call-1: lookup({"q":1})]',
      reasoning_content: 'earlier thought',
    },
    { role: 'user', content: '[Tool result call-1]\ntool output' },
    { role: 'assistant', content: 'partial', reasoning_content: 'thinking', prefix: true },
  ])
  const adjacentBlocks = chatPrefixCompletionMessages([
    { role: 'user', content: [{ type: 'text', text: 'prompt' }] },
    {
      role: 'assistant',
      content: [
        { type: 'reasoning', text: 'first thought' },
        { type: 'reasoning', text: 'second thought' },
        { type: 'text', text: '宝宝，你今天' },
        { type: 'text', text: '怎' },
      ],
    },
  ])
  assert.equal(adjacentBlocks.at(-1).content, '宝宝，你今天怎')
  assert.equal(adjacentBlocks.at(-1).reasoning_content, 'first thoughtsecond thought')
  assert.equal(isPluginCarrierMessage({
    role: 'user', content: [{ type: 'text', text: '\u200b' }],
    source: { kind: 'plugin:dsh-chatlike/shadow' },
  }), true)
  assert.equal(isPluginCarrierMessage({
    role: 'user', content: [{ type: 'text', text: '姐姐' }], source: { kind: 'user' },
  }), false)
  assert.equal(isPluginCarrierMessage({
    role: 'assistant', content: [{ type: 'text', text: 'reply' }],
    source: { kind: 'plugin:dsh-chatlike/shadow' },
  }), false)
  assert.equal(chatPrefixCompletionMessages([
    { role: 'user', content: [{ type: 'text', text: 'hello' }] },
    { role: 'assistant', content: [{ type: 'image', attachment: { attachmentId: 'image' } }] },
  ]), undefined)
  assert.equal(chatPrefixCompletionMessages([
    { role: 'user', content: [{ type: 'text', text: 'hello' }] },
    { role: 'assistant', content: [{ type: 'tool-call', id: 'call', name: 'tool', arguments: '{}' }] },
  ]), undefined)
  assert.equal(chatPrefixCompletionMessages([
    { role: 'assistant', content: [{ type: 'text', text: 'partial' }] },
    { role: 'tool', toolCallId: 'call', content: [{ type: 'text', text: 'result' }] },
  ]), undefined)
})

test('chat prefix completion conversion coalesces adjacent same-role messages for DeepSeek', () => {
  const messages = [
    { role: 'system', content: [{ type: 'text', text: 'system prompt' }] },
    { role: 'user', content: [{ type: 'text', text: 'prompt' }] },
    { role: 'user', content: [{ type: 'text', text: '<system-reminder>runtime context' }] },
    {
      role: 'assistant',
      content: [{ type: 'reasoning', text: 'first thought' }, { type: 'text', text: 'first answer' }],
    },
    {
      role: 'assistant',
      content: [{ type: 'reasoning', text: 'second thought' }, { type: 'text', text: ' second answer' }],
    },
    { role: 'system', content: [{ type: 'text', text: 'late system update' }] },
    { role: 'user', content: [{ type: 'text', text: 'next prompt' }] },
    {
      role: 'assistant',
      content: [{ type: 'reasoning', text: 'thinking' }, { type: 'text', text: 'partial' }],
    },
  ]
  const converted = chatPrefixCompletionMessages(messages)
  assert.deepEqual(converted.map(message => message.role), ['system', 'user', 'assistant', 'user', 'assistant'])
  assert.equal(converted[0].content, 'system prompt\n\nlate system update')
  assert.equal(converted[1].content, 'prompt\n\n<system-reminder>runtime context')
  assert.equal(converted[2].content, 'first answer second answer')
  assert.equal(converted[2].reasoning_content, 'first thoughtsecond thought')
  assert.equal(converted[3].content, 'next prompt')
  assert.equal(converted[4].prefix, true)
  assert.equal(converted[4].content, 'partial')
})

test('variant records replace text on the active user and assistant messages', () => {
  const events = fixture()
  const original = JSON.stringify(events)
  const record = buildVariantRecordData([
    { seq: 3, messageId: 'u1', text: 'edited prompt' },
    { seq: 4, messageId: 'a1', text: 'edited answer' },
  ])
  const context = {
    nodes: [2, 3, 4, 9, 10],
    events: events.slice(2),
    baseSeq: 2,
    messages: new Map(),
  }
  const updates = projectVariantData(record, context)
  assert.deepEqual([...updates.keys()], [3, 4])
  const user = updates.get(3)
  assert.equal(user.id, 'u1')
  assert.equal(user.role, 'user')
  assert.equal(user.content[0].type, 'text')
  assert.equal(user.content[1].type, 'image')
  assert.equal(extractText(user.content), 'edited prompt')
  const assistant = updates.get(4)
  assert.equal(assistant.id, 'a1')
  assert.equal(assistant.content[0].type, 'reasoning')
  assert.equal(assistant.content[0].text, 'think')
  assert.equal(assistant.content[1].text, 'edited answer')
  assert.equal(Object.prototype.hasOwnProperty.call(assistant.source, 'replayState'), true)
  assert.equal(assistant.content.length, 2)
  assert.equal(JSON.stringify(events), original)

  // A previous projection keeps its non-text changes and only gets the new text.
  const prior = {
    id: 'u1',
    role: 'user',
    content: [
      { type: 'text', text: 'prior text' },
      { type: 'image', attachment: { attachmentId: 'prior-img' } },
    ],
    source: { kind: 'user' },
  }
  const composed = projectVariantData(
    { version: 1, targets: [{ seq: 3, messageId: 'u1', text: 'newest' }] },
    { nodes: [3], events: events.slice(2), baseSeq: 2, messages: new Map([[3, prior]]) },
  )
  assert.deepEqual(composed.get(3).content, [
    { type: 'text', text: 'newest' },
    { type: 'image', attachment: { attachmentId: 'prior-img' } },
  ])
})

test('variant projection skips missing, mismatched, or uneditable targets', () => {
  const events = fixture()
  const record = buildVariantRecordData([
    { seq: 3, messageId: 'wrong', text: 'x' },
    { seq: 2, messageId: 's', text: 'x' },
    { seq: 4, messageId: 'a1', text: 'x' },
  ])
  const updates = projectVariantData(record, {
    nodes: [2, 3, 4],
    events: events.slice(2),
    baseSeq: 2,
    messages: new Map(),
  })
  assert.deepEqual([...updates.keys()], [4])
  assert.deepEqual(projectVariantData(
    { version: 99, targets: [{ seq: 4, messageId: 'a1', text: 'x' }] },
    { nodes: [4], events: events.slice(2), baseSeq: 2, messages: new Map() },
  ), new Map())
  assert.throws(() => buildVariantRecordData([
    { seq: 3, messageId: 'u1', text: 'a' },
    { seq: 3, messageId: 'u1', text: 'b' },
  ]), error => error.code === 'invalid-variant-record')

  const multiple = fixture()
  multiple.find(item => item.seq === 4).data.message.content = [
    { type: 'text', text: 'one' },
    { type: 'text', text: 'two' },
  ]
  assert.equal(projectVariantData(
    { version: 1, targets: [{ seq: 4, messageId: 'a1', text: 'x' }] },
    { nodes: [4], events: multiple.slice(2), baseSeq: 2, messages: new Map() },
  ).size, 0)
})

test('exchange records contain branch1s and their branch2 variants', () => {
  const exchange = createExchangeRecord({
    id: 's1:3',
    sessionId: 's1',
    turn: 1,
    userSeq: 3,
    userMessageId: 'u1',
    assistantSeq: 4,
    assistantMessageId: 'a1',
    userText: 'first prompt',
    assistantText: 'first answer',
    branch1Id: 'b1-a',
    branch2Id: 'b2-a',
    now: 100,
  })
  assert.equal(exchange.branch1s.length, 1)
  assert.equal(exchange.version, 5)
  assert.deepEqual(exchange.hiddenPairs, [])
  assert.equal(exchange.parentBranch2Id, null)
  assert.equal(activeBranch1Of(exchange).text, 'first prompt')
  assert.deepEqual(activeBranch1Of(exchange).branch2s, [{
    id: 'b2-a', kind: 'original', text: 'first answer', createdAt: 100, messageId: 'a1',
  }])

  const secondAnswer = addBranch2(exchange, {
    id: 'b2-b', text: 'second answer', kind: 'edit', now: 110,
  })
  assert.equal(activeBranch1Of(secondAnswer).branch2s.length, 2)
  assert.equal(activeBranch2Of(activeBranch1Of(secondAnswer)).text, 'second answer')

  const secondPrompt = addBranch1(secondAnswer, {
    id: 'b1-b', branch2Id: 'b2-c', text: 'second prompt', now: 120,
  })
  assert.equal(secondPrompt.branch1s.length, 2)
  assert.equal(activeBranch1Of(secondPrompt).id, 'b1-b')
  assert.deepEqual(activeBranch1Of(secondPrompt).branch2s, [{
    id: 'b2-c', kind: 'copy', text: 'second answer', createdAt: 120, messageId: 'b2-c',
  }])
  // The source branch1 keeps its own answer list.
  assert.equal(secondPrompt.branch1s[0].branch2s.length, 2)

  const back = selectBranch1(secondPrompt, 1, 130)
  assert.equal(activeBranch1Of(back).id, 'b1-a')
  const originalAnswer = activeBranch2Of(activeBranch1Of(back))
  // Each branch1 remembers its own active branch2 selection.
  assert.equal(originalAnswer.text, 'second answer')
  assert.equal(activeBranch2Of(activeBranch1Of(selectBranch2(back, 2, 140))).text, 'second answer')
  assert.throws(() => selectBranch1(back, 3), error => error.code === 'invalid-branch')
  assert.throws(() => selectBranch2(back, 3), error => error.code === 'invalid-branch')
  assert.throws(() => addBranch2(exchange, { id: 'bad', text: 'x', kind: 'copy', now: 150 }), error => error.code === 'invalid-branch')
  const replaced = replaceBranch2(secondPrompt, {
    branch1Id: 'b1-b',
    branch2Id: 'b2-c',
    id: 'b2-d',
    text: 'regenerated answer for second prompt',
    kind: 'regenerate',
    now: 150,
  })
  assert.deepEqual(activeBranch1Of(replaced).branch2s, [{
    id: 'b2-d', kind: 'regenerate', text: 'regenerated answer for second prompt', createdAt: 150, messageId: 'b2-d',
  }])
  assert.equal(activeBranch1Of(replaced).activeBranch2Id, 'b2-d')
  assert.equal(secondPrompt.branch1s[1].branch2s[0].id, 'b2-c')
  assert.throws(() => replaceBranch2(secondPrompt, {
    branch1Id: 'missing', branch2Id: 'b2-c', id: 'bad', text: 'x', kind: 'regenerate', now: 150,
  }), error => error.code === 'invalid-branch')
  assert.throws(() => replaceBranch2(secondPrompt, {
    branch1Id: 'b1-b', branch2Id: 'missing', id: 'bad', text: 'x', kind: 'regenerate', now: 150,
  }), error => error.code === 'invalid-branch')
  assert.deepEqual(parseExchangeRecord(JSON.parse(JSON.stringify(secondPrompt))), secondPrompt)
  assert.throws(() => parseExchangeRecord({ ...exchange, activeBranch1Id: 'missing' }), error => error.code === 'invalid-exchange-record')
})

test('exchange records keep deep full-content snapshots and stay readable at version 4', () => {
  const content = [
    { type: 'reasoning', text: 'reason' },
    { type: 'text', text: '## heading\n\n- **bold**' },
    { type: 'custom-card', payload: { nested: [1, 2, 3] } },
  ]
  const exchange = createExchangeRecord({
    id: 's1:3', sessionId: 's1', turn: 1, userSeq: 3, userMessageId: 'u1',
    assistantSeq: 4, assistantMessageId: 'a1', userText: 'prompt', assistantText: 'answer',
    assistantContent: content, branch1Id: 'b1-a', branch2Id: 'b2-a', now: 100,
  })
  const snapshot = activeBranch2Of(activeBranch1Of(exchange)).content
  assert.deepEqual(snapshot, content)
  content[1].text = 'changed after storing'
  assert.equal(activeBranch2Of(activeBranch1Of(exchange)).content[1].text, '## heading\n\n- **bold**')

  const changedContent = [...snapshot, { type: 'text', text: 'another block' }]
  const second = addBranch2(exchange, {
    id: 'b2-b', text: 'second answer', kind: 'edit', now: 110, content: changedContent,
  })
  assert.deepEqual(activeBranch2Of(activeBranch1Of(second)).content, changedContent)
  const copiedPrompt = addBranch1(second, {
    id: 'b1-b', branch2Id: 'b2-c', text: 'second prompt', now: 120,
  })
  const copied = activeBranch2Of(activeBranch1Of(copiedPrompt))
  assert.equal(copied.kind, 'copy')
  assert.deepEqual(copied.content, changedContent)
  const replaced = replaceBranch2(copiedPrompt, {
    branch1Id: 'b1-b', branch2Id: 'b2-c', id: 'b2-d', text: 'regenerated',
    kind: 'regenerate', now: 130, content: [{ type: 'reasoning', text: 'new' }, { type: 'text', text: 'regenerated' }],
  })
  assert.deepEqual(activeBranch2Of(activeBranch1Of(replaced)).content, [
    { type: 'reasoning', text: 'new' }, { type: 'text', text: 'regenerated' },
  ])

  const legacy = structuredClone(exchange)
  legacy.version = 4
  delete legacy.branch1s[0].branch2s[0].content
  const parsedLegacy = parseExchangeRecord(legacy)
  assert.equal(parsedLegacy.version, 4)
  assert.equal(parsedLegacy.branch1s[0].branch2s[0].content, undefined)
  const invalid = structuredClone(exchange)
  invalid.branch1s[0].branch2s[0].content = 'not an array'
  assert.throws(() => parseExchangeRecord(invalid), error => error.code === 'invalid-exchange-record')
})

test('exchange records keep optional prompt and reply names and notes', () => {
  const exchange = createExchangeRecord({
    id: 's1:3', sessionId: 's1', turn: 1, userSeq: 3, userMessageId: 'u1',
    assistantSeq: 4, assistantMessageId: 'a1', userText: 'prompt', assistantText: 'answer',
    branch1Id: 'b1-a', branch2Id: 'b2-a', now: 100,
  })
  exchange.branch1s[0].name = '  正式版  '
  exchange.branch1s[0].note = '  line one\nline two  '
  exchange.branch1s[0].branch2s[0].name = '思路 A'
  exchange.branch1s[0].branch2s[0].note = '   '
  const parsed = parseExchangeRecord(exchange)
  assert.equal(parsed.branch1s[0].name, '正式版')
  assert.equal(parsed.branch1s[0].note, 'line one\nline two')
  assert.equal(parsed.branch1s[0].branch2s[0].name, '思路 A')
  assert.equal('note' in parsed.branch1s[0].branch2s[0], false)
  assert.equal('note' in parsed.branch1s[0], true)

  const next = addBranch2(parsed, { id: 'b2-b', text: 'another answer', kind: 'edit', now: 110 })
  assert.equal(activeBranch1Of(next).name, '正式版')
  assert.equal(activeBranch1Of(next).note, 'line one\nline two')
  assert.equal(activeBranch1Of(next).branch2s[0].name, '思路 A')
  assert.equal(activeBranch2Of(activeBranch1Of(next)).name, undefined)

  const tooLongName = structuredClone(exchange)
  tooLongName.branch1s[0].name = 'x'.repeat(81)
  assert.throws(() => parseExchangeRecord(tooLongName), error => error.code === 'invalid-exchange-record')
  const tooLongNote = structuredClone(exchange)
  tooLongNote.branch1s[0].branch2s[0].note = 'x'.repeat(2001)
  assert.throws(() => parseExchangeRecord(tooLongNote), error => error.code === 'invalid-exchange-record')
  const wrongType = structuredClone(exchange)
  wrongType.branch1s[0].name = 7
  assert.throws(() => parseExchangeRecord(wrongType), error => error.code === 'invalid-exchange-record')
})

test('exchange records keep optional explicit Git references on reply versions', () => {
  const exchange = createExchangeRecord({
    id: 's1:3', sessionId: 's1', turn: 1, userSeq: 3, userMessageId: 'u1',
    assistantSeq: 4, assistantMessageId: 'a1', userText: 'prompt', assistantText: 'answer',
    branch1Id: 'b1-a', branch2Id: 'b2-a', now: 100,
  })
  exchange.branch1s[0].branch2s[0].gitRefs = [
    {
      id: 'ref-a',
      repo: '  /repo/a  ',
      commit: '  1234  ',
      subject: 'first subject',
      committedAt: 123,
      name: '  Main commit  ',
      note: '  line one\nline two  ',
    },
    {
      id: 'ref-b',
      repo: '/repo/b',
      commit: 'abcd',
      name: '   ',
      note: '',
    },
  ]

  const parsed = parseExchangeRecord(exchange)
  assert.deepEqual(parsed.branch1s[0].branch2s[0].gitRefs, [
    {
      id: 'ref-a',
      repo: '/repo/a',
      commit: '1234',
      subject: 'first subject',
      committedAt: 123,
      name: 'Main commit',
      note: 'line one\nline two',
    },
    {
      id: 'ref-b',
      repo: '/repo/b',
      commit: 'abcd',
    },
  ])
  assert.deepEqual(parseExchangeRecord(JSON.parse(JSON.stringify(parsed))), parsed)

  const nextBranch2 = addBranch2(parsed, {
    id: 'b2-b', text: 'another answer', kind: 'edit', now: 110,
  })
  const nextBranch1 = activeBranch1Of(nextBranch2)
  assert.equal(nextBranch1.branch2s[0].gitRefs[0].id, 'ref-a')
  assert.equal(nextBranch1.branch2s[1].gitRefs, undefined)

  const copiedPrompt = addBranch1(nextBranch2, {
    id: 'b1-b', branch2Id: 'b2-copy', text: 'edited prompt', now: 120,
  })
  const copied = activeBranch1Of(copiedPrompt)
  assert.equal(copied.branch2s[0].gitRefs, undefined)

  const empty = structuredClone(parsed)
  empty.branch1s[0].branch2s[0].gitRefs = []
  assert.equal('gitRefs' in parseExchangeRecord(empty).branch1s[0].branch2s[0], false)

  const tooLongName = structuredClone(parsed)
  tooLongName.branch1s[0].branch2s[0].gitRefs[0].name = 'x'.repeat(81)
  assert.throws(() => parseExchangeRecord(tooLongName), error => error.code === 'invalid-exchange-record')
  const tooLongNote = structuredClone(parsed)
  tooLongNote.branch1s[0].branch2s[0].gitRefs[0].note = 'x'.repeat(2001)
  assert.throws(() => parseExchangeRecord(tooLongNote), error => error.code === 'invalid-exchange-record')
  const duplicateId = structuredClone(parsed)
  duplicateId.branch1s[0].branch2s[0].gitRefs[1].id = 'ref-a'
  assert.throws(() => parseExchangeRecord(duplicateId), error => error.code === 'invalid-exchange-record')
  const emptyRepo = structuredClone(parsed)
  emptyRepo.branch1s[0].branch2s[0].gitRefs[0].repo = '   '
  assert.throws(() => parseExchangeRecord(emptyRepo), error => error.code === 'invalid-exchange-record')
  const wrongShape = structuredClone(parsed)
  wrongShape.branch1s[0].branch2s[0].gitRefs = 'not an array'
  assert.throws(() => parseExchangeRecord(wrongShape), error => error.code === 'invalid-exchange-record')
})

test('hidden state belongs to the selected question+answer pair', () => {
  const exchange = createExchangeRecord({
    id: 's1:3',
    sessionId: 's1',
    turn: 1,
    userSeq: 3,
    userMessageId: 'u1',
    assistantSeq: 4,
    assistantMessageId: 'a1',
    userText: 'first prompt',
    assistantText: 'first answer',
    branch1Id: 'b1-a',
    branch2Id: 'b2-a',
    now: 100,
  })
  const hidden = setActivePairHidden(exchange, true, 110)
  assert.deepEqual(hiddenPairsOf(hidden), [{ branch1Id: 'b1-a', branch2Id: 'b2-a' }])
  assert.equal(isActivePairHidden(hidden), true)
  const sibling = addBranch2(hidden, {
    id: 'b2-b', text: 'sibling answer', kind: 'edit', now: 120,
  })
  assert.equal(isActivePairHidden(sibling), false)
  assert.equal(hiddenPairsOf(sibling).length, 1)
  const back = selectBranch2(sibling, 1, 130)
  assert.equal(isActivePairHidden(back), true)
  const otherQuestion = addBranch1(back, {
    id: 'b1-b', branch2Id: 'b2-c', text: 'sibling question', now: 140,
  })
  assert.equal(isActivePairHidden(otherQuestion), false)
  assert.equal(hiddenPairsOf(otherQuestion).length, 1)
  const switchedBack = selectBranch1(otherQuestion, 1, 150)
  assert.equal(isActivePairHidden(switchedBack), true)
  const shown = setActivePairHidden(switchedBack, false, 160)
  assert.equal(isActivePairHidden(shown), false)
  assert.deepEqual(hiddenPairsOf(shown), [])
})

test('legacy whole-turn hidden flags normalize to the selected pair', () => {
  const exchange = createExchangeRecord({
    id: 's1:3',
    sessionId: 's1',
    turn: 1,
    userSeq: 3,
    userMessageId: 'u1',
    assistantSeq: 4,
    assistantMessageId: 'a1',
    userText: 'first prompt',
    assistantText: 'first answer',
    branch1Id: 'b1-a',
    branch2Id: 'b2-a',
    now: 100,
  })
  const legacy = { ...exchange, version: 3, hidden: true }
  delete legacy.hiddenPairs
  const parsed = parseExchangeRecord(legacy)
  assert.equal(parsed.version, 3)
  assert.equal(parsed.hidden, true)
  assert.deepEqual(hiddenPairsOf(parsed), [{ branch1Id: 'b1-a', branch2Id: 'b2-a' }])
  assert.equal(isActivePairHidden(parsed), true)
  assert.throws(() => parseExchangeRecord({
    ...exchange,
    hiddenPairs: [{ branch1Id: 'b1-a', branch2Id: 'missing' }],
  }), error => error.code === 'invalid-exchange-record')
})

test('removing a selected pair preserves sibling versions and hidden flags', () => {
  const exchange = setActivePairHidden(createExchangeRecord({
    id: 's1:3',
    sessionId: 's1',
    turn: 1,
    userSeq: 3,
    userMessageId: 'u1',
    assistantSeq: 4,
    assistantMessageId: 'a1',
    userText: 'first prompt',
    assistantText: 'first answer',
    branch1Id: 'b1-a',
    branch2Id: 'b2-a',
    now: 100,
  }), true, 101)
  const withTwo = addBranch2(exchange, {
    id: 'b2-b', text: 'sibling answer', kind: 'edit', now: 102,
  })
  const removedVisible = removeActivePair(withTwo, 110)
  assert.equal(activeBranch1Of(removedVisible.record).activeBranch2Id, 'b2-a')
  assert.equal(isActivePairHidden(removedVisible.record), true)
  assert.equal(removedVisible.record.branch1s.length, 1)
  const removedLast = removeActivePair(removedVisible.record, 120)
  assert.equal(removedLast.record, null)
  assert.equal(removedLast.removedBranch1Id, 'b1-a')
  assert.equal(removedLast.removedBranch2Id, 'b2-a')
})

test('merging exchange versions carries remaining versions and hidden pairs', () => {
  const target = createExchangeRecord({
    id: 's1:9',
    sessionId: 's1',
    turn: 2,
    userSeq: 9,
    userMessageId: 'u2',
    assistantSeq: 10,
    assistantMessageId: 'a2',
    userText: 'second prompt',
    assistantText: 'second answer',
    branch1Id: 't-b1',
    branch2Id: 't-b2',
    now: 200,
  })
  const source = setActivePairHidden(createExchangeRecord({
    id: 's1:3',
    sessionId: 's1',
    turn: 1,
    userSeq: 3,
    userMessageId: 'u1',
    assistantSeq: 4,
    assistantMessageId: 'a1',
    userText: 'first prompt',
    assistantText: 'first answer',
    branch1Id: 's-b1',
    branch2Id: 's-b2',
    now: 100,
  }), true, 101)
  const merged = mergeExchangeVersions(target, source, 300)
  assert.equal(merged.branch1s.length, 2)
  assert.equal(merged.activeBranch1Id, 't-b1')
  assert.equal(activeBranch1Of(merged).activeBranch2Id, 't-b2')
  assert.deepEqual(hiddenPairsOf(merged), [{ branch1Id: 's-b1', branch2Id: 's-b2' }])
  const placedAfterSource = mergeExchangeVersions(target, source, 302, 1)
  assert.deepEqual(placedAfterSource.branch1s.map(branch1 => branch1.id), ['s-b1', 't-b1'])
  assert.equal(placedAfterSource.activeBranch1Id, 't-b1')
  assert.equal(activeBranch1Of(placedAfterSource).activeBranch2Id, 't-b2')
  const collision = structuredClone(target)
  collision.branch1s[0].id = 's-b1'
  assert.throws(
    () => mergeExchangeVersions(target, collision, 301),
    error => error.code === 'invalid-branch',
  )
})

test('single-turn deletion plans keep the turns after the target', () => {
  const events = fixture()
  const index = indexEvents(events)
  const surface = foldSurfaceNodes(events).nodes
  const first = planSingleTurnDelete(surface, 1, index)
  assert.deepEqual(first.shadowedSeqs, [3, 4])
  assert.equal(first.startSeq, 3)
  assert.equal(first.endSeq, 4)
  assert.deepEqual(first.deletedTurns, [1])
  const second = planSingleTurnDelete(surface, 2, index)
  assert.deepEqual(second.shadowedSeqs, [9, 10])
})

test('busy detection covers open turns and unfinished compaction', () => {
  assert.equal(isBusyEvents(fixture()), false)
  assert.equal(isBusyEvents(fixture().slice(0, 6)), true)
  assert.equal(isBusyEvents([...fixture(), event(13, 'compaction/start', {})]), true)
  assert.equal(isBusyEvents([
    ...fixture(),
    event(13, 'compaction/start', {}),
    event(14, 'compaction/end', {}),
  ]), false)
})

test('visibility records blank target messages and restore their recorded content', () => {
  const events = fixture()
  const nodes = foldSurfaceNodes(events).nodes
  const targets = [{ seq: 3, messageId: 'u1' }, { seq: 4, messageId: 'a1' }]
  const hide = buildVisibilityRecordData('hide', targets)
  assert.equal(hide.version, 2)
  assert.equal(hide.mode, 'hide')
  const hidden = projectVariantData(hide, {
    nodes,
    events,
    baseSeq: 0,
    messages: new Map(),
  })
  const hiddenUser = hidden.get(3)
  const hiddenAssistant = hidden.get(4)
  assert.equal(hiddenUser.role, 'user')
  assert.equal(hiddenUser.id, 'u1')
  assert.deepEqual(hiddenUser.content, [{ type: 'text', text: '\u200b' }])
  assert.equal(JSON.stringify(hiddenUser).includes('first prompt'), false)
  assert.equal(hiddenAssistant.role, 'assistant')
  assert.equal(hiddenAssistant.id, 'a1')
  assert.deepEqual(hiddenAssistant.content, [{ type: 'text', text: '\u200b' }])
  assert.equal(isHiddenPlaceholderMessage(hiddenUser), true)
  assert.equal(isHiddenPlaceholderMessage(hiddenAssistant), true)
  assert.equal(isHiddenPlaceholderMessage(events.find(item => item.seq === 3).data), false)
  assert.equal(hiddenAssistant.source.replayState, undefined)
  assert.equal(JSON.stringify(hiddenAssistant).includes('first answer'), false)
  assert.equal(JSON.stringify(hiddenAssistant).includes('think'), false)

  const show = buildVisibilityRecordData('show', targets)
  const restored = projectVariantData(show, {
    nodes,
    events,
    baseSeq: 0,
    messages: hidden,
  })
  assert.deepEqual(restored.get(3), events.find(item => item.seq === 3).data)
  assert.deepEqual(restored.get(4), events.find(item => item.seq === 4).data.message)

  const text = buildVariantRecordData([{ seq: 3, messageId: 'u1', text: 'restored prompt' }])
  const overlaid = projectVariantData(text, {
    nodes,
    events,
    baseSeq: 0,
    messages: restored,
  })
  assert.equal(overlaid.get(3).content[0].text, 'restored prompt')
  assert.equal(overlaid.get(4), undefined)
})

test('hidden tool results become clean user placeholders without their content', () => {
  const result = event(5, 'tool/result', {
    turn: 1,
    step: 1,
    message: {
      id: 't1',
      role: 'tool',
      content: [{ type: 'text', text: 'secret tool result' }],
      source: { kind: 'tool', callId: 'c1' },
      toolCallId: 'c1',
      isError: true,
    },
  }, { surfaceOp: 'append' })
  const updates = projectVariantData(
    buildVisibilityRecordData('hide', [{ seq: 5, messageId: 't1' }]),
    { nodes: [5], events: [result], baseSeq: 5, messages: new Map() },
  )
  const hidden = updates.get(5)
  assert.equal(hidden.role, 'user')
  assert.equal(hidden.id, 't1')
  assert.deepEqual(hidden.content, [{ type: 'text', text: '\u200b' }])
  assert.deepEqual(hidden.source, { kind: 'user' })
  assert.equal('toolCallId' in hidden, false)
  assert.equal(JSON.stringify(hidden).includes('secret'), false)
  assert.throws(
    () => buildVisibilityRecordData('hide', []),
    error => error.code === 'invalid-variant-record',
  )
  assert.throws(
    () => buildVisibilityRecordData('toggle', [{ seq: 5, messageId: 't1' }]),
    error => error.code === 'invalid-variant-record',
  )
})

test('visibility targets cover one turn without touching the system prompt', () => {
  const events = fixture()
  events.find(item => item.seq === 2).data.message.content = [{ type: 'text', text: 'global prompt' }]
  const index = indexEvents(events)
  const nodes = foldSurfaceNodes(events).nodes
  const targets = visibilityTargetsForExchange(nodes, index, {
    userSeq: 3,
    assistantSeq: 4,
    turn: 1,
  })
  assert.deepEqual(targets, [
    { seq: 3, messageId: 'u1' },
    { seq: 4, messageId: 'a1' },
  ])
  const secondTurn = visibilityTargetsForExchange(nodes, index, {
    userSeq: 9,
    assistantSeq: 10,
    turn: 2,
  })
  assert.deepEqual(secondTurn, [
    { seq: 9, messageId: 'u2' },
    { seq: 10, messageId: 'a2' },
  ])
  assert.throws(
    () => visibilityTargetsForExchange(nodes, index, { userSeq: 9, assistantSeq: 10, turn: 99 }),
    error => error.code === 'nothing-to-hide',
  )
})

test('subtree deletion plans every later visible turn and protects the system head', () => {
  const events = fixture()
  const index = indexEvents(events)
  const surface = foldSurfaceNodes(events).nodes
  const plan = planSubtreeDelete(surface, 1, index)
  assert.deepEqual(plan.shadowedSeqs, [3, 4, 9, 10])
  assert.deepEqual(plan.deletedTurns, [1, 2])
  assert.equal(plan.startSeq, 3)
  assert.equal(plan.endSeq, 10)
  assert.deepEqual(planSubtreeDelete(surface, 2, index).shadowedSeqs, [9, 10])
  assert.deepEqual(deleteTurnsCarrier(plan.deletedTurns, 'carrier-subtree').source.deletedTurns, [1, 2])
  assert.deepEqual(hiddenTurns([
    event(13, 'user/message', deleteTurnsCarrier(plan.deletedTurns, 'carrier-subtree')),
  ]), [1, 2])
  assert.throws(
    () => planSubtreeDelete(surface, 99, index),
    error => error.code === 'nothing-to-delete',
  )
})

test('leaf version paths enumerate every complete branch combination exactly once', () => {
  const records = [
    {
      id: 'root',
      parentBranch2Id: null,
      branch1s: [
        { id: 'q1', branch2s: [{ id: 'a1', messageId: 'm-a1' }, { id: 'a2', messageId: 'm-a2' }] },
        { id: 'q2', branch2s: [{ id: 'a3', messageId: 'm-a3' }] },
      ],
    },
    {
      id: 'child',
      parentBranch2Id: 'a2',
      branch1s: [{
        id: 'q3',
        branch2s: [{ id: 'a4', messageId: 'm-a4' }, { id: 'a5', messageId: 'm-a5' }],
      }],
    },
    {
      id: 'grand',
      parentBranch2Id: 'a4',
      branch1s: [{ id: 'q4', branch2s: [{ id: 'a6', messageId: 'm-a6' }] }],
    },
  ]
  const paths = leafVersionPaths(records)
  assert.deepEqual(
    paths.map(path => path.map(choice => choice.branch2Id)),
    [['a1'], ['a2', 'a4', 'a6'], ['a2', 'a5'], ['a3']],
  )
  assert.deepEqual(paths.map(path => path.at(-1).branch2MessageId), ['m-a1', 'm-a6', 'm-a5', 'm-a3'])
  assert.equal(leafVersionPaths([{ id: 'one', parentBranch2Id: null, branch1s: [] }]).length, 0)
})

test('historical share messages follow the selected path of detached roots', () => {
  const rootPrompt = {
    id: 'p1',
    messageId: 'u1',
    text: 'old prompt',
    activeBranch2Id: 'a1',
    attachments: [{ type: 'image', attachment: { attachmentId: 'img-1', name: 'old.png' } }],
    branch2s: [
      {
        id: 'a1',
        kind: 'original',
        messageId: 'm1',
        text: 'old answer',
        usage: { totalTokens: 42 },
        content: [{ type: 'text', text: 'old answer' }],
      },
      { id: 'a2', kind: 'edit', messageId: 'm2', text: 'unused branch' },
    ],
  }
  const root = {
    id: 'r1',
    turn: 1,
    userMessageId: 'u1',
    parentBranch2Id: null,
    activeBranch1Id: 'p1',
    branch1s: [rootPrompt],
  }
  const childPrompt = {
    id: 'p2',
    messageId: 'u2',
    text: 'old follow up',
    activeBranch2Id: 'a3',
    branch2s: [{ id: 'a3', kind: 'unfinished', messageId: 'm3', text: 'old follow up answer' }],
  }
  const child = {
    id: 'r2',
    turn: 2,
    userMessageId: 'u2',
    parentBranch2Id: 'a1',
    activeBranch1Id: 'p2',
    branch1s: [childPrompt],
  }
  const activePrompt = {
    id: 'p3',
    messageId: 'u3',
    text: 'current prompt',
    activeBranch2Id: 'a4',
    branch2s: [{ id: 'a4', kind: 'original', messageId: 'm4', text: 'current answer' }],
  }
  const active = {
    id: 'r3',
    turn: 3,
    userMessageId: 'u3',
    parentBranch2Id: null,
    activeBranch1Id: 'p3',
    branch1s: [activePrompt],
  }

  const messages = historicalShareMessages([root, child, active], new Set(['u3']))
  assert.equal(messages.length, 2)
  assert.equal(messages[0].shareId, 'history:r1:r1:p1:a1')
  assert.equal(messages[0].question, 'old prompt')
  assert.equal(messages[0].questionAttachments.length, 1)
  assert.equal(messages[0].answerText, 'old answer')
  assert.equal(messages[0].answerMessageId, 'm1')
  assert.deepEqual(messages[0].answerContent, [{ type: 'text', text: 'old answer' }])
  assert.deepEqual(messages[0].usage, { totalTokens: 42 })
  assert.equal(messages[1].answerText, 'old follow up answer')
  assert.equal(messages[1].unfinished, true)
  assert.equal(messages.some(message => message.answerText === 'unused branch'), false)
  assert.deepEqual(historicalShareMessages([root, child], new Set()), [])
  const childActive = historicalShareMessages([root, child, active], new Set(['u2']))
  assert.equal(childActive.some(message => message.answerText === 'old answer'), false)
  assert.equal(childActive.some(message => message.answerText === 'old follow up answer'), false)
  assert.equal(childActive.some(message => message.answerText === 'current answer'), true)
  assert.deepEqual(historicalShareMessages([root, child, active], new Set(['u2', 'u3'])), [])
})
