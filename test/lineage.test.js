import test from 'node:test'
import assert from 'node:assert/strict'
import {
  LINEAGE_CONTENT_RECORD_TYPE,
  LINEAGE_CONTENT_VERSION,
  LINEAGE_VERSION,
  LineageError,
  parseLineageContentAnchor,
  parseLineageExchange,
  parseLineageMeta,
  parseLineageMode,
  parseLineagePrompt,
  parseLineageReply,
  parseLineageSession,
  lineageTurnNodes,
} from '../lineage.js'
import { indexEvents } from '../logic.js'

function event(seq, type, data) {
  return { seq, time: 1000 + seq, type, data }
}

test('lineage records hold relations and event references without message content', () => {
  const now = 1_800_000_000_000
  const exchange = parseLineageExchange({
    version: LINEAGE_VERSION,
    id: 'exchange-1',
    sessionId: 'session-1',
    sequence: 0,
    parentReplyId: null,
    activePromptId: 'prompt-1',
    activeReplyByPrompt: { 'prompt-1': 'reply-1' },
    createdAt: now,
    updatedAt: now,
  })
  const prompt = parseLineagePrompt({
    version: LINEAGE_VERSION,
    id: 'prompt-1',
    sessionId: 'session-1',
    kind: 'prompt',
    exchangeId: 'exchange-1',
    order: 0,
    createdAt: now,
    source: { seq: 10, messageId: 'user-message-1', turn: 2 },
    text: 'this content must not be persisted in the relation store',
    name: '  first   prompt  ',
  })
  const reply = parseLineageReply({
    version: LINEAGE_VERSION,
    id: 'reply-1',
    sessionId: 'session-1',
    kind: 'reply',
    exchangeId: 'exchange-1',
    promptId: 'prompt-1',
    order: 0,
    replyKind: 'edit',
    createdAt: now,
    source: { seq: 12, messageId: 'assistant-message-1', turn: 2 },
    content: [{ type: 'text', text: 'this content must not be persisted here' }],
    usage: { totalTokens: 12 },
    imageTexts: ['diagram'],
    note: '  stable note  ',
  })
  const session = parseLineageSession({
    version: LINEAGE_VERSION,
    sessionId: 'session-1',
    headReplyId: 'reply-1',
    cursorSeq: 13,
    nextSequence: 1,
    createdAt: now,
    updatedAt: now,
  })

  assert.equal(exchange.version, LINEAGE_VERSION)
  assert.equal(prompt.kind, 'prompt')
  assert.equal(reply.kind, 'reply')
  assert.equal(reply.replyKind, 'edit')
  assert.deepEqual(prompt.source, { seq: 10, messageId: 'user-message-1', turn: 2 })
  assert.equal(prompt.name, 'first prompt')
  assert.equal(reply.note, 'stable note')
  assert.deepEqual(reply.usage, { totalTokens: 12 })
  assert.deepEqual(reply.imageTexts, ['diagram'])
  assert.equal(session.headReplyId, 'reply-1')
  assert.equal('text' in prompt, false)
  assert.equal('content' in reply, false)
})

test('lineage schema rejects malformed references and metadata', () => {
  assert.throws(
    () => parseLineagePrompt({
      version: LINEAGE_VERSION,
      id: 'prompt-1',
      sessionId: 'session-1',
      kind: 'prompt',
      exchangeId: 'exchange-1',
      order: 0,
      createdAt: 1,
      source: { seq: -1, messageId: 'user-message-1' },
    }),
    LineageError,
  )
  assert.throws(
    () => parseLineageReply({
      version: LINEAGE_VERSION,
      id: 'reply-1',
      sessionId: 'session-1',
      kind: 'reply',
      exchangeId: 'exchange-1',
      promptId: 'prompt-1',
      order: 0,
      replyKind: 'unknown',
      createdAt: 1,
      source: { seq: 1, messageId: 'assistant-message-1' },
    }),
    LineageError,
  )
  assert.throws(
    () => parseLineageExchange({
      version: LINEAGE_VERSION,
      id: 'exchange-1',
      sessionId: 'session-1',
      sequence: 0,
      parentReplyId: null,
      activePromptId: null,
      activeReplyByPrompt: { '': 'reply-1' },
      createdAt: 1,
      updatedAt: 1,
    }),
    LineageError,
  )
  assert.throws(
    () => parseLineagePrompt({
      version: LINEAGE_VERSION,
      id: 'prompt-1',
      sessionId: 'session-1',
      kind: 'prompt',
      exchangeId: 'exchange-1',
      order: 0,
      createdAt: 1,
      source: { seq: 1, messageId: 'user-message-1' },
      name: 'x'.repeat(81),
    }),
    LineageError,
  )
  assert.throws(
    () => parseLineageSession({
      version: LINEAGE_VERSION,
      sessionId: 'session-1',
      headReplyId: null,
      cursorSeq: Number.NaN,
      nextSequence: 0,
      createdAt: 1,
      updatedAt: 1,
    }),
    LineageError,
  )
})

test('lineage content anchors are explicit log-only content records', () => {
  const anchor = parseLineageContentAnchor({
    version: LINEAGE_CONTENT_VERSION,
    sessionId: 'session-1',
    role: 'assistant',
    messageId: 'assistant-message-1',
    content: [{ type: 'text', text: 'anchored content' }],
    surfaceOp: 'append',
  })
  assert.equal(LINEAGE_CONTENT_RECORD_TYPE, 'plugin:dsh-chatlike/lineage-content')
  assert.equal(anchor.version, LINEAGE_CONTENT_VERSION)
  assert.deepEqual(anchor.content, [{ type: 'text', text: 'anchored content' }])
  assert.equal('surfaceOp' in anchor, false)
  assert.throws(
    () => parseLineageContentAnchor({
      version: LINEAGE_CONTENT_VERSION,
      sessionId: 'session-1',
      role: 'system',
      messageId: 'message-1',
      content: [],
    }),
    LineageError,
  )
  assert.throws(
    () => parseLineageContentAnchor({
      version: LINEAGE_CONTENT_VERSION,
      sessionId: 'session-1',
      role: 'user',
      messageId: 'message-1',
      content: 'not-a-content-array',
    }),
    LineageError,
  )
})

test('ordinary turns become exchange entries with raw-event references only', () => {
  const events = [
    event(1, 'turn/start', { turn: 3 }),
    event(2, 'user/message', {
      id: 'user-3',
      content: [{ type: 'text', text: 'question' }],
      source: { kind: 'user' },
    }),
    event(3, 'assistant/message', {
      turn: 3,
      message: { id: 'assistant-3', content: [{ type: 'text', text: 'answer' }] },
    }),
    event(4, 'turn/end', { turn: 3, reason: { kind: 'completed' } }),
  ]
  const result = lineageTurnNodes({
    events,
    index: indexEvents(events),
    sessionId: 'session-1',
    turn: 3,
    exchangeId: 'exchange-3',
    promptId: 'prompt-3',
    replyId: 'reply-3',
    sequence: 2,
    parentReplyId: 'reply-2',
    now: 2000,
  })
  assert.deepEqual(result.prompt.source, { seq: 2, messageId: 'user-3', turn: 3 })
  assert.deepEqual(result.reply.source, { seq: 3, messageId: 'assistant-3', turn: 3 })
  assert.equal(result.exchange.parentReplyId, 'reply-2')
  assert.equal(result.exchange.activePromptId, 'prompt-3')
  assert.deepEqual(result.exchange.activeReplyByPrompt, { 'prompt-3': 'reply-3' })
  assert.equal(result.reply.replyKind, 'original')
  assert.equal('text' in result.prompt, false)
  assert.equal('content' in result.reply, false)
})

test('lineage turn capture ignores branch replays and incomplete context-only turns', () => {
  const replay = [
    event(10, 'turn/start', { turn: 4 }),
    event(11, 'user/message', {
      id: 'user-4',
      content: [{ type: 'text', text: 'replayed question' }],
      source: { kind: 'user', branchReplayBy: 'dsh-chatlike' },
    }),
    event(12, 'assistant/message', {
      turn: 4,
      message: { id: 'assistant-4', content: [{ type: 'text', text: 'replayed answer' }] },
    }),
    event(13, 'turn/end', { turn: 4, reason: { kind: 'completed' } }),
  ]
  assert.equal(lineageTurnNodes({
    events: replay,
    index: indexEvents(replay),
    sessionId: 'session-1',
    turn: 4,
    exchangeId: 'exchange-4',
    promptId: 'prompt-4',
    replyId: 'reply-4',
    sequence: 3,
    parentReplyId: null,
  }), undefined)

  const contextOnly = [
    event(20, 'turn/start', { turn: 5 }),
    event(21, 'user/message', {
      id: 'runtime-1',
      content: [{ type: 'text', text: 'runtime context' }],
      source: { kind: 'runtime-context' },
    }),
    event(22, 'assistant/message', {
      turn: 5,
      message: { id: 'assistant-5', content: [{ type: 'text', text: 'not a human turn' }] },
    }),
    event(23, 'turn/end', { turn: 5, reason: { kind: 'completed' } }),
  ]
  assert.equal(lineageTurnNodes({
    events: contextOnly,
    index: indexEvents(contextOnly),
    sessionId: 'session-1',
    turn: 5,
    exchangeId: 'exchange-5',
    promptId: 'prompt-5',
    replyId: 'reply-5',
    sequence: 4,
    parentReplyId: null,
  }), undefined)
})

test('lineage turn capture keeps unfinished replies and rejects turns without a reply', () => {
  const aborted = [
    event(30, 'turn/start', { turn: 6 }),
    event(31, 'user/message', {
      id: 'user-6',
      content: [{ type: 'text', text: 'stop here' }],
      source: { kind: 'user' },
    }),
    event(32, 'assistant/message', {
      turn: 6,
      interrupted: true,
      message: { id: 'assistant-6', content: [{ type: 'text', text: 'partial' }] },
    }),
    event(33, 'turn/end', { turn: 6, reason: { kind: 'aborted' } }),
  ]
  const unfinished = lineageTurnNodes({
    events: aborted,
    index: indexEvents(aborted),
    sessionId: 'session-1',
    turn: 6,
    exchangeId: 'exchange-6',
    promptId: 'prompt-6',
    replyId: 'reply-6',
    sequence: 5,
    parentReplyId: null,
    now: 3000,
  })
  assert.equal(unfinished.reply.replyKind, 'unfinished')
  assert.equal(unfinished.reply.unfinished, true)

  const noReply = aborted.slice(0, 2).concat(aborted[3])
  assert.equal(lineageTurnNodes({
    events: noReply,
    index: indexEvents(noReply),
    sessionId: 'session-1',
    turn: 6,
    exchangeId: 'exchange-6',
    promptId: 'prompt-6',
    replyId: 'reply-6',
    sequence: 5,
    parentReplyId: null,
  }), undefined)
})

test('session mode tags and meta records validate their schema', () => {
  assert.deepEqual(parseLineageMode({
    version: LINEAGE_VERSION,
    sessionId: 'session-1',
    mode: 'v2',
    since: 100,
    taggedAt: 200,
  }), {
    version: LINEAGE_VERSION,
    sessionId: 'session-1',
    mode: 'v2',
    since: 100,
    taggedAt: 200,
  })
  assert.equal(parseLineageMode({
    version: LINEAGE_VERSION,
    sessionId: 'session-1',
    mode: 'legacy',
    taggedAt: 200,
  }).mode, 'legacy')
  assert.equal(parseLineageMode({
    version: LINEAGE_VERSION,
    sessionId: 'session-1',
    mode: 'v2',
    legacyMigratedAt: 150,
    taggedAt: 200,
  }).legacyMigratedAt, 150)
  assert.throws(() => parseLineageMode({
    version: LINEAGE_VERSION,
    sessionId: 'session-1',
    mode: 'new',
    taggedAt: 200,
  }), LineageError)
  assert.throws(() => parseLineageMode({
    version: LINEAGE_VERSION,
    sessionId: 'session-1',
    mode: 'v2',
  }), LineageError)
  assert.deepEqual(parseLineageMeta({
    version: LINEAGE_VERSION,
    key: 'branch-v2-since',
    value: 100,
  }), {
    version: LINEAGE_VERSION,
    key: 'branch-v2-since',
    value: 100,
  })
  assert.throws(() => parseLineageMeta({
    version: LINEAGE_VERSION,
    key: 'branch-v2-since',
    value: '100',
  }), LineageError)
  assert.throws(() => parseLineageMeta({
    version: LINEAGE_VERSION,
    key: '',
    value: 100,
  }), LineageError)
})
