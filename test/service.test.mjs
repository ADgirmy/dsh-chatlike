import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { Readable, Writable } from 'node:stream'
import { zstdCompressSync, zstdDecompressSync } from 'node:zlib'
import { Config, apply, applyReplayUsage, zeroUsageLike } from '../index.js'
import {
  OPERATION_RECORD_TYPE,
  OPERATION_VERSION,
  SOURCE_KIND,
  VIRTUAL_ANSWER_PREFIX,
  VARIANT_RECORD_TYPE,
  activeBranch1Of,
  activeBranch2Of,
  addBranch2,
  extractText,
  foldSurfaceNodes,
  hiddenPairsOf,
  indexEvents,
  isActivePairHidden,
  isHiddenPlaceholderMessage,
  leafVersionPaths,
  maxTurnOf,
  parseExchangeRecord,
  projectVariantData,
  shadowCarrier,
} from '../logic.js'
import {
  LINEAGE_CONTENT_RECORD_TYPE,
  parseLineageContentAnchor,
} from '../lineage.js'
import { buildCleanConversationWrites, findLeafSnapshot } from '../exporting.js'
import { HEALED_REPLAY_RECORD_TYPE, parseSessionLog } from '../session-repair.js'
import { createStoredZip } from './zip-fixture.mjs'

const hasGit = (() => {
  try {
    execFileSync('git', ['--version'], { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
})()

function gitIn(repo, args) {
  return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' }).trim()
}

async function createGitRefRepo(t, parent = tmpdir()) {
  const repo = await mkdtemp(join(parent, 'dsh-chatlike-git-ref-'))
  t.after(async () => {
    await rm(repo, { recursive: true, force: true })
  })
  gitIn(repo, ['init', '-q'])
  gitIn(repo, ['config', 'user.email', 'chatlike@example.com'])
  gitIn(repo, ['config', 'user.name', 'Chatlike Test'])
  gitIn(repo, ['config', 'commit.gpgsign', 'false'])
  await writeFile(join(repo, 'file.txt'), 'one')
  gitIn(repo, ['add', 'file.txt'])
  gitIn(repo, ['commit', '-q', '-m', 'first commit'])
  const first = gitIn(repo, ['rev-parse', 'HEAD'])
  await writeFile(join(repo, 'file.txt'), 'two')
  gitIn(repo, ['commit', '-q', '-am', 'second commit'])
  const second = gitIn(repo, ['rev-parse', 'HEAD'])
  return { repo, first, second }
}

function event(seq, type, data, extra = {}) {
  return { seq, time: seq, type, data, ...extra }
}

function fixtureEvents() {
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
        content: [
          { type: 'reasoning', text: 'think' },
          { type: 'text', text: 'first answer' },
        ],
        source: { kind: 'model', provider: 'p', model: 'm', replayState: { blocks: [{ type: 'reasoning' }, { type: 'text' }] } },
      },
      stream: [{ type: 'text-chunks', time0: 0, index: 0, dt: [], texts: ['first answer'] }],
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

function fixtureEventsWithTail() {
  return [
    ...fixtureEvents(),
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

const MULTI_STEP_USAGE = {
  first: {
    inputTokens: 100, outputTokens: 10, cacheReadTokens: 1000, cacheWriteTokens: 0, totalTokens: 1110,
  },
  second: {
    inputTokens: 50, outputTokens: 20, cacheReadTokens: 2000, cacheWriteTokens: 0, totalTokens: 2070,
  },
}

function fixtureEventsWithMultiStepUsage() {
  return [
    event(0, 'turn/start', { turn: 1 }),
    event(1, 'step/start', { turn: 1, step: 1 }),
    event(2, 'user/message', {
      id: 'u1',
      role: 'user',
      content: [{ type: 'text', text: 'first prompt' }],
      source: { kind: 'user' },
    }, { surfaceOp: 'append' }),
    event(3, 'assistant/message', {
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
    event(4, 'step/end', { turn: 1, step: 1 }),
    event(5, 'turn/end', { turn: 1, reason: { kind: 'completed' } }),
    event(6, 'turn/start', { turn: 2 }),
    event(7, 'step/start', { turn: 2, step: 1 }),
    event(8, 'user/message', {
      id: 'u2',
      role: 'user',
      content: [{ type: 'text', text: 'second prompt' }],
      source: { kind: 'user' },
    }, { surfaceOp: 'append' }),
    event(9, 'assistant/message', {
      turn: 2,
      step: 1,
      message: {
        id: 'a2-step',
        role: 'assistant',
        content: [{ type: 'text', text: 'intermediate step' }],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
      usage: MULTI_STEP_USAGE.first,
    }, { surfaceOp: 'append' }),
    event(10, 'step/end', { turn: 2, step: 1 }),
    event(11, 'step/start', { turn: 2, step: 2 }),
    event(12, 'assistant/message', {
      turn: 2,
      step: 2,
      message: {
        id: 'a2',
        role: 'assistant',
        content: [{ type: 'text', text: 'second answer' }],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
      usage: MULTI_STEP_USAGE.second,
    }, { surfaceOp: 'append' }),
    event(13, 'step/end', { turn: 2, step: 2 }),
    event(14, 'turn/end', { turn: 2, reason: { kind: 'completed' } }),
  ]
}

function fixtureEventsWithStoppedReply() {
  return [
    ...fixtureEvents(),
    event(13, 'turn/start', { turn: 3 }),
    event(14, 'step/start', { turn: 3, step: 1 }),
    event(15, 'user/message', {
      id: 'u3',
      role: 'user',
      content: [{ type: 'text', text: 'stopped prompt' }],
      source: { kind: 'user' },
    }, { surfaceOp: 'append' }),
    event(16, 'assistant/message', {
      turn: 3,
      step: 1,
      message: {
        id: 'a3',
        role: 'assistant',
        content: [{ type: 'reasoning', text: 'partial reasoning' }],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      interrupted: true,
      stream: [],
    }, { surfaceOp: 'append' }),
    event(17, 'step/end', { turn: 3, step: 1 }),
    event(18, 'turn/end', { turn: 3, reason: { kind: 'aborted', reason: { kind: 'user' } } }),
  ]
}

function fixtureEventsWithStoppedReplyAndTail() {
  return [
    ...fixtureEventsWithStoppedReply(),
    event(19, 'turn/start', { turn: 4 }),
    event(20, 'step/start', { turn: 4, step: 1 }),
    event(21, 'user/message', {
      id: 'u4',
      role: 'user',
      content: [{ type: 'text', text: 'fourth prompt' }],
      source: { kind: 'user' },
    }, { surfaceOp: 'append' }),
    event(22, 'assistant/message', {
      turn: 4,
      step: 1,
      message: {
        id: 'a4',
        role: 'assistant',
        content: [{ type: 'text', text: 'fourth answer' }],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
    }, { surfaceOp: 'append' }),
    event(23, 'step/end', { turn: 4, step: 1 }),
    event(24, 'turn/end', { turn: 4, reason: { kind: 'completed' } }),
  ]
}

function fixtureEventsWithStoppedTextReply() {
  const events = fixtureEventsWithStoppedReply()
  const assistant = events.find(item => item.seq === 16)
  assistant.data.message.content = [
    { type: 'reasoning', text: 'partial reasoning' },
    { type: 'text', text: 'partial answer' },
  ]
  return events
}

function fixtureEventsWithErrorAttempt() {
  return [
    ...fixtureEvents(),
    event(13, 'turn/start', { turn: 3 }),
    event(14, 'step/start', { turn: 3, step: 1 }),
    event(15, 'user/message', {
      id: 'u3',
      role: 'user',
      content: [{ type: 'text', text: 'error prompt' }],
      source: { kind: 'user' },
    }, { surfaceOp: 'append' }),
    event(16, 'assistant/attempt', {
      turn: 3,
      step: 1,
      stream: [{
        type: 'chunk',
        time: 16,
        chunk: {
          type: 'finish',
          reason: { kind: 'error', failure: { message: 'boom', code: 'E_TEST' } },
        },
      }],
    }),
    event(17, 'step/end', { turn: 3, step: 1 }),
    event(18, 'turn/end', {
      turn: 3,
      reason: { kind: 'error', error: { message: 'boom', code: 'E_TEST' } },
    }),
  ]
}

function fixtureEventsWithErrorAttemptAndTail() {
  return [
    ...fixtureEventsWithErrorAttempt(),
    event(19, 'turn/start', { turn: 4 }),
    event(20, 'step/start', { turn: 4, step: 1 }),
    event(21, 'user/message', {
      id: 'u4',
      role: 'user',
      content: [{ type: 'text', text: 'fourth prompt' }],
      source: { kind: 'user' },
    }, { surfaceOp: 'append' }),
    event(22, 'assistant/message', {
      turn: 4,
      step: 1,
      message: {
        id: 'a4',
        role: 'assistant',
        content: [{ type: 'text', text: 'fourth answer' }],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
    }, { surfaceOp: 'append' }),
    event(23, 'step/end', { turn: 4, step: 1 }),
    event(24, 'turn/end', { turn: 4, reason: { kind: 'completed' } }),
  ]
}

function fixtureEventsWithToolTurn() {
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
      content: [{ type: 'text', text: 'use a tool' }],
      source: { kind: 'user' },
    }, { surfaceOp: 'append' }),
    event(4, 'assistant/message', {
      turn: 1,
      step: 1,
      message: {
        id: 'call-answer',
        role: 'assistant',
        content: [{ type: 'tool-call', callId: 'call-1', name: 'read', input: {} }],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
    }, { surfaceOp: 'append' }),
    event(5, 'tool/result', {
      turn: 1,
      step: 1,
      message: {
        id: 'result-1',
        role: 'tool',
        content: [{ type: 'text', text: 'tool secret' }],
        source: { kind: 'tool', callId: 'call-1', name: 'read' },
        toolCallId: 'call-1',
      },
    }, { surfaceOp: 'append' }),
    event(6, 'assistant/message', {
      turn: 1,
      step: 1,
      message: {
        id: 'a1',
        role: 'assistant',
        content: [{ type: 'text', text: 'tool final' }],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
    }, { surfaceOp: 'append' }),
    event(7, 'step/end', { turn: 1, step: 1 }),
    event(8, 'turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]
}

function fixtureEventsWithToolDescendant() {
  const events = fixtureEvents()
  const head = events.filter(item => item.seq <= 9)
  const tail = events
    .filter(item => item.seq >= 10)
    .map(item => ({ ...item, seq: item.seq + 3, time: item.time + 3 }))
  return [
    ...head,
    event(10, 'assistant/message', {
      turn: 2,
      step: 1,
      message: {
        id: 'call-answer-2',
        role: 'assistant',
        content: [{ type: 'tool-call', id: 'desc-call', name: 'read', input: {} }],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
    }, { surfaceOp: 'append' }),
    event(11, 'tool/call', {
      turn: 2, step: 1, callId: 'desc-call', name: 'read', arguments: '{}',
    }),
    event(12, 'tool/result', {
      turn: 2,
      step: 1,
      message: {
        id: 'desc-result',
        role: 'tool',
        content: [{ type: 'text', text: 'descendant tool secret' }],
        source: { kind: 'tool', callId: 'desc-call', name: 'read' },
        toolCallId: 'desc-call',
      },
    }, { surfaceOp: 'append' }),
    ...tail,
  ]
}

function appendConversationTurn(session, input) {
  const turn = Math.max(input.turn, maxTurnOf(indexEvents(session.events)) + 1)
  session.append('turn/start', { turn })
  session.append('step/start', { turn, step: 1 })
  session.append('user/message', {
    id: input.userId,
    role: 'user',
    content: [{ type: 'text', text: input.prompt }],
    source: { kind: 'user' },
  }, { surfaceOp: 'append' })
  session.append('assistant/message', {
    turn,
    step: 1,
    message: {
      id: input.assistantId,
      role: 'assistant',
      content: [{ type: 'text', text: input.answer }],
      source: { kind: 'model', provider: 'p', model: 'm' },
    },
    stream: [],
  }, { surfaceOp: 'append' })
  session.append('step/end', { turn, step: 1 })
  session.append('turn/end', { turn, reason: { kind: 'completed' } })
  return turn
}

function makeHeader(id, overrides = {}) {
  return {
    version: 4,
    id,
    createdAt: 1,
    cwd: 'C:/work',
    isSeeded: false,
    agentPreset: 'standard',
    ...overrides,
  }
}

function deriveMessages(session) {
  const nodes = session.surface.nodes
  const projected = new Map()
  for (const item of session.events) {
    if (item.type !== VARIANT_RECORD_TYPE) continue
    const updates = projectVariantData(item.data, {
      nodes,
      events: session.events,
      baseSeq: 0,
      messages: projected,
    })
    for (const [seq, message] of updates) projected.set(seq, message)
  }
  const bySeq = new Map(session.events.map(item => [item.seq, item]))
  const out = []
  for (const seq of nodes) {
    if (projected.has(seq)) {
      out.push(projected.get(seq))
      continue
    }
    const item = bySeq.get(seq)
    if (item === undefined) continue
    if (item.type === 'user/message') out.push(item.data)
    else if (item.type === 'assistant/message') out.push(item.data.message)
    else if (item.type === 'tool/result') out.push(item.data.message)
    else if (item.type === 'system/message' || item.type === 'developer/message') out.push(item.data.message)
  }
  return out
}

function functionStream(text) {
  return () => (async function* chunks() {
    yield { type: 'text-delta', index: 0, text }
    yield { type: 'finish', reason: { kind: 'stop' } }
  })()
}

function createHarness(options = {}) {
  const sessions = new Map()
  const agents = new Map()
  const routes = new Map()
  const records = new Map()
  const recordAliases = new Map()
  const recordKeyHistory = new Map()
  const lineageStores = {
    exchanges: new Map(),
    prompts: new Map(),
    replies: new Map(),
    sessions: new Map(),
    links: new Map(),
    modes: new Map(),
    meta: new Map(),
  }
  const directRecordGet = records.get.bind(records)
  records.get = (key) => directRecordGet(key) ?? (
    recordAliases.has(key) ? directRecordGet(recordAliases.get(key)) : undefined
  )
  const llmCalls = []
  const nativeRequests = []
  const cleanups = []
  const createdSessions = []
  const attachedSessions = new Set()
  const savedImages = []
  const importWorkspace = {
    id: options.workspaceId ?? 'ws-import',
    path: options.workspacePath ?? 'C:/work',
    async attachSession(id) {
      attachedSessions.add(id)
    },
  }
  const operationListeners = new Map()
  let nativeTurns = 0
  const sourceSelection = { provider: 'p', model: 'm', reasoningEffort: 'high' }
  const llmFactory = options.llm ?? functionStream('regenerated answer')

  function makeSession(header, events) {
    const session = {
      id: header.id,
      header,
      inheritedEventCount: 0,
      events,
      surface: { nodes: foldSurfaceNodes(events).nodes },
      async readEvents() { return [...session.events] },
      append(type, data, intent) {
        const nodes = session.surface.nodes
        const seq = session.events.length
        const eventItem = { seq, time: Date.now(), type, data, ...(intent ?? {}) }
        if (intent?.surfaceOp === 'append') {
          nodes.push(seq)
        } else if (intent?.surfaceOp?.op === 'replace') {
          const startIdx = nodes.indexOf(intent.surfaceOp.startSeq)
          const endIdx = nodes.indexOf(intent.surfaceOp.endSeq)
          assert.notEqual(startIdx, -1, 'replace start anchor is on the current surface')
          assert.notEqual(endIdx, -1, 'replace end anchor is on the current surface')
          assert.ok(startIdx <= endIdx, 'replace range is ordered')
          const shadowed = nodes.slice(startIdx, endIdx + 1)
          for (const shadowedSeq of shadowed) {
            assert.ok(intent.sourceEventSeqs.includes(shadowedSeq), `sourceEventSeqs includes ${shadowedSeq}`)
          }
          nodes.splice(startIdx, endIdx - startIdx + 1, seq)
        }
        session.events.push(eventItem)
        return eventItem
      },
      deriveMessages() { return deriveMessages(session) },
    }
    sessions.set(header.id, session)
    return session
  }

  function makeAgent(session, selection = sourceSelection) {
    const agent = {
      id: session.header.id,
      session,
      status: 'idle',
      phase: { kind: 'idle', lastTurn: maxTurnOf(indexEvents(session.events)) },
      inbox: { nextTurn: [], nextStep: [] },
      model: {
        current: () => selection,
        select() {},
      },
    }
    agents.set(agent.id, agent)
    return agent
  }

  const sourceSession = makeSession(makeHeader('s1'), options.events ?? fixtureEvents())
  const sourceAgent = makeAgent(sourceSession)

  const table = {
    get: key => records.get(key),
    put: async (key, value) => {
      const parsed = parseExchangeRecord(value)
      if (parsed.id !== key) throw new Error('exchange storage key mismatch')
      records.set(key, parsed)
      for (const branch1 of parsed.branch1s) {
        let keys = recordKeyHistory.get(branch1.id)
        if (keys === undefined) {
          keys = new Set()
          recordKeyHistory.set(branch1.id, keys)
        }
        keys.add(key)
      }
    },
    delete: async key => records.delete(key),
    entries: () => records.entries(),
  }
  const assertLineageKey = (key) => {
    if (typeof key !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(key)) {
      throw new Error(`unit 'dsh_chatlike_lineage': per-record key '${key}' is not path-safe (must match /^[a-zA-Z0-9_-]+$/)`)
    }
  }
  const lineageTables = Object.fromEntries(Object.entries(lineageStores).map(([name, store]) => [
    name,
    {
      get: key => { assertLineageKey(key); return store.get(key) },
      put: async (key, value) => { assertLineageKey(key); store.set(key, structuredClone(value)) },
      delete: async key => { assertLineageKey(key); return store.delete(key) },
      entries: () => store.entries(),
      keys: () => store.keys(),
      get size() { return store.size },
    },
  ]))
  const storageDomain = {
    async open(spec) {
      if (spec.name === 'dsh_chatlike') {
        assert.ok(spec.tables.groups !== undefined)
        assert.ok(spec.tables.exchanges !== undefined)
        return {
          table(name) {
            assert.equal(name, 'exchanges')
            return table
          },
          async close() {},
        }
      }
      if (spec.name === 'dsh_chatlike_lineage') {
        assert.equal(spec.layout, 'per-record')
        assert.ok(spec.tables.exchanges !== undefined)
        assert.ok(spec.tables.prompts !== undefined)
        assert.ok(spec.tables.replies !== undefined)
        assert.ok(spec.tables.sessions !== undefined)
        assert.ok(spec.tables.links !== undefined)
        assert.ok(spec.tables.modes !== undefined)
        assert.ok(spec.tables.meta !== undefined)
        return {
          table(name) {
            const target = lineageTables[name]
            assert.ok(target !== undefined)
            return target
          },
          async close() {},
        }
      }
      assert.fail(`unexpected storage domain ${spec.name}`)
    },
  }

  const runtime = {
    installProjection() {},
    async ensureReady() {},
    async appendVariant(session, data) {
      const seq = session.events.length
      session.events.push({
        seq,
        time: Date.now(),
        type: VARIANT_RECORD_TYPE,
        data: structuredClone(data),
        ignorable: true,
      })
      return seq
    },
    async appendOperation(session, data) {
      const seq = session.events.length
      session.events.push({
        seq,
        time: Date.now(),
        type: OPERATION_RECORD_TYPE,
        data: structuredClone(data),
        ignorable: true,
      })
      return seq
    },
    async appendLineageContent(session, data) {
      const seq = session.events.length
      session.events.push({
        seq,
        time: Date.now(),
        type: LINEAGE_CONTENT_RECORD_TYPE,
        data: structuredClone(data),
        ignorable: true,
      })
      return seq
    },
    async validateSessionLog() {},
    async flush() {
      if (options.failFlush === true) return { flushed: false, warning: 'flush denied' }
      return { flushed: true }
    },
  }

  async function nativePrompt(request, signal) {
    nativeRequests.push(structuredClone(request))
    if (options.nativePromptFailure === true) throw new Error('native prompt was refused')
    if (signal?.aborted) throw new Error('native prompt was aborted')
    const session = sessions.get(request.sessionId)
    const agent = agents.get(request.sessionId)
    if (session === undefined || agent === undefined) throw new Error('the session is not live')
    agent.status = 'running'
    const text = request.content
      .filter(part => part?.type === 'text' && typeof part.text === 'string')
      .map(part => part.text)
      .join('\n')
    const userContent = request.content.map((part, index) => {
      if (part?.type === 'image') {
        return {
          type: 'image',
          attachment: {
            attachmentId: `fake-image-${index}-${nativeTurns + 1}`,
            mediaType: part.mediaType,
            bytes: 3,
            width: 1,
            height: 1,
            ...(part.name === undefined ? {} : { name: part.name }),
          },
        }
      }
      return { type: 'text', text: typeof part?.text === 'string' ? part.text : '' }
    })
    const answer = typeof options.nativeAnswer === 'function'
      ? options.nativeAnswer({ request, turn: nativeTurns + 1 })
      : (options.nativeAnswer ?? 'native regenerated answer')
    const schedule = () => {
      nativeTurns += 1
      const events = session.events
      const nextTurn = maxTurnOf(indexEvents(events)) + 1
      const count = nativeTurns
      session.append('turn/start', { turn: nextTurn })
      session.append('step/start', { turn: nextTurn, step: 1 })
      session.append('user/message', {
        id: `u-native-${count}`,
        role: 'user',
        content: userContent,
        source: { kind: 'user', rpcId: request.requestId },
      }, { surfaceOp: 'append' })
      if (options.nativeTurnFailure !== true) {
        const aborted = options.nativeTurnAborted === true
        session.append('assistant/message', {
          turn: nextTurn,
          step: 1,
          message: {
            id: `a-native-${count}`,
            role: 'assistant',
            content: aborted
              ? [{ type: 'reasoning', text: 'native reasoning' }]
              : [
                { type: 'reasoning', text: 'native reasoning' },
                { type: 'text', text: answer },
              ],
            source: { kind: 'model', provider: 'p', model: 'm' },
          },
          ...(aborted ? { interrupted: true } : {}),
          stream: [],
        }, { surfaceOp: 'append' })
      }
      session.append('step/end', { turn: nextTurn, step: 1 })
      if (options.nativeSteer !== undefined) {
        session.append('step/start', { turn: nextTurn, step: 2 })
        session.append('user/message', {
          id: `u-native-steer-${count}`,
          role: 'user',
          content: [{ type: 'text', text: options.nativeSteer.text }],
          source: { kind: 'user' },
        }, { surfaceOp: 'append' })
        session.append('assistant/message', {
          turn: nextTurn,
          step: 2,
          message: {
            id: `a-native-steer-${count}`,
            role: 'assistant',
            content: [
              { type: 'reasoning', text: 'steered native reasoning' },
              { type: 'text', text: options.nativeSteer.answer },
            ],
            source: { kind: 'model', provider: 'p', model: 'm' },
          },
          stream: [],
        }, { surfaceOp: 'append' })
        session.append('step/end', { turn: nextTurn, step: 2 })
      }
      const endEvent = session.append('turn/end', {
        turn: nextTurn,
        reason: options.nativeTurnFailure === true
          ? { kind: 'error', error: { code: 'SERVER', message: 'native generation failed' } }
          : options.nativeTurnAborted === true
            ? { kind: 'aborted', reason: { kind: 'user' } }
            : { kind: 'completed' },
      })
      ctx.emit('session/event', session, endEvent)
      options.onNativeTurnEnd?.()
      agent.phase.lastTurn = nextTurn
      if (options.nativeQueue !== undefined) {
        const queuedTurn = nextTurn + 1
        session.append('turn/start', { turn: queuedTurn })
        session.append('step/start', { turn: queuedTurn, step: 1 })
        session.append('user/message', {
          id: `u-native-queued-${count}`,
          role: 'user',
          content: [{ type: 'text', text: options.nativeQueue.text }],
          source: { kind: 'user' },
        }, { surfaceOp: 'append' })
        session.append('assistant/message', {
          turn: queuedTurn,
          step: 1,
          message: {
            id: `a-native-queued-${count}`,
            role: 'assistant',
            content: [{ type: 'text', text: options.nativeQueue.answer }],
            source: { kind: 'model', provider: 'p', model: 'm' },
          },
          stream: [],
        }, { surfaceOp: 'append' })
        session.append('step/end', { turn: queuedTurn, step: 1 })
        session.append('turn/end', { turn: queuedTurn, reason: { kind: 'completed' } })
        agent.phase.lastTurn = queuedTurn
      }
      const finishIdle = () => {
        agent.status = 'idle'
        ctx.emit('agent/status', { agent, status: 'idle' })
        options.onNativeIdle?.()
      }
      if (options.nativeIdleGate !== undefined) {
        void Promise.resolve(options.nativeIdleGate).then(finishIdle)
      } else if (Number.isFinite(options.nativeIdleDelayMs) && options.nativeIdleDelayMs > 0) {
        setTimeout(finishIdle, options.nativeIdleDelayMs)
      } else {
        finishIdle()
      }
    }
    const delay = options.nativeDelayMs ?? 0
    if (options.nativeGate !== undefined) {
      void Promise.resolve(options.nativeGate).then(schedule)
    } else if (delay > 0) setTimeout(schedule, delay)
    else schedule()
  }

  const services = {
    webServer: {
      register(definition) {
        routes.set(definition.path, definition.handler)
        return () => routes.delete(definition.path)
      },
    },
    chatlikeRuntime: runtime,
    storageDomain,
    sessions: {
      get: id => sessions.get(id),
      list: () => [...sessions.values()],
      async flush() {},
    },
    agents: {
      get: id => agents.get(id),
      ...(options.deepseekImport === true ? {
        async createFromData(data, createOptions) {
          if (createOptions?.signal?.aborted) {
            throw createOptions.signal.reason ?? new Error('import was aborted')
          }
          assert.equal(sessions.has(data.header.id), false, 'an imported Session id is new')
          const session = makeSession(data.header, structuredClone(data.events))
          makeAgent(session)
          return { async dispose() {} }
        },
      } : {}),
    },
    sessionController: {
      async create(request) {
        const id = request.sessionId
        const header = makeHeader(id, {
          cwd: request.cwd ?? 'C:/work',
          ...(request.agentPreset === undefined ? {} : { agentPreset: request.agentPreset }),
        })
        const session = makeSession(header, [])
        makeAgent(session)
        createdSessions.push(request)
        return { sessionId: id, ...(request.agentPreset === undefined ? {} : { agentPreset: request.agentPreset }) }
      },
      async resolveAgent(id) {
        const agent = agents.get(id)
        if (agent !== undefined) return { agent }
        return { error: { code: 'session-not-found', message: `session not found: ${id}` } }
      },
      ...(options.native === true ? { prompt: nativePrompt } : {}),
    },
    sessionTitle: {
      rename(session, title) {
        session.title = title
        return { title, eventSeq: session.events.length }
      },
    },
    attachments: {
      async readImage(ref) {
        return { ref, data: new Uint8Array([1, 2, 3]) }
      },
      ...(options.deepseekImport === true ? {
        async saveImage(input) {
          savedImages.push({ ...input, data: structuredClone(input.data) })
          return {
            attachmentId: `saved-image-${savedImages.length}`,
            mediaType: input.mediaType,
            bytes: input.data.length,
            width: 1,
            height: 1,
            ...(input.name === undefined ? {} : { name: input.name }),
          }
        },
      } : {}),
    },
    llm: {
      stream(request) {
        llmCalls.push(request)
        return llmFactory(request)
      },
    },
    ...(options.tokenMeter === undefined ? {} : { tokenMeter: options.tokenMeter }),
    ...(options.sessionPersistence === undefined ? {} : { sessionPersistence: options.sessionPersistence }),
    ...(options.deepseekAuth === undefined ? {} : { deepseekAuth: options.deepseekAuth }),
    ...(options.deepseekImport === true ? {
      sessionData: {
        async create(id, meta, createOptions) {
          const header = makeHeader(id, { ...meta })
          return {
            id,
            header,
            events: structuredClone(createOptions?.seed ?? []),
            async flush() {},
            async close() {},
          }
        },
      },
      workspaceRegistry: {
        get: id => (id === importWorkspace.id ? importWorkspace : undefined),
        list: () => [importWorkspace],
        async resolveByPath(path) {
          return path === importWorkspace.path ? importWorkspace : undefined
        },
      },
    } : {}),
    agentDefaultModel: { currentSelection: () => sourceSelection },
  }

  const warnings = []
  const ctx = {
    get: name => services[name],
    on(name, listener) {
      const list = operationListeners.get(name)
      if (list === undefined) operationListeners.set(name, [listener])
      else list.push(listener)
      return () => {
        const current = operationListeners.get(name) ?? []
        operationListeners.set(name, current.filter(entry => entry !== listener))
      }
    },
    emit(name, ...args) {
      for (const listener of operationListeners.get(name) ?? []) listener(...args)
    },
    effect(fn) {
      const cleanup = fn()
      if (typeof cleanup === 'function') cleanups.push(cleanup)
      return () => {}
    },
    logger: {
      warn(...args) { warnings.push(args.map(String).join(' ')) },
      error(...args) { warnings.push(args.map(String).join(' ')) },
    },
  }
  apply(ctx, options.productionBackend === true
    ? options.config
    : { ...(options.config ?? {}), __testBranchBackend: 'legacy' })

  return {
    ctx,
    routes,
    sessions,
    agents,
    records,
    recordAliases,
    recordKeyHistory,
    lineageStores,
    operationListeners,
    llmCalls,
    nativeRequests,
    createdSessions,
    attachedSessions,
    savedImages,
    importWorkspace,
    table,
    sourceSession,
    sourceAgent,
    sourceSelection,
    makeSession,
    makeAgent,
    runtime,
    cleanups,
    fixtureEvents,
    warnings,
  }
}

function makeResponse() {
  let resolve
  const done = new Promise((settle) => { resolve = settle })
  const res = {
    statusCode: 0,
    headers: {},
    body: '',
    writeHead(status, headers) {
      this.statusCode = status
      this.headers = headers
    },
    end(payload) {
      this.body = payload
      resolve(this)
    },
  }
  return { res, done }
}

// Materialized versions use real, version-specific host message ids. Tests
// written against an exchange-wide logical id keep addressing that current
// exchange through u<turn>/a<turn> aliases, while dedicated tests assert the
// actual host ids directly.
const legacyMessageAliases = new WeakMap()
const legacyTurnAliases = new WeakMap()
const legacyBranch1Aliases = new WeakMap()
const currentTurnSets = new WeakMap()

async function callRoute(harness, kind, options = {}) {
  const { method, url, body, remoteAddress = '127.0.0.1', host = '127.0.0.1:8883', origin } = options
  const aliases = legacyMessageAliases.get(harness)
  const turns = legacyTurnAliases.get(harness)
  let requestBody = body
  if (body !== undefined && requestBody === body && typeof body.messageId === 'string' && aliases?.has(body.messageId)) {
    requestBody = { ...body, messageId: aliases.get(body.messageId) }
  }
  if (requestBody !== undefined && typeof requestBody.turn === 'number' && turns?.has(requestBody.turn)
    && currentTurnSets.get(harness)?.has(requestBody.turn) !== true) {
    requestBody = { ...requestBody, turn: turns.get(requestBody.turn) }
  }
  const handler = harness.routes.get(`/dsh-chatlike/${kind}`)
  assert.ok(handler !== undefined, `route ${kind} is registered`)
  const listeners = new Map()
  const req = {
    method,
    url,
    headers: { host, ...(origin === undefined ? {} : { origin }) },
    socket: { remoteAddress },
    destroy() {},
    on(eventName, listener) {
      if (!listeners.has(eventName)) listeners.set(eventName, [])
      listeners.get(eventName).push(listener)
      return this
    },
  }
  const { res, done } = makeResponse()
  const handlerPromise = handler(req, res)
  if (requestBody !== undefined) {
    setImmediate(() => {
      const payload = Buffer.from(JSON.stringify(requestBody))
      for (const listener of listeners.get('data') ?? []) listener(payload)
      for (const listener of listeners.get('end') ?? []) listener()
    })
  }
  const response = await done
  await handlerPromise
  let json
  try { json = JSON.parse(response.body) } catch { json = undefined }
  const state = json?.state !== null && typeof json?.state === 'object' ? json.state : json
  if (state !== null && typeof state?.messages === 'object' && Array.isArray(state?.hiddenTurns)) {
    const nextAliases = new Map()
    const activeByTurn = new Map()
    for (const [actual, message] of Object.entries(state.messages)) {
      if (!Number.isInteger(message?.turn)) continue
      let pair = activeByTurn.get(message.turn)
      if (pair === undefined) {
        pair = {}
        activeByTurn.set(message.turn, pair)
      }
      pair[message.role] = actual
    }
    for (const [turn, pair] of activeByTurn) {
      if (pair.user !== undefined) nextAliases.set(`u${turn}`, pair.user)
      if (pair.assistant !== undefined) nextAliases.set(`a${turn}`, pair.assistant)
    }
    currentTurnSets.set(harness, new Set(activeByTurn.keys()))
    // Prompt replays get fresh host message ids so DSH's input-message reader
    // never merges two visible user bubbles. Keep every host id ever observed
    // for a logical branch1 as a test-only lookup alias.
    const branch1Aliases = legacyBranch1Aliases.get(harness) ?? new Map()
    const rememberBranch1Alias = (branch1, alias) => {
      if (typeof alias !== 'string' || alias === '') return
      let aliasesForBranch = branch1Aliases.get(branch1.id)
      if (aliasesForBranch === undefined) {
        aliasesForBranch = new Set()
        branch1Aliases.set(branch1.id, aliasesForBranch)
      }
      aliasesForBranch.add(alias)
    }
    for (const record of harness.records.values()) {
      const pair = activeByTurn.get(record.turn)
      for (const branch1 of record.branch1s) {
        rememberBranch1Alias(branch1, branch1.messageId)
        if (branch1.id === record.activeBranch1Id && pair?.user !== undefined) {
          rememberBranch1Alias(branch1, pair.user)
        }
      }
    }
    legacyBranch1Aliases.set(harness, branch1Aliases)
    for (const record of harness.records.values()) {
      const pair = activeByTurn.get(record.turn)
      if (pair === undefined) continue
      for (const branch1 of record.branch1s) {
        if (pair.user !== undefined) {
          for (const alias of branch1Aliases.get(branch1.id) ?? []) {
            nextAliases.set(alias, pair.user)
          }
        }
        for (const branch2 of branch1.branch2s) {
          if (pair.assistant !== undefined && typeof branch2.messageId === 'string') {
            nextAliases.set(branch2.messageId, pair.assistant)
          }
        }
      }
    }
    const actualMessages = state.messages
    state.messages = new Proxy(actualMessages, {
      get(target, property, receiver) {
        if (typeof property === 'string' && !Object.prototype.hasOwnProperty.call(target, property)
          && nextAliases.has(property)) {
          return target[nextAliases.get(property)]
        }
        return Reflect.get(target, property, receiver)
      },
      has(target, property) {
        return (typeof property === 'string' && nextAliases.has(property)) || Reflect.has(target, property)
      },
    })
    if (harness.recordAliases !== undefined && harness.recordKeyHistory !== undefined) {
      const nextTurns = legacyTurnAliases.get(harness) ?? new Map()
      for (const [currentKey, record] of harness.records.entries()) {
        for (const branch1 of record.branch1s) {
          let keys = harness.recordKeyHistory.get(branch1.id)
          if (keys === undefined) {
            keys = new Set()
            harness.recordKeyHistory.set(branch1.id, keys)
          }
          keys.add(currentKey)
          for (const key of keys) harness.recordAliases.set(key, currentKey)
        }
        for (const branch1 of record.branch1s) {
          const match = typeof branch1.messageId === 'string' ? /^u(\d+)$/.exec(branch1.messageId) : null
          if (match !== null) nextTurns.set(Number(match[1]), record.turn)
        }
      }
      legacyTurnAliases.set(harness, nextTurns)
    }
    legacyMessageAliases.set(harness, nextAliases)
  }
  return { status: response.statusCode, json, body: response.body }
}

function getState(harness, sessionId) {
  return callRoute(harness, 'state', {
    method: 'GET',
    url: `/dsh-chatlike/state?sessionId=${sessionId}`,
  })
}

function getContinuationProgress(harness, sessionId) {
  return callRoute(harness, 'continue-progress', {
    method: 'GET',
    url: `/dsh-chatlike/continue-progress?sessionId=${sessionId}`,
  })
}

function post(harness, kind, body) {
  return callRoute(harness, kind, { method: 'POST', url: `/dsh-chatlike/${kind}`, body })
}

async function waitForGeneration(harness, sessionId) {
  for (let attempt = 0; attempt < 300; attempt += 1) {
    const result = await getState(harness, sessionId)
    if (result.json?.generation?.pending !== true) return result
    await new Promise(resolve => setTimeout(resolve, 5))
  }
  throw new Error('generation did not finish')
}

function variantRecords(session) {
  return session.events.filter(item => item.type === VARIANT_RECORD_TYPE)
}

function operationRecords(harness) {
  return harness.sourceSession.events.filter(item => item.type === OPERATION_RECORD_TYPE)
}

function messageTextOfEvent(event) {
  const content = event?.type === 'user/message'
    ? event.data?.content
    : event?.type === 'assistant/message'
      ? event.data?.message?.content
      : []
  return (Array.isArray(content) ? content : [])
    .filter(block => block?.type === 'text' && typeof block.text === 'string')
    .map(block => block.text)
    .join('')
}

function lineageBranchContent(harness, kind, legacyId) {
  const link = [...harness.lineageStores.links.values()].find(item => (
    item.kind === kind && item.legacyId === legacyId
  ))
  if (link === undefined) return undefined
  const node = kind === 'branch1'
    ? harness.lineageStores.prompts.get(link.promptId)
    : harness.lineageStores.replies.get(link.replyId)
  if (node === undefined) return undefined
  const event = harness.sourceSession.events.find(item => item.seq === node.source.seq)
  if (event === undefined) return undefined
  let content
  if (kind === 'branch1') {
    if (event.type === 'user/message' && event.data?.id === node.source.messageId) content = event.data.content
    else if (event.type === LINEAGE_CONTENT_RECORD_TYPE && event.data?.role === 'user') {
      content = parseLineageContentAnchor(event.data).content
    }
  } else if (event.type === 'assistant/message' && event.data?.message?.id === node.source.messageId) {
    content = event.data.message.content
  } else if (event.type === LINEAGE_CONTENT_RECORD_TYPE && event.data?.role === 'assistant') {
    content = parseLineageContentAnchor(event.data).content
  }
  if (!Array.isArray(content)) return undefined
  return { content, text: extractText(content) }
}

function branchContentOf(harness, kind, branch) {
  if (kind === 'branch1') {
    if (typeof branch.text === 'string' && branch.text !== '') {
      return { text: branch.text, content: undefined }
    }
    return lineageBranchContent(harness, kind, branch.id)
  }
  if (Array.isArray(branch.content)) {
    return {
      content: branch.content,
      text: typeof branch.text === 'string' ? branch.text : extractText(branch.content),
    }
  }
  const linked = lineageBranchContent(harness, kind, branch.id)
  if (linked !== undefined) return linked
  if (typeof branch.text === 'string' && branch.text !== '') {
    return { content: undefined, text: branch.text }
  }
  return undefined
}

function tagBranchV2(harness, sessionId = 's1') {
  harness.lineageStores.modes.set(sessionId, {
    version: 1,
    sessionId,
    mode: 'v2',
    taggedAt: Date.now(),
  })
}

function nativeCrashPlan(harness, {
  targetPromptMessageId,
  targetAssistantMessageId,
  operationId,
  promptRequestId,
  replaceBranch2 = null,
  branch1Text,
}) {
  const events = harness.sourceSession.events
  const nodes = harness.sourceSession.surface.nodes
  const index = indexEvents(events)
  const targetRecord = [...harness.records.values()].find(record => (
    record.branch1s.some(branch1 => branch1.messageId === targetPromptMessageId)
    || record.branch1s.some(branch1 => branch1.branch2s.some(branch2 => branch2.messageId === targetAssistantMessageId))
  ))
  const promptId = targetRecord?.userMessageId ?? targetPromptMessageId
  const assistantId = targetRecord?.assistantMessageId ?? targetAssistantMessageId
  const promptEvent = events.find(item => (
    item.type === 'user/message' && item.data?.id === promptId && nodes.includes(item.seq)
  ))
  const assistantEvent = events.find(item => (
    item.type === 'assistant/message' && item.data?.message?.id === assistantId && nodes.includes(item.seq)
  ))
  assert.ok(promptEvent, 'native crash fixture prompt exists')
  assert.ok(assistantEvent, 'native crash fixture assistant exists')
  const previous = targetRecord
    ?? [...harness.records.values()].find(record => record.userMessageId === targetPromptMessageId)
  const startIndex = nodes.indexOf(promptEvent.seq)
  assert.notEqual(startIndex, -1, 'native crash fixture prompt is on the surface')
  const shadowed = nodes.slice(startIndex)
  const maskedTurns = [...new Set(shadowed
    .map(seq => index.turnOf.get(seq))
    .filter(turn => typeof turn === 'number' && turn > 0))]
  const branch1 = previous === undefined ? undefined : activeBranch1Of(previous)
  return {
    sessionId: 's1',
    operationId,
    promptRequestId,
    targetPromptSeq: promptEvent.seq,
    targetPromptMessageId: promptEvent.data.id,
    targetAssistantSeq: assistantEvent.seq,
    targetAssistantMessageId: assistantEvent.data.message.id,
    targetTurn: index.turnOf.get(promptEvent.seq),
    prefixLastSeq: startIndex > 0 ? nodes[startIndex - 1] : null,
    previousKey: previous?.id ?? `s1:${promptEvent.seq}`,
    previousExchange: previous === undefined ? null : structuredClone(previous),
    replaceBranch2: replaceBranch2 === null ? null : structuredClone(replaceBranch2),
    branch1Text: branch1Text ?? branch1?.text ?? messageTextOfEvent(promptEvent),
    previousAssistantText: messageTextOfEvent(assistantEvent),
    shadowed,
    maskedTurns,
  }
}

async function appendPendingNativeCrash(harness, plan) {
  await harness.runtime.appendOperation(harness.sourceSession, {
    version: OPERATION_VERSION,
    sessionId: plan.sessionId,
    operationId: plan.operationId,
    phase: 'pending',
    startedAt: Date.now(),
    plan: structuredClone(plan),
  })
  await harness.runtime.flush(harness.sourceSession)
}

function appendNativeCrashMask(harness, plan) {
  const carrier = shadowCarrier({
    id: `mask-${plan.operationId}`,
    operationId: plan.operationId,
    requestId: plan.promptRequestId,
    targetPromptSeq: plan.targetPromptSeq,
    targetAssistantSeq: plan.targetAssistantSeq,
    targetTurn: plan.targetTurn,
    maskedTurns: plan.maskedTurns,
  })
  harness.sourceSession.append('user/message', carrier, {
    surfaceOp: {
      op: 'replace',
      startSeq: plan.shadowed[0],
      endSeq: plan.shadowed[plan.shadowed.length - 1],
    },
    sourceEventSeqs: plan.shadowed,
  })
}

function appendNativeCrashTurn(harness, plan, options = {}) {
  const outcome = options.outcome ?? 'unfinished'
  const answer = options.answer ?? 'native recovered answer'
  const promptId = options.promptId ?? 'u-native-recovery'
  const assistantId = options.assistantId ?? 'a-native-recovery'
  const session = harness.sourceSession
  const nextTurn = maxTurnOf(indexEvents(session.events)) + 1
  session.append('turn/start', { turn: nextTurn })
  session.append('step/start', { turn: nextTurn, step: 1 })
  session.append('user/message', {
    id: promptId,
    role: 'user',
    content: [{ type: 'text', text: plan.branch1Text }],
    source: { kind: 'user', rpcId: plan.promptRequestId },
  }, { surfaceOp: 'append' })
  let assistantMessageId
  if (outcome === 'success') {
    session.append('assistant/message', {
      turn: nextTurn,
      step: 1,
      message: {
        id: assistantId,
        role: 'assistant',
        content: [
          { type: 'reasoning', text: 'native crash reasoning' },
          { type: 'text', text: answer },
        ],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
    }, { surfaceOp: 'append' })
    assistantMessageId = assistantId
  } else if (outcome === 'interrupted-text') {
    session.append('assistant/message', {
      turn: nextTurn,
      step: 1,
      message: {
        id: assistantId,
        role: 'assistant',
        content: [
          { type: 'reasoning', text: 'native crash reasoning' },
          { type: 'text', text: answer },
        ],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      interrupted: true,
      stream: [],
    }, { surfaceOp: 'append' })
    assistantMessageId = assistantId
  } else if (outcome === 'invalid') {
    session.append('assistant/message', {
      turn: nextTurn,
      step: 1,
      message: {
        id: assistantId,
        role: 'assistant',
        content: [{ type: 'reasoning', text: 'only native reasoning' }],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
    }, { surfaceOp: 'append' })
    assistantMessageId = assistantId
  }
  session.append('step/end', { turn: nextTurn, step: 1 })
  session.append('turn/end', {
    turn: nextTurn,
    reason: outcome === 'success' || outcome === 'invalid'
      ? { kind: 'completed' }
      : { kind: 'interrupted' },
  })
  return { turn: nextTurn, promptId, assistantId: assistantMessageId }
}

function restartFromHarness(harness) {
  const restarted = createHarness({ events: structuredClone(harness.sourceSession.events) })
  for (const [key, record] of harness.records) {
    restarted.records.set(key, structuredClone(record))
  }
  return restarted
}

function capturePartialRollback(harness) {
  return new Promise((resolve) => {
    const originalAppend = harness.sourceSession.append
    let replayMessages = 0
    let captured = false
    harness.sourceSession.append = function (...args) {
      const [type, data, intent] = args
      const source = type === 'user/message'
        ? data?.source
        : type === 'assistant/message'
          ? data?.message?.source
          : undefined
      if (!captured && typeof source?.branchReplayOriginalSeq === 'number') {
        replayMessages += 1
        if (replayMessages === 2) {
          captured = true
          resolve({
            events: structuredClone(harness.sourceSession.events),
            records: new Map([...harness.records].map(([key, record]) => [
              key,
              structuredClone(record),
            ])),
          })
          throw new Error('simulated crash during rollback replay')
        }
      }
      return originalAppend(type, data, intent)
    }
  })
}

function withInterruptedClosers(events) {
  const result = structuredClone(events)
  let openTurn
  let openStep
  let maxSeq = -1
  for (const item of result) {
    if (typeof item.seq === 'number') maxSeq = Math.max(maxSeq, item.seq)
    if (item.type === 'turn/start') {
      openTurn = item.data?.turn
      openStep = undefined
    } else if (item.type === 'step/start') {
      openStep = item.data?.step
    } else if (item.type === 'step/end') {
      openStep = undefined
    } else if (item.type === 'turn/end') {
      openTurn = undefined
      openStep = undefined
    }
  }
  if (openTurn === undefined) return result
  let seq = maxSeq + 1
  if (openStep !== undefined) {
    result.push(event(seq, 'step/end', { turn: openTurn, step: openStep }))
    seq += 1
  }
  result.push(event(seq, 'turn/end', { turn: openTurn, reason: { kind: 'interrupted' } }))
  return result
}

function recordForPromptMessage(harness, messageId) {
  return [...harness.records.values()].find(record => (
    record.userMessageId === messageId
    || record.branch1s.some(branch1 => branch1.messageId === messageId)
  ))
}

async function setupNativeCrashHarnessWithPriorVersion() {
  const harness = createHarness()
  await getState(harness, 's1')
  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'edited second answer',
  })
  assert.equal(edited.status, 200)
  return harness
}

function assertUniqueBranchParents(harness) {
  const parents = [...harness.records.values()]
    .filter(record => record.sessionId === 's1' && typeof record.parentBranch2Id === 'string')
    .map(record => record.parentBranch2Id)
  assert.equal(new Set(parents).size, parents.length)
}

async function selectVisibleBranch1Noop(harness, expectedText) {
  const view = await getState(harness, 's1')
  const found = Object.entries(view.json.messages).find(([, info]) => (
    info.role === 'user' && info.text === expectedText
  ))
  assert.ok(found, `visible user message "${expectedText}" exists`)
  const [messageId, info] = found
  const result = await post(harness, 'branch1', {
    sessionId: 's1',
    messageId,
    index: info.branch1?.index ?? 1,
  })
  assert.equal(result.status, 200)
  return { view, messageId, info, result }
}

test('state lists branchable prompts and their closing replies', async () => {
  const harness = createHarness()
  const result = await getState(harness, 's1')
  assert.equal(result.status, 200)
  assert.equal(result.json.ok, true)
  assert.equal(result.json.writable, true)
  assert.equal(result.json.busy, false)
  assert.deepEqual(Object.keys(result.json.messages).sort(), ['a1', 'a2', 'u1', 'u2'])
  assert.equal(result.json.messages.u1.role, 'user')
  assert.equal(result.json.messages.u1.turn, 1)
  assert.equal(result.json.messages.u1.text, 'first prompt')
  assert.equal(result.json.messages.u1.canEdit, true)
  assert.equal(result.json.messages.u1.canDelete, true)
  assert.equal(result.json.messages.u1.hasAnswer, true)
  assert.equal(result.json.messages.u1.answerVersionCount, 1)
  assert.deepEqual(result.json.messages.u1.branch1, { index: 1, total: 1 })
  assert.equal(result.json.messages.a1.role, 'assistant')
  assert.equal(result.json.messages.a1.text, 'first answer')
  assert.equal(result.json.messages.a1.canEdit, true)
  assert.equal(result.json.messages.a1.canRegenerate, true)
  assert.equal(result.json.messages.a1.canHide, true)
  assert.equal(result.json.messages.a1.canDelete, true)
  assert.equal(result.json.messages.a1.hasAnswer, true)
  assert.equal(result.json.messages.a1.answerVersionCount, 1)
  assert.equal(result.json.messages.u1.hasChildren, true)
  assert.equal(result.json.messages.a1.hasChildren, true)
  assert.equal(result.json.messages.u2.hasChildren, false)
  assert.equal(result.json.messages.a2.hasChildren, false)
  assert.equal(result.json.messages.a1.branchKind, 'original')
  assert.deepEqual(result.json.messages.a1.branch2, { index: 1, total: 1 })
  assert.deepEqual(result.json.hiddenTurns, [])
  assert.equal(result.json.generation, null)
})

test('an interrupted reply without final text is preserved as an unfinished version', async () => {
  const harness = createHarness({ events: fixtureEventsWithStoppedReply() })
  const before = await getState(harness, 's1')
  assert.equal(before.json.messages.u3.hostActions, false)
  assert.equal(before.json.messages.u3.unfinished, true)
  assert.equal(before.json.messages.u3.hasAnswer, true)
  assert.equal(before.json.messages.u3.answerVersionCount, 1)
  assert.equal(before.json.messages.u3.canEdit, true)
  assert.equal(before.json.messages.u3.canHide, true)
  assert.equal(harness.records.get('s1:15').branch1s[0].branch2s[0].kind, 'unfinished')
  const hidden = await post(harness, 'visibility', { sessionId: 's1', turn: 3, hidden: true })
  assert.equal(hidden.status, 200)
  assert.equal(hidden.json.state.messages.u3.hidden, true)
  const record = harness.records.get('s1:15')
  assert.equal(record.assistantMessageId, 'a3')
  assert.equal(record.version, 5)
  assert.equal(record.branch1s[0].branch2s.length, 1)
  assert.equal(record.branch1s[0].branch2s[0].text, '')
})

test('an interrupted reply with text is preserved and keeps its reply action row', async () => {
  const harness = createHarness({ events: fixtureEventsWithStoppedTextReply() })
  const result = await getState(harness, 's1')
  assert.equal(result.json.messages.u3.hostActions, true)
  assert.equal(result.json.messages.u3.unfinished, true)
  assert.equal(result.json.messages.u3.canEdit, true)
  assert.equal(result.json.messages.a3.unfinished, true)
  assert.equal(result.json.messages.a3.canEdit, true)
  const record = harness.records.get('s1:15')
  assert.ok(record)
  assert.equal(record.branch1s[0].branch2s[0].kind, 'unfinished')
  assert.equal(record.branch1s[0].branch2s[0].text, 'partial answer')
})

test('an unfinished turn exposes its active reply id and Git refs for the tail action row', { skip: !hasGit }, async (t) => {
  const repo = await createGitRefRepo(t)
  const harness = createHarness({ events: fixtureEventsWithStoppedReply() })
  const before = await getState(harness, 's1')
  assert.equal(before.status, 200)
  assert.equal(before.json.messages.u3.hostActions, false)
  assert.equal(before.json.messages.u3.unfinished, true)
  const branch2Id = harness.records.get('s1:15').branch1s[0].branch2s[0].id
  assert.equal(before.json.messages.u3.branch2Id, branch2Id)
  assert.equal(before.json.messages.u3.gitRefs, undefined)
  const linked = await post(harness, 'git-refs', {
    sessionId: 's1',
    branch2Id,
    refs: [{ repo: repo.repo, commit: repo.first, name: 'Unfinished', note: 'tail ref' }],
  })
  assert.equal(linked.status, 200, JSON.stringify(linked.json))
  const after = await getState(harness, 's1')
  assert.equal(after.json.messages.u3.branch2Id, branch2Id)
  assert.equal(after.json.messages.u3.gitRefs.length, 1)
  assert.equal(after.json.messages.u3.gitRefs[0].commit, repo.first)
  assert.equal(after.json.messages.u3.gitRefs[0].name, 'Unfinished')
})

test('a closed error turn with only an assistant attempt gets a virtual unfinished version', async () => {
  const harness = createHarness({ events: fixtureEventsWithErrorAttempt() })
  const before = await getState(harness, 's1')
  assert.equal(before.json.messages.u3.hostActions, false)
  assert.equal(before.json.messages.u3.unfinished, true)
  assert.equal(before.json.messages.u3.hasAnswer, true)
  assert.equal(before.json.messages.u3.canEdit, true)
  assert.equal(before.json.messages.u3.canHide, true)
  assert.ok(harness.records.get('s1:15').assistantMessageId.startsWith(VIRTUAL_ANSWER_PREFIX))
  const hidden = await post(harness, 'visibility', { sessionId: 's1', turn: 3, hidden: true })
  assert.equal(hidden.status, 200)
  assert.equal(hidden.json.state.messages.u3.hidden, true)
  const record = harness.records.get('s1:15')
  assert.ok(record.assistantMessageId.startsWith(VIRTUAL_ANSWER_PREFIX))
  assert.equal(record.assistantSeq, 18)
  assert.equal(record.branch1s[0].branch2s[0].text, '')
  const derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('error prompt'), false)
})

test('a later turn is reparented when an error turn is inserted into existing branch history', async () => {
  const harness = createHarness({ events: fixtureEventsWithErrorAttemptAndTail() })
  await getState(harness, 's1')
  const turn3 = harness.records.get('s1:15')
  const turn4 = harness.records.get('s1:21')
  assert.ok(turn3)
  assert.ok(turn4)
  assert.equal(turn4.parentBranch2Id, activeBranch2Of(activeBranch1Of(turn3)).id)

  // Simulate branch history written before error turns received a virtual anchor.
  const turn2 = [...harness.records.values()].find(record => record.userMessageId === 'u2')
  assert.ok(turn2)
  harness.records.delete('s1:15')
  harness.records.set('s1:21', {
    ...turn4,
    parentBranch2Id: activeBranch2Of(activeBranch1Of(turn2)).id,
  })

  const after = await getState(harness, 's1')
  assert.equal(after.status, 200)
  assert.equal(harness.records.size, 3)
  const repaired = await post(harness, 'repair-sessions', {})
  assert.equal(repaired.status, 200, JSON.stringify(repaired.json))
  assert.equal(repaired.json.repaired, 1)
  assert.equal(harness.records.size, 4)
  const rebuilt3 = harness.records.get('s1:15')
  const rebuilt4 = harness.records.get('s1:21')
  assert.ok(rebuilt3)
  assert.equal(rebuilt4.parentBranch2Id, activeBranch2Of(activeBranch1Of(rebuilt3)).id)
  const afterRepair = await getState(harness, 's1')
  assert.equal(afterRepair.status, 200)
})

test('switching an answer version replays a virtual unfinished descendant', async () => {
  const harness = createHarness({ events: fixtureEventsWithErrorAttempt() })
  await getState(harness, 's1')
  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a1', text: 'edited first answer',
  })
  assert.equal(edited.status, 200)
  const switched = await post(harness, 'branch2', { sessionId: 's1', messageId: 'a1', index: 1 })
  assert.equal(switched.status, 200)
  const replayed = Object.values(switched.json.state.messages)
    .filter(message => message.role === 'user' && message.turn > 1 && message.text !== 'first prompt')
  assert.equal(replayed.length, 2)
  const secondPrompt = replayed.find(message => message.text === 'second prompt')
  const errorPrompt = replayed.find(message => message.text === 'error prompt')
  assert.ok(secondPrompt)
  assert.ok(errorPrompt)
  assert.equal(errorPrompt.unfinished, true)
  assert.equal(errorPrompt.hostActions, false)
  assert.equal(errorPrompt.canEdit, true)
  const errorRecord = [...harness.records.values()]
    .find(record => record.branch1s[0].text === 'error prompt')
  assert.ok(errorRecord)
  assert.ok(errorRecord.assistantMessageId.startsWith(VIRTUAL_ANSWER_PREFIX))
})

test('editing a stopped prompt keeps that turn in the branch tree', async () => {
  const harness = createHarness({ events: fixtureEventsWithStoppedReply() })
  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'u3', text: 'revised stopped prompt',
  })
  assert.equal(edited.status, 200)
  assert.equal(edited.json.kind, 'branch1')
  assert.equal(edited.json.total, 2)
  assert.equal(edited.json.autoRegenerate, undefined)
  const record = harness.records.get('s1:15')
  assert.equal(record.branch1s.length, 2)
  assert.equal(edited.json.state.messages.u3.text, 'revised stopped prompt')
  assert.equal(edited.json.state.messages.u3.branch1.total, 2)
  assert.equal(edited.json.state.messages.u3.unfinished, true)
})

test('a retry from a stopped prompt adds a finished answer and keeps the unfinished version', async () => {
  const harness = createHarness({ native: true, events: fixtureEventsWithStoppedReply() })
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'u3' })
  assert.equal(started.status, 200)
  assert.equal(started.json.native, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  const retried = finished.json.messages['u-native-1']
  assert.ok(retried)
  assert.equal(retried.role, 'user')
  assert.equal(retried.text, 'stopped prompt')
  assert.deepEqual(retried.branch2, { index: 2, total: 2 })
  const record = [...harness.records.values()]
    .find(candidate => candidate.userMessageId === 'u-native-1')
  assert.ok(record)
  assert.equal(record.assistantMessageId, 'a-native-1')
  assert.equal(record.branch1s[0].branch2s.length, 2)
  assert.equal(record.branch1s[0].branch2s[0].kind, 'unfinished')
  assert.equal(record.branch1s[0].branch2s[1].kind, 'regenerate')
})

test('a retry from a virtual error turn adds a finished answer', async () => {
  const harness = createHarness({ native: true, events: fixtureEventsWithErrorAttempt() })
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'u3' })
  assert.equal(started.status, 200)
  assert.equal(started.json.native, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  const retried = finished.json.messages['u-native-1']
  assert.ok(retried)
  assert.deepEqual(retried.branch2, { index: 2, total: 2 })
  const record = [...harness.records.values()]
    .find(candidate => candidate.userMessageId === 'u-native-1')
  assert.ok(record)
  assert.equal(record.assistantMessageId, 'a-native-1')
  assert.equal(record.branch1s[0].branch2s[0].kind, 'unfinished')
  assert.equal(record.branch1s[0].branch2s[1].kind, 'regenerate')
})

test('retrying an unfinished prompt with a file block requires the native path', async () => {
  const events = fixtureEventsWithErrorAttempt()
  const prompt = events.find(item => item.type === 'user/message' && item.data.id === 'u3')
  prompt.data.content = [
    { type: 'text', text: 'error prompt' },
    { type: 'file', attachment: { id: 'file-1', name: 'notes.txt', mediaType: 'text/plain' } },
  ]
  const harness = createHarness({ native: true, events })
  const result = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'u3' })
  assert.equal(result.status, 409)
  assert.equal(result.json.code, 'native-required')
  const view = await getState(harness, 's1')
  assert.equal(view.json.generation, null)
})

test('editing a stopped prompt with regeneration immediately retries the new version', async () => {
  const harness = createHarness({ native: true, events: fixtureEventsWithStoppedReply() })
  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'u3', text: 'revised stopped prompt', regenerate: true,
  })
  assert.equal(edited.status, 200)
  assert.equal(edited.json.kind, 'branch1')
  assert.equal(edited.json.autoRegenerate.started, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  const retried = finished.json.messages['u-native-1']
  assert.ok(retried)
  assert.equal(retried.text, 'revised stopped prompt')
  assert.deepEqual(retried.branch1, { index: 2, total: 2 })
  assert.deepEqual(retried.branch2, { index: 1, total: 1 })
  const record = [...harness.records.values()]
    .find(candidate => candidate.userMessageId === 'u-native-1')
  assert.ok(record)
  assert.equal(record.branch1s.length, 2)
  assert.equal(record.branch1s[0].branch2s.length, 1)
  assert.equal(record.branch1s[1].branch2s.length, 1)
})

test('editing a user prompt creates branch1 and keeps the reply as branch2', async () => {
  const harness = createHarness()
  const before = JSON.stringify(harness.sourceSession.events)
  const result = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'u1',
    text: 'edited first prompt',
  })
  assert.equal(result.status, 200)
  assert.equal(result.json.ok, true)
  assert.equal(result.json.unchanged, undefined)
  assert.equal(result.json.kind, 'branch1')
  assert.equal(result.json.index, 2)
  assert.equal(result.json.total, 2)
  assert.equal(result.json.state.messages.u1.text, 'edited first prompt')
  assert.deepEqual(result.json.state.messages.u1.branch1, { index: 2, total: 2 })
  assert.equal(result.json.state.messages.a1.text, 'first answer')
  assert.deepEqual(result.json.state.messages.a1.branch2, { index: 1, total: 1 })
  assert.equal(result.json.state.messages.u2, undefined)
  assert.equal(result.json.state.messages.a2, undefined)
  assert.deepEqual(result.json.state.hiddenTurns, [2])
  assert.equal(harness.sessions.size, 1)
  assert.equal(harness.records.size, 2)

  const records = variantRecords(harness.sourceSession)
  assert.equal(records.length, 2)
  const targets = records[0].data.targets
  assert.deepEqual(targets, [
    { seq: 3, messageId: 'u1', text: 'edited first prompt' },
    { seq: 4, messageId: 'a1', text: 'first answer' },
  ])
  // The original event remains in the log; the active path is a new real turn.
  assert.equal(harness.sourceSession.events.find(item => item.seq === 3).data.content[0].text, 'first prompt')
  assert.equal(JSON.stringify(harness.sourceSession.events.slice(0, 13)), before)
  const derived = harness.sourceSession.deriveMessages()
  assert.equal(derived.some(message => message.role === 'user' && message.content[0]?.text === 'edited first prompt'), true)
  assert.equal(
    derived.find(message => message.role === 'user' && message.content[0]?.text === 'edited first prompt').content[0].text,
    'edited first prompt',
  )
  assert.equal(derived.find(message => message.role === 'assistant').content[1].text, 'first answer')
  const record = harness.records.get('s1:3')
  assert.ok(record)
  assert.equal(record.branch1s.length, 2)
  assert.equal(record.branch1s[1].branch2s.length, 1)
  assert.equal(record.branch1s[1].branch2s[0].kind, 'copy')
  assert.deepEqual(record.branch1s[1].branch2s[0].content, record.branch1s[0].branch2s[0].content)
  assert.deepEqual(record.branch1s[1].branch2s[0].content, [
    { type: 'reasoning', text: 'think' },
    { type: 'text', text: 'first answer' },
  ])
  const turn2 = harness.records.get('s1:9')
  assert.equal(turn2.parentBranch2Id, record.branch1s[0].activeBranch2Id)
})

test('editing a prompt records a shadow-price claim for DSH context accounting', async () => {
  const measured = []
  const tokenMeter = {
    measure(session) {
      const nodes = session.surface.nodes.map(seq => ({
        seq,
        heuristicTokens: (seq + 1) * 3,
      }))
      measured.push(nodes)
      return { nodes }
    },
  }
  const harness = createHarness({ tokenMeter })
  const result = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'u1',
    text: 'edited first prompt',
  })
  assert.equal(result.status, 200)
  assert.equal(result.json.state.messages.u1.text, 'edited first prompt')
  assert.equal(result.json.state.messages.a1.text, 'first answer')
  assert.equal(result.json.state.messages.u2, undefined)
  const events = harness.sourceSession.events
  const carrier = events.find(item => (
    item.type === 'user/message'
    && item.surfaceOp?.op === 'replace'
    && item.data?.source?.op === 'switch-path'
  ))
  assert.ok(carrier)
  const carrierIndex = events.indexOf(carrier)
  assert.ok(carrierIndex > 0)
  const claim = events[carrierIndex - 1]
  assert.equal(claim.type, 'compaction/prune')
  assert.deepEqual(claim.data.shadowedRange, {
    start: carrier.surfaceOp.startSeq,
    end: carrier.surfaceOp.endSeq,
  })
  assert.deepEqual(claim.data.shadowedSeqs, carrier.sourceEventSeqs)
  assert.equal(
    claim.data.shadowedTokenCount,
    carrier.sourceEventSeqs.reduce((sum, seq) => sum + ((seq + 1) * 3), 0),
  )
  assert.ok(measured.length > 0)
  for (const replacement of events.filter(item => item.surfaceOp?.op === 'replace')) {
    const index = events.indexOf(replacement)
    assert.equal(events[index - 1]?.type, 'compaction/prune',
      'every branch surface replacement is immediately preceded by its shadow price')
  }
})

test('native regeneration records a shadow-price claim for its surface mask', async () => {
  const tokenMeter = {
    measure(session) {
      return {
        nodes: session.surface.nodes.map(seq => ({ seq, heuristicTokens: seq + 1 })),
      }
    },
  }
  const harness = createHarness({ native: true, tokenMeter })
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a1' })
  assert.equal(started.status, 200)
  await waitForGeneration(harness, 's1')
  const events = harness.sourceSession.events
  const carrier = events.find(item => (
    item.type === 'user/message'
    && item.surfaceOp?.op === 'replace'
    && item.data?.source?.op === 'regenerate-turn'
  ))
  assert.ok(carrier)
  const carrierIndex = events.indexOf(carrier)
  const claim = events[carrierIndex - 1]
  assert.equal(claim?.type, 'compaction/prune')
  assert.deepEqual(claim.data.shadowedRange, {
    start: carrier.surfaceOp.startSeq,
    end: carrier.surfaceOp.endSeq,
  })
  assert.deepEqual(claim.data.shadowedSeqs, carrier.sourceEventSeqs)
  assert.equal(
    claim.data.shadowedTokenCount,
    carrier.sourceEventSeqs.reduce((sum, seq) => sum + (seq + 1), 0),
  )
})

test('path switching falls back cleanly when a shadow-price claim is rejected', async () => {
  const tokenMeter = {
    measure(session) {
      return {
        nodes: session.surface.nodes.map(seq => ({ seq, heuristicTokens: seq + 1 })),
      }
    },
  }
  const harness = createHarness({ tokenMeter })
  const originalAppend = harness.sourceSession.append
  harness.sourceSession.append = function appendWithRejectedClaim(type, data, intent) {
    if (type === 'compaction/prune') throw new Error('shadow-price claims are not supported')
    return originalAppend.call(this, type, data, intent)
  }
  const result = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'u1',
    text: 'edited first prompt',
  })
  assert.equal(result.status, 200)
  assert.equal(result.json.state.messages.u1.text, 'edited first prompt')
  assert.equal(harness.sourceSession.events.some(item => item.type === 'compaction/prune'), false)
  assert.ok(harness.warnings.some(warning => warning.includes('surface shadow price')))
})

test('replayed assistant steps keep their own provider usage samples', () => {
  const first = {
    inputTokens: 100, outputTokens: 10, cacheReadTokens: 1000, cacheWriteTokens: 0, totalTokens: 1110,
  }
  const second = {
    inputTokens: 50, outputTokens: 20, cacheReadTokens: 2000, cacheWriteTokens: 0, totalTokens: 2070,
  }
  const summary = {
    uncachedInputTokens: 150,
    outputTokens: 30,
    cacheReadTokens: 3000,
    cacheWriteTokens: 0,
    totalTokens: 3180,
  }
  const assistant = (seq, step, usage) => event(seq, 'assistant/message', {
    turn: 1,
    step,
    message: {
      id: `a-${seq}`,
      role: 'assistant',
      content: [{ type: 'text', text: 'step' }],
      source: { kind: 'model', provider: 'p', model: 'm' },
    },
    stream: [],
    usage,
  }, { surfaceOp: 'append' })
  const events = [
    event(0, 'turn/start', { turn: 1 }),
    event(1, 'step/start', { turn: 1, step: 1 }),
    assistant(2, 1, first),
    event(3, 'step/end', { turn: 1, step: 1 }),
    event(4, 'step/start', { turn: 1, step: 2 }),
    assistant(5, 2, second),
    event(6, 'step/end', { turn: 1, step: 2 }),
    event(7, 'turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]
  const writes = [
    { type: 'assistant/message', replayOf: 2, data: { usage: undefined } },
    { type: 'assistant/message', replayOf: 5, data: {} },
  ]
  applyReplayUsage(writes, indexEvents(events), [{
    sourceTurn: 1,
    assistantSeq: 5,
    branch2: { usage: summary },
  }])
  assert.deepEqual(writes[0].data.usage, first)
  assert.deepEqual(writes[1].data.usage, second)
})

test('failed replay attempts stay on earlier steps instead of the closing reply', () => {
  const first = {
    inputTokens: 100, outputTokens: 10, cacheReadTokens: 100, cacheWriteTokens: 0, totalTokens: 210,
  }
  const second = {
    inputTokens: 50, outputTokens: 5, cacheReadTokens: 200, cacheWriteTokens: 0, totalTokens: 255,
  }
  const failed = {
    inputTokens: 30, outputTokens: 5, cacheReadTokens: 50, cacheWriteTokens: 0, totalTokens: 85,
  }
  const summary = {
    uncachedInputTokens: first.inputTokens + second.inputTokens + failed.inputTokens,
    outputTokens: first.outputTokens + second.outputTokens + failed.outputTokens,
    cacheReadTokens: first.cacheReadTokens + second.cacheReadTokens + failed.cacheReadTokens,
    cacheWriteTokens: 0,
    totalTokens: first.totalTokens + second.totalTokens + failed.totalTokens,
  }
  const assistant = (seq, step, usage) => event(seq, 'assistant/message', {
    turn: 1,
    step,
    message: {
      id: `a-${seq}`,
      role: 'assistant',
      content: [{ type: 'text', text: 'step' }],
      source: { kind: 'model', provider: 'p', model: 'm' },
    },
    stream: [],
    usage,
  }, { surfaceOp: 'append' })
  const events = [
    event(0, 'turn/start', { turn: 1 }),
    event(1, 'step/start', { turn: 1, step: 1 }),
    assistant(2, 1, first),
    event(3, 'step/end', { turn: 1, step: 1 }),
    event(4, 'step/start', { turn: 1, step: 2 }),
    assistant(5, 2, second),
    event(6, 'step/end', { turn: 1, step: 2 }),
    event(7, 'turn/end', { turn: 1, reason: { kind: 'completed' } }),
  ]
  const writes = [
    { type: 'assistant/message', replayOf: 2, data: {} },
    { type: 'assistant/message', replayOf: 5, data: {} },
  ]
  applyReplayUsage(writes, indexEvents(events), [{
    sourceTurn: 1,
    assistantSeq: 5,
    branch2: { usage: summary },
  }])
  assert.deepEqual(writes[0].data.usage, {
    inputTokens: first.inputTokens + failed.inputTokens,
    outputTokens: first.outputTokens + failed.outputTokens,
    cacheReadTokens: first.cacheReadTokens + failed.cacheReadTokens,
    cacheWriteTokens: 0,
    totalTokens: first.totalTokens + failed.totalTokens,
  })
  assert.deepEqual(writes[1].data.usage, second)
})

test('replayed source usage follows native branch replay pointers', () => {
  const native = {
    inputTokens: 40, outputTokens: 8, cacheReadTokens: 300, cacheWriteTokens: 0, totalTokens: 348,
  }
  const summary = {
    uncachedInputTokens: 40, outputTokens: 8, cacheReadTokens: 300, cacheWriteTokens: 0, totalTokens: 348,
  }
  const nativeEvent = event(2, 'assistant/message', {
    turn: 1, step: 1,
    message: {
      id: 'native',
      role: 'assistant',
      content: [{ type: 'text', text: 'answer' }],
      source: { kind: 'model', provider: 'p', model: 'm' },
    },
    stream: [],
    usage: native,
  })
  const replayedEvent = event(9, 'assistant/message', {
    turn: 1, step: 1,
    message: {
      id: 'copy',
      role: 'assistant',
      content: [{ type: 'text', text: 'answer' }],
      source: { kind: 'model', provider: 'p', model: 'm', branchReplayOriginalSeq: 2 },
    },
    stream: [],
    usage: zeroUsageLike(native),
  })
  const index = {
    bySeq: new Map([[nativeEvent.seq, nativeEvent], [replayedEvent.seq, replayedEvent]]),
    turnOf: new Map([[replayedEvent.seq, 1]]),
  }
  const writes = [{ type: 'assistant/message', replayOf: 9, data: {} }]
  applyReplayUsage(writes, index, [{
    sourceTurn: 1,
    assistantSeq: 9,
    branch2: { usage: summary },
  }])
  assert.deepEqual(writes[0].data.usage, native)
})

test('a path switch keeps per-step usage on replayed assistant steps', async () => {
  const harness = createHarness({ events: fixtureEventsWithMultiStepUsage() })
  const initial = await getState(harness, 's1')
  assert.equal(initial.status, 200)
  const summary = {
    uncachedInputTokens: MULTI_STEP_USAGE.first.inputTokens + MULTI_STEP_USAGE.second.inputTokens,
    outputTokens: MULTI_STEP_USAGE.first.outputTokens + MULTI_STEP_USAGE.second.outputTokens,
    cacheReadTokens: MULTI_STEP_USAGE.first.cacheReadTokens + MULTI_STEP_USAGE.second.cacheReadTokens,
    cacheWriteTokens: 0,
    totalTokens: MULTI_STEP_USAGE.first.totalTokens + MULTI_STEP_USAGE.second.totalTokens,
  }
  const record = harness.records.get('s1:8')
  assert.ok(record)
  const withUsage = structuredClone(record)
  activeBranch2Of(activeBranch1Of(withUsage)).usage = summary
  harness.records.set(record.id, withUsage)

  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a2', text: 'edited second answer',
  })
  assert.equal(edited.status, 200)
  const back = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a2', index: 1,
  })
  assert.equal(back.status, 200)

  const replayed = harness.sourceSession.events.filter(event => (
    event.type === 'assistant/message'
    && event.data?.message?.source?.branchReplayBy === 'dsh-chatlike'
    && [9, 12].includes(event.data?.message?.source?.branchReplayOriginalSeq)
  ))
  const firstStep = replayed
    .filter(event => event.data.message.source.branchReplayOriginalSeq === 9)
    .at(-1)
  const closingStep = replayed
    .filter(event => event.data.message.source.branchReplayOriginalSeq === 12)
    .at(-1)
  assert.ok(firstStep)
  assert.ok(closingStep)
  assert.deepEqual(firstStep.data.usage, MULTI_STEP_USAGE.first)
  assert.deepEqual(closingStep.data.usage, MULTI_STEP_USAGE.second)
  assert.equal(firstStep.data.usage.inputTokens + closingStep.data.usage.inputTokens, summary.uncachedInputTokens)
  assert.equal(firstStep.data.usage.outputTokens + closingStep.data.usage.outputTokens, summary.outputTokens)
  assert.equal(
    firstStep.data.usage.cacheReadTokens + closingStep.data.usage.cacheReadTokens,
    summary.cacheReadTokens,
  )
  assert.equal(firstStep.data.usage.totalTokens + closingStep.data.usage.totalTokens, summary.totalTokens)
})

test('editing an assistant reply creates branch2 under the active branch1', async () => {
  const harness = createHarness()
  const result = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a1',
    text: 'rewritten first answer',
  })
  assert.equal(result.status, 200)
  assert.equal(result.json.kind, 'branch2')
  assert.equal(result.json.index, 2)
  assert.equal(result.json.total, 2)
  assert.equal(result.json.state.messages.a1.text, 'rewritten first answer')
  assert.deepEqual(result.json.state.messages.a1.branch2, { index: 2, total: 2 })
  assert.deepEqual(
    Object.values(result.json.state.messages).find(message => message.role === 'user').branch1,
    { index: 1, total: 1 },
  )
  const derived = harness.sourceSession.deriveMessages()
  const assistant = derived.find(message => message.role === 'assistant')
  assert.equal(assistant.content[0].type, 'reasoning')
  assert.equal(assistant.content[1].text, 'rewritten first answer')
  assert.equal(Object.prototype.hasOwnProperty.call(assistant.source, 'replayState'), false)
  assert.equal(harness.sessions.size, 1)
  const record = harness.records.get('s1:3')
  assert.equal(record.branch1s[0].branch2s.length, 2)
  assert.equal(record.branch1s[0].branch2s[1].kind, 'edit')
  assert.equal(harness.records.get('s1:9').parentBranch2Id, record.branch1s[0].branch2s[0].id)
})

test('editing an interrupted reply with body text is allowed', async () => {
  const harness = createHarness({
    productionBackend: true,
    events: fixtureEventsWithStoppedTextReply(),
  })
  const before = await getState(harness, 's1')
  assert.equal(before.status, 200, before.body)
  assert.equal(before.json.messages.a3.unfinished, true)
  assert.equal(before.json.messages.a3.canEdit, true)
  assert.equal(before.json.messages.a3.text, 'partial answer')
  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a3',
    text: 'edited interrupted answer',
    blocks: [{ type: 'text', text: 'edited interrupted answer' }],
  })
  assert.equal(edited.status, 200, edited.body)
  assert.equal(edited.json.kind, 'branch2')
  assert.equal(Object.values(edited.json.state.messages).some(message => (
    message.role === 'assistant' && message.text === 'edited interrupted answer'
  )), true)
})

test('editing a reply inherits the replaced version usage', async () => {
  const harness = createHarness()
  await getState(harness, 's1')
  const record = harness.records.get('s1:3')
  const withUsage = structuredClone(record)
  const usage = {
    uncachedInputTokens: 100,
    outputTokens: 20,
    cacheReadTokens: 30,
    cacheWriteTokens: 0,
    totalTokens: 150,
  }
  activeBranch2Of(activeBranch1Of(withUsage)).usage = structuredClone(usage)
  harness.records.set(record.id, withUsage)

  const result = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a1',
    text: 'rewritten first answer',
  })
  assert.equal(result.status, 200, JSON.stringify(result.json))
  const edited = harness.records.get('s1:3').branch1s[0].branch2s
    .find(branch => branch.kind === 'edit')
  assert.ok(edited)
  assert.deepEqual(edited.usage, usage)
  assert.deepEqual(result.json.state.messages.a1.usage, usage)
  const tree = (await post(harness, 'tree', { sessionId: 's1' })).json
  const treeEdit = tree.records.flatMap(record => record.branch1s.flatMap(branch1 => branch1.branch2s))
    .find(branch => branch.kind === 'edit')
  assert.equal(treeEdit.tokens, usage.totalTokens)
})

test('editModelOverwrite keeps the normal edit path, removes the old branch, and inherits its version number', async () => {
  const harness = createHarness({ config: { editModelOverwrite: true } })
  const before = await getState(harness, 's1')
  const originalBranch2 = before.json.messages.a1
  assert.deepEqual(originalBranch2.branch2, { index: 1, total: 1 })
  const recordBefore = harness.records.get('s1:3')
  const oldBranch = structuredClone(recordBefore.branch1s[0].branch2s[0])
  assert.equal(harness.records.get('s1:9').parentBranch2Id, oldBranch.id)

  const result = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a1',
    text: 'rewritten first answer',
  })
  assert.equal(result.status, 200, JSON.stringify(result.json))
  assert.equal(result.json.kind, 'branch2')
  assert.equal(result.json.index, 1)
  assert.equal(result.json.total, 1)
  const assistantAfter = Object.values(result.json.state.messages)
    .find(message => message.role === 'assistant' && message.text === 'rewritten first answer')
  assert.ok(assistantAfter)
  assert.deepEqual(assistantAfter.branch2, { index: 1, total: 1 })
  const refreshed = await getState(harness, 's1')
  assert.equal(refreshed.status, 200)
  assert.deepEqual(harness.warnings.filter(line => line.includes('could not refresh branch anchors')), [])

  const record = harness.records.get('s1:3')
  assert.equal(record.branch1s.length, 1)
  assert.equal(record.branch1s[0].branch2s.length, 1)
  const newBranch = record.branch1s[0].branch2s[0]
  assert.notEqual(newBranch.id, oldBranch.id)
  assert.equal(newBranch.kind, 'edit')
  assert.equal(newBranch.text, 'rewritten first answer')
  assert.equal(record.branch1s[0].activeBranch2Id, newBranch.id)
  const childRecord = [...harness.records.values()]
    .find(entry => entry.branch1s.some(branch1 => branch1.text === 'second prompt'))
  assert.ok(childRecord)
  assert.equal(childRecord.parentBranch2Id, newBranch.id)
  assert.equal(Object.values(result.json.state.messages)
    .some(message => message.role === 'assistant' && message.text === 'second answer'), true)
  const derived = harness.sourceSession.deriveMessages()
  assert.deepEqual(
    derived.filter(message => message.role === 'assistant').map(message => message.content.at(-1).text),
    ['rewritten first answer', 'second answer'],
  )
})

test('editModelOverwrite moves the new branch into a non-final original slot', async () => {
  let enabled = false
  const harness = createHarness({ config: { editModelOverwrite: { get: () => enabled } } })
  const first = await post(harness, 'edit', { sessionId: 's1', messageId: 'a1', text: 'first rewrite' })
  assert.equal(first.status, 200)
  assert.equal(first.json.index, 2)
  assert.equal(first.json.total, 2)
  const editedMessageId = Object.keys(first.json.state.messages)
    .find(id => first.json.state.messages[id]?.role === 'assistant' && first.json.state.messages[id]?.text === 'first rewrite')
  assert.ok(editedMessageId)
  enabled = true
  const second = await post(harness, 'edit', { sessionId: 's1', messageId: editedMessageId, text: 'second rewrite' })
  assert.equal(second.status, 200, JSON.stringify(second.json))
  assert.equal(second.json.index, 2)
  assert.equal(second.json.total, 2)
  const record = harness.records.get('s1:3')
  assert.equal(record.branch1s[0].branch2s.length, 2)
  assert.equal(record.branch1s[0].branch2s[0].text, 'first answer')
  assert.equal(record.branch1s[0].branch2s[1].text, 'second rewrite')
  assert.equal(record.branch1s[0].branch2s[1].kind, 'edit')
  assert.notEqual(record.branch1s[0].branch2s[1].id, record.branch1s[0].branch2s[0].id)
})

test('editing a non-final assistant reply puts the new version immediately after the original when overwrite is off', async () => {
  const harness = createHarness()
  await getState(harness, 's1')
  const record = structuredClone(harness.records.get('s1:3'))
  const branch1 = record.branch1s[0]
  const originalId = branch1.activeBranch2Id
  const siblingId = 'later-sibling-branch2'
  const sibling = structuredClone(branch1.branch2s.find(branch2 => branch2.id === originalId))
  sibling.id = siblingId
  sibling.messageId = siblingId
  sibling.text = 'later sibling answer'
  branch1.branch2s.push(sibling)
  branch1.activeBranch2Id = originalId
  record.updatedAt = Date.now()
  harness.records.set(record.id, record)
  await getState(harness, 's1')

  const result = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a1',
    text: 'rewritten first answer',
  })
  assert.equal(result.status, 200, JSON.stringify(result.json))
  assert.equal(result.json.index, 2)
  assert.equal(result.json.total, 3)
  const assistantAfter = Object.values(result.json.state.messages)
    .find(message => message.role === 'assistant' && message.text === 'rewritten first answer')
  assert.ok(assistantAfter)
  assert.deepEqual(assistantAfter.branch2, { index: 2, total: 3 })

  const updated = harness.records.get('s1:3')
  const branches = updated.branch1s[0].branch2s
  assert.equal(branches.length, 3)
  assert.equal(branches[0].id, originalId)
  assert.equal(branches[1].text, 'rewritten first answer')
  assert.equal(branches[1].kind, 'edit')
  assert.equal(branches[2].id, siblingId)
  assert.equal(updated.branch1s[0].activeBranch2Id, branches[1].id)
})

test('editModelOverwrite keeps a middle reply’s descendants and a consistent path', async () => {
  const harness = createHarness({
    events: fixtureEventsWithTail(),
    config: { editModelOverwrite: true },
  })
  const before = await getState(harness, 's1')
  assert.equal(before.json.messages.a3.text, 'third answer')
  const result = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'rewritten second answer',
  })
  assert.equal(result.status, 200, JSON.stringify(result.json))
  assert.equal(result.json.index, 1)
  assert.equal(result.json.total, 1)
  const after = await getState(harness, 's1')
  assert.equal(after.status, 200)
  assert.equal(Object.values(after.json.messages)
    .some(message => message.role === 'assistant' && message.text === 'rewritten second answer'), true)
  assert.equal(Object.values(after.json.messages)
    .some(message => message.role === 'assistant' && message.text === 'third answer'), true)
  assert.deepEqual(harness.warnings.filter(line => line.includes('could not refresh branch anchors')), [])
})

test('assistant content snapshots preserve full blocks and Markdown verbatim across edits and switches', async () => {
  const events = fixtureEvents()
  events.find(item => item.seq === 4).data.message.content.push({
    type: 'custom-card', payload: { links: ['archive'], nested: { keep: true } },
  })
  const harness = createHarness({ events })
  const initial = await getState(harness, 's1')
  assert.equal(initial.status, 200)
  const originalContent = [
    { type: 'reasoning', text: 'think' },
    { type: 'text', text: 'first answer' },
    { type: 'custom-card', payload: { links: ['archive'], nested: { keep: true } } },
  ]
  const record = harness.records.get('s1:3')
  assert.deepEqual(record.branch1s[0].branch2s[0].content, originalContent)

  const markdown = [
    '## 标题',
    '',
    '- **粗体** 与 `inline`',
    '- 第二项',
    '',
    '> 引用',
    '>',
    '> > 嵌套引用',
    '',
    '```js',
    'const answer = "<&>"',
    '  return answer',
    '```',
    '',
    '[链接](https://example.com/a?b=1&c=2)  ',
    '下一行',
  ].join('\n')
  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a1', text: markdown,
  })
  assert.equal(edited.status, 200)
  assert.equal(edited.json.state.messages.a1.text, markdown)
  const branch1 = [...harness.records.values()]
    .flatMap(candidate => candidate.branch1s)
    .find(candidate => candidate.branch2s.some(branch2 => branch2.text === markdown))
  assert.ok(branch1)
  assert.equal(branch1.branch2s.length, 2)
  assert.deepEqual(branch1.branch2s[0].content, originalContent)
  assert.deepEqual(branch1.branch2s[1].content, [
    { type: 'reasoning', text: 'think' },
    { type: 'text', text: markdown },
    { type: 'custom-card', payload: { links: ['archive'], nested: { keep: true } } },
  ])
  assert.equal(branch1.branch2s[1].text, markdown)
  assert.deepEqual(
    harness.sourceSession.deriveMessages().find(message => message.role === 'assistant').content,
    branch1.branch2s[1].content,
  )

  const editedAssistantId = Object.entries(edited.json.state.messages)
    .find(([, message]) => message.role === 'assistant')?.[0]
  assert.ok(editedAssistantId)
  const restoredOriginal = await post(harness, 'branch2', {
    sessionId: 's1', messageId: editedAssistantId, index: 1,
  })
  assert.equal(restoredOriginal.status, 200)
  assert.equal(restoredOriginal.json.state.messages.a1.text, 'first answer')
  assert.deepEqual(
    harness.sourceSession.deriveMessages().find(message => message.role === 'assistant').content,
    originalContent,
  )

  const originalAssistantId = Object.entries(restoredOriginal.json.state.messages)
    .find(([, message]) => message.role === 'assistant')?.[0]
  assert.ok(originalAssistantId)
  const restoredMarkdown = await post(harness, 'branch2', {
    sessionId: 's1', messageId: originalAssistantId, index: 2,
  })
  assert.equal(restoredMarkdown.status, 200)
  assert.equal(restoredMarkdown.json.state.messages.a1.text, markdown)
  assert.deepEqual(
    harness.sourceSession.deriveMessages().find(message => message.role === 'assistant').content,
    branch1.branch2s[1].content,
  )
})

test('editing a user prompt can immediately regenerate through the native agent loop', async () => {
  const promptRequestId = '223e4567-e89b-42d3-a456-426614174000'
  const harness = createHarness({ native: true })
  const result = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'u1',
    text: 'edited first prompt',
    regenerate: true,
    promptRequestId,
  })
  assert.equal(result.status, 200)
  assert.equal(result.json.ok, true)
  assert.equal(result.json.kind, 'branch1')
  assert.equal(result.json.index, 2)
  assert.equal(result.json.total, 2)
  assert.deepEqual(result.json.autoRegenerate, {
    requested: true,
    started: true,
    pending: true,
    native: true,
  })
  assert.equal(result.json.state.generation.pending, true)
  assert.equal(result.json.state.generation.mode, 'native')

  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.deepEqual(finished.json.generation.result.branch1, { index: 2, total: 2 })
  assert.deepEqual(finished.json.generation.result.branch2, { index: 1, total: 1 })
  assert.equal(finished.json.messages['u-native-1'].text, 'edited first prompt')
  assert.deepEqual(finished.json.messages['u-native-1'].branch1, { index: 2, total: 2 })
  assert.equal(finished.json.messages['a-native-1'].text, 'native regenerated answer')
  assert.equal(finished.json.messages['a-native-1'].promptMessageId, 'u-native-1')
  assert.deepEqual(finished.json.messages['a-native-1'].branch1, { index: 2, total: 2 })
  assert.deepEqual(finished.json.messages['a-native-1'].branch2, { index: 1, total: 1 })
  assert.deepEqual(finished.json.hiddenTurns, [2, 3])
  assert.equal(finished.json.supersededTurns.includes(1), true)
  assert.equal(finished.json.messages.u2, undefined)
  assert.equal(finished.json.messages.a2, undefined)

  assert.equal(harness.nativeRequests.length, 1)
  assert.equal(harness.nativeRequests[0].requestId, promptRequestId)
  assert.deepEqual(harness.nativeRequests[0].content, [
    { type: 'text', text: 'edited first prompt' },
  ])
  assert.equal(harness.llmCalls.length, 0)
  const record = [...harness.records.values()].find(entry => entry.userMessageId === 'u-native-1')
  assert.ok(record)
  assert.equal(record.branch1s.length, 2)
  assert.equal(branchContentOf(harness, 'branch1', record.branch1s[1])?.text, 'edited first prompt')
  assert.deepEqual(
    record.branch1s[1].branch2s.map(entry => branchContentOf(harness, 'branch2', entry)?.text),
    ['native regenerated answer'],
  )
  assert.deepEqual(record.branch1s[1].branch2s.map(entry => entry.kind), ['regenerate'])
  assert.deepEqual(
    record.branch1s[0].branch2s.map(entry => branchContentOf(harness, 'branch2', entry)?.text),
    ['first answer'],
  )

  const previousBranch1 = await post(harness, 'branch1', {
    sessionId: 's1', messageId: 'u-native-1', index: 1,
  })
  assert.equal(previousBranch1.status, 200)
  assert.equal(previousBranch1.json.state.messages['u-native-1'].text, 'first prompt')
  assert.equal(previousBranch1.json.state.messages['a-native-1'].text, 'first answer')
  assert.deepEqual(previousBranch1.json.state.messages['a-native-1'].branch2, { index: 1, total: 1 })
  assert.equal(Object.values(previousBranch1.json.state.messages).some(message => message.text === 'second prompt'), true)
  const currentBranch1 = await post(harness, 'branch1', {
    sessionId: 's1', messageId: 'u-native-1', index: 2,
  })
  assert.equal(currentBranch1.status, 200)
  assert.equal(currentBranch1.json.state.messages['u-native-1'].text, 'edited first prompt')
  assert.equal(currentBranch1.json.state.messages['a-native-1'].text, 'native regenerated answer')
  assert.deepEqual(currentBranch1.json.state.messages['a-native-1'].branch2, { index: 1, total: 1 })
  assert.equal(Object.values(currentBranch1.json.state.messages).some(message => message.text === 'second prompt'), false)
})

test('editing a prompt with attachments stores them per question version and replays them natively', async () => {
  const harness = createHarness({ native: true })
  const attachments = harness.ctx.get('attachments')
  const admitted = []
  attachments.admitPromptContent = async (parts) => {
    assert.equal(parts.length, 1)
    admitted.push(structuredClone(parts[0]))
    return [{
      type: 'image',
      attachment: {
        attachmentId: 'edited-image-1',
        mediaType: parts[0].mediaType,
        bytes: 3,
        width: 1,
        height: 1,
        ...(parts[0].name === undefined ? {} : { name: parts[0].name }),
      },
    }]
  }
  const result = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'u1',
    text: 'edited prompt with a diagram',
    regenerate: true,
    attachments: [{ type: 'image', mediaType: 'image/png', data: 'AQID', name: 'diagram.png' }],
  })
  assert.equal(result.status, 200)
  assert.equal(result.json.autoRegenerate.started, true)
  assert.deepEqual(admitted, [{ type: 'image', mediaType: 'image/png', data: 'AQID', name: 'diagram.png' }])
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  const expectedBlock = {
    type: 'image',
    attachment: {
      attachmentId: 'edited-image-1',
      mediaType: 'image/png',
      bytes: 3,
      width: 1,
      height: 1,
      name: 'diagram.png',
    },
  }
  assert.deepEqual(finished.json.messages['u-native-1'].attachments, [expectedBlock])
  assert.deepEqual(harness.nativeRequests[0].content, [
    { type: 'image', mediaType: 'image/png', data: 'AQID', name: 'diagram.png' },
    { type: 'text', text: 'edited prompt with a diagram' },
  ])
  const record = [...harness.records.values()]
    .find(entry => entry.userMessageId === 'u-native-1')
  assert.ok(record)
  assert.equal(record.branch1s[0].attachments, undefined)
  assert.deepEqual(record.branch1s[1].attachments, [expectedBlock])

  const previous = await post(harness, 'branch1', {
    sessionId: 's1', messageId: 'u-native-1', index: 1,
  })
  assert.equal(previous.status, 200)
  assert.deepEqual(previous.json.state.messages['u-native-1'].attachments, [])
  assert.equal(previous.json.state.messages['u-native-1'].text, 'first prompt')
  const next = await post(harness, 'branch1', {
    sessionId: 's1', messageId: 'u-native-1', index: 2,
  })
  assert.equal(next.status, 200)
  assert.deepEqual(next.json.state.messages['u-native-1'].attachments, [expectedBlock])
  assert.equal(next.json.state.messages['u-native-1'].text, 'edited prompt with a diagram')
})

test('an image-only prompt is editable and can regenerate an image-only new question version', async () => {
  const events = fixtureEvents()
  const originalImage = {
    attachmentId: 'original-only-image',
    mediaType: 'image/png',
    bytes: 3,
    width: 1,
    height: 1,
    name: 'only.png',
  }
  events.find(item => item.type === 'user/message' && item.data.id === 'u1').data.content = [
    { type: 'image', attachment: originalImage },
  ]
  const harness = createHarness({ native: true, events })
  const attachments = harness.ctx.get('attachments')
  attachments.admitPromptContent = async parts => {
    assert.equal(parts.length, 1)
    assert.deepEqual(parts[0], { type: 'image', mediaType: 'image/png', data: 'AQID', name: 'only.png' })
    return [{
      type: 'image',
      attachment: {
        attachmentId: 'edited-only-image',
        mediaType: 'image/png',
        bytes: 3,
        width: 1,
        height: 1,
        name: 'only.png',
      },
    }]
  }

  const before = await getState(harness, 's1')
  assert.equal(before.json.messages.u1.text, '')
  assert.equal(before.json.messages.u1.canEdit, true)
  assert.deepEqual(before.json.messages.u1.attachments, [{ type: 'image', attachment: originalImage }])

  const trulyEmpty = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'u1', text: '', attachments: [],
  })
  assert.equal(trulyEmpty.status, 400)
  assert.equal(trulyEmpty.json.code, 'empty')

  const result = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'u1', text: '', regenerate: true,
    attachments: [{ type: 'image', mediaType: 'image/png', data: 'AQID', name: 'only.png' }],
  })
  assert.equal(result.status, 200)
  assert.equal(result.json.kind, 'branch1')
  assert.equal(result.json.autoRegenerate.started, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages['u-native-1'].text, '')
  assert.equal(finished.json.messages['u-native-1'].canEdit, true)
  assert.deepEqual(finished.json.messages['u-native-1'].attachments, [{
    type: 'image',
    attachment: {
      attachmentId: 'edited-only-image',
      mediaType: 'image/png',
      bytes: 3,
      width: 1,
      height: 1,
      name: 'only.png',
    },
  }])
  assert.deepEqual(harness.nativeRequests[0].content, [
    { type: 'image', mediaType: 'image/png', data: 'AQID', name: 'only.png' },
  ])
  assert.equal(finished.json.messages['a-native-1'].canEdit, true)
  assert.equal(finished.json.messages['a-native-1'].canRegenerate, true)

  const editedReply = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a-native-1', text: 'edited reply to an image-only prompt',
  })
  assert.equal(editedReply.status, 200)
  assert.equal(editedReply.json.state.messages['a-native-1'].text, 'edited reply to an image-only prompt')
  assert.equal(editedReply.json.state.messages['u-native-1'].text, '')

  const regenerated = await post(harness, 'regenerate', {
    sessionId: 's1', messageId: 'a-native-1',
  })
  assert.equal(regenerated.status, 200)
  const regeneratedFinished = await waitForGeneration(harness, 's1')
  assert.equal(regeneratedFinished.json.generation.error, undefined)
  assert.equal(regeneratedFinished.json.messages['a-native-1'].text, 'native regenerated answer')
  assert.equal(regeneratedFinished.json.messages['u-native-1'].text, '')
})

test('editing a prompt with a file attachment resolves its receipt and re-uploads it for native regeneration', async () => {
  const harness = createHarness({ native: true })
  const attachments = harness.ctx.get('attachments')
  const getService = harness.ctx.get
  const fileRef = { attachmentId: 'file-edit-1', name: 'notes.txt', bytes: 3 }
  let uploads = 0
  const uploadsService = {
    resolve(_agent, receiptId) {
      return receiptId === 'receipt-edit-1' ? { type: 'file', attachment: fileRef } : undefined
    },
    async uploadStream(request) {
      assert.equal(request.sessionId, 's1')
      assert.equal(request.name, 'notes.txt')
      let size = 0
      for await (const chunk of request.data) size += chunk.length
      assert.equal(size, 3)
      uploads += 1
      return { receiptId: `receipt-native-${uploads}`, file: fileRef }
    },
  }
  harness.ctx.get = name => name === 'fileUploads' ? uploadsService : getService(name)
  attachments.admitPromptContent = async parts => parts
  attachments.readFileStream = async function* (ref) {
    assert.equal(ref.attachmentId, 'file-edit-1')
    yield new Uint8Array([9, 8, 7])
  }
  const result = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'u1', text: 'edited prompt with a file',
    regenerate: true, attachments: [{ type: 'file', receiptId: 'receipt-edit-1' }],
  })
  assert.equal(result.status, 200)
  assert.equal(result.json.autoRegenerate.started, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  assert.deepEqual(finished.json.messages['u-native-1'].attachments, [{
    type: 'file', attachment: fileRef,
  }])
  assert.deepEqual(harness.nativeRequests[0].content, [
    { type: 'file', receiptId: 'receipt-native-1' },
    { type: 'text', text: 'edited prompt with a file' },
  ])
  const record = [...harness.records.values()]
    .find(entry => entry.userMessageId === 'u-native-1')
  assert.deepEqual(record.branch1s[1].attachments, [{ type: 'file', attachment: fileRef }])
})

test('an explicit empty composer attachment list removes inherited attachments from only the new question version', async () => {
  const events = fixtureEvents()
  const originalImage = {
    attachmentId: 'original-image',
    mediaType: 'image/png',
    bytes: 3,
    width: 1,
    height: 1,
    name: 'original.png',
  }
  events.find(item => item.type === 'user/message' && item.data.id === 'u1').data.content = [
    { type: 'image', attachment: originalImage },
    { type: 'text', text: 'first prompt' },
  ]
  const harness = createHarness({ native: true, events })
  const before = await getState(harness, 's1')
  assert.deepEqual(before.json.messages.u1.attachments, [{ type: 'image', attachment: originalImage }])
  const result = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'u1', text: 'edited without attachment',
    regenerate: true, attachments: [],
  })
  assert.equal(result.status, 200)
  assert.equal(result.json.autoRegenerate.started, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  assert.deepEqual(finished.json.messages['u-native-1'].attachments, [])
  assert.deepEqual(harness.nativeRequests[0].content, [
    { type: 'text', text: 'edited without attachment' },
  ])
  const previous = await post(harness, 'branch1', {
    sessionId: 's1', messageId: 'u-native-1', index: 1,
  })
  assert.equal(previous.status, 200)
  assert.deepEqual(previous.json.state.messages['u-native-1'].attachments, [
    { type: 'image', attachment: originalImage },
  ])
  const next = await post(harness, 'branch1', {
    sessionId: 's1', messageId: 'u-native-1', index: 2,
  })
  assert.equal(next.status, 200)
  assert.deepEqual(next.json.state.messages['u-native-1'].attachments, [])
})

test('a failed automatic regeneration still keeps the new question version', async () => {
  const events = fixtureEvents()
  events.find(item => item.seq === 4).data.message.content = [
    { type: 'text', text: 'first answer part 1' },
    { type: 'text', text: 'first answer part 2' },
  ]
  const harness = createHarness({ native: true, events })
  const result = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'u1',
    text: 'edited first prompt',
    regenerate: true,
  })
  assert.equal(result.status, 200)
  assert.equal(result.json.ok, true)
  assert.equal(result.json.kind, 'branch1')
  assert.equal(result.json.index, 2)
  assert.equal(result.json.total, 2)
  assert.equal(result.json.autoRegenerate.requested, true)
  assert.equal(result.json.autoRegenerate.started, false)
  assert.equal(result.json.autoRegenerate.error.code, 'not-available')
  assert.equal(result.json.state.messages.u1.text, 'edited first prompt')
  assert.deepEqual(result.json.state.messages.u1.branch1, { index: 2, total: 2 })
  assert.equal(result.json.state.generation, null)
  assert.equal(harness.nativeRequests.length, 0)
  assert.equal(harness.llmCalls.length, 0)
})

test('automatic regeneration after an edit replaces the first reply on the direct path', async () => {
  const harness = createHarness()
  const result = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'u1',
    text: 'edited first prompt',
    regenerate: true,
  })
  assert.equal(result.status, 200)
  assert.equal(result.json.kind, 'branch1')
  assert.equal(result.json.autoRegenerate.started, true)
  assert.equal(result.json.autoRegenerate.native, undefined)

  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.generation.mode, 'direct')
  assert.equal(finished.json.messages.u1.text, 'edited first prompt')
  assert.equal(finished.json.messages.a1.text, 'regenerated answer')
  assert.deepEqual(finished.json.messages.a1.branch2, { index: 1, total: 1 })
  assert.equal(finished.json.messages.u2, undefined)
  assert.equal(finished.json.messages.a2, undefined)
  assert.equal(harness.nativeRequests.length, 0)
  assert.equal(harness.llmCalls.length, 1)

  const record = harness.records.get('s1:3')
  assert.ok(record)
  assert.deepEqual(record.branch1s[1].branch2s.map(entry => entry.text), ['regenerated answer'])
  assert.deepEqual(record.branch1s[1].branch2s.map(entry => entry.kind), ['regenerate'])
  assert.deepEqual(record.branch1s[0].branch2s.map(entry => entry.text), ['first answer'])
  const original = await post(harness, 'branch1', {
    sessionId: 's1', messageId: 'u1', index: 1,
  })
  assert.equal(original.status, 200)
  assert.equal(Object.values(original.json.state.messages).some(message => message.text === 'second prompt'), true)
  const selected = await post(harness, 'branch1', {
    sessionId: 's1', messageId: 'u1', index: 2,
  })
  assert.equal(selected.status, 200)
  assert.equal(Object.values(selected.json.state.messages).some(message => message.text === 'second prompt'), false)
})

test('branch1 switches update the user prompt and the active branch2 list', async () => {
  const harness = createHarness()
  await post(harness, 'edit', { sessionId: 's1', messageId: 'u1', text: 'edited first prompt' })
  await post(harness, 'edit', { sessionId: 's1', messageId: 'a1', text: 'answer under edited prompt' })

  let state = await getState(harness, 's1')
  assert.equal(state.json.messages.u1.text, 'edited first prompt')
  assert.equal(state.json.messages.a1.text, 'answer under edited prompt')
  assert.deepEqual(state.json.messages.a1.branch2, { index: 2, total: 2 })

  const back = await post(harness, 'branch1', { sessionId: 's1', messageId: 'u1', index: 1 })
  assert.equal(back.status, 200)
  assert.equal(back.json.level, 'branch1')
  assert.equal(back.json.index, 1)
  assert.equal(back.json.total, 2)
  assert.equal(back.json.state.messages.u1.text, 'first prompt')
  assert.equal(back.json.state.messages.a1.text, 'first answer')
  assert.deepEqual(back.json.state.messages.a1.branch2, { index: 1, total: 1 })

  const forward = await post(harness, 'branch1', { sessionId: 's1', messageId: 'u1', index: 2 })
  assert.equal(forward.status, 200)
  assert.equal(forward.json.state.messages.u1.text, 'edited first prompt')
  assert.equal(forward.json.state.messages.a1.text, 'answer under edited prompt')
  assert.deepEqual(forward.json.state.messages.a1.branch2, { index: 2, total: 2 })

  const secondBack = await post(harness, 'branch2', { sessionId: 's1', messageId: 'a1', index: 1 })
  assert.equal(secondBack.status, 200)
  assert.equal(secondBack.json.level, 'branch2')
  assert.equal(secondBack.json.index, 1)
  assert.equal(secondBack.json.total, 2)
  assert.equal(secondBack.json.state.messages.a1.text, 'first answer')
  const activeReply = harness.sourceSession.deriveMessages().find(message => message.role === 'assistant')
  assert.equal(activeReply.content[1].text, 'first answer')
})

test('goal turns expose ordinary actions and branch replays stay marked as history', async () => {
  const events = fixtureEvents()
  const prompt = events.find(item => item.type === 'user/message' && item.data.id === 'u2')
  prompt.data = {
    ...prompt.data,
    source: { kind: 'goal', goalId: 'goal-test', revision: 1, round: 1 },
    content: [{ type: 'text', text: '<goal_round>\nObjective: "finish the test"\nRound: 1/8' }],
  }
  const harness = createHarness({ events })
  const initial = await getState(harness, 's1');
  assert.equal(initial.json.messages.u2.text.startsWith('<goal_round>'), true)
  assert.equal(initial.json.messages.a2.text, 'second answer')
  assert.equal(initial.json.messages.u2.goalLocked, true)
  assert.equal(initial.json.messages.a2.goalLocked, true)
  assert.equal(initial.json.messages.u1.goalLocked, false)
  assert.equal(initial.json.messages.a1.goalLocked, false)
  assert.equal(initial.json.messages.u1.canEdit, true)
  assert.equal(initial.json.messages.a1.canEdit, true)
  for (const id of ['u2', 'a2']) {
    const message = initial.json.messages[id]
    assert.equal(message.canEdit, true)
    assert.equal(message.canHide, true)
    assert.equal(message.canDelete, true)
  }
  assert.equal(initial.json.messages.a2.canRegenerate, true)
  assert.equal(initial.json.messages.a2.canContinue, true)
  assert.equal(harness.records.size, 2)
  const turn1 = harness.records.get('s1:3')
  const goalRecord = [...harness.records.values()].find(record => record.userMessageId === 'u2')
  assert.ok(goalRecord)
  assert.equal(goalRecord.parentBranch2Id, turn1.branch1s[0].activeBranch2Id)
  assert.equal(goalRecord.branch1s[0].text.startsWith('<goal_round>'), true)

  // A neighbor before the goal stays editable and switchable. Restoring the
  // old path replays the goal round as marked replay history so DSH's goal
  // fold does not mistake the copy for a new admitted round.
  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'u1', text: 'edited first prompt',
  });
  assert.equal(edited.status, 200)
  assert.equal(Object.values(edited.json.state.messages)
    .some(message => message.text.startsWith('<goal_round>')), false)
  const back = await post(harness, 'branch1', {
    sessionId: 's1', messageId: 'u1', index: 1,
  });
  assert.equal(back.status, 200)
  const restoredEntries = Object.entries(back.json.state.messages)
  const restoredMessages = restoredEntries.map(([, message]) => message)
  const restoredGoalEntry = restoredEntries.find(([, message]) => message.role === 'user' && message.text.startsWith('<goal_round>'))
  assert.ok(restoredGoalEntry)
  const restoredGoalId = restoredGoalEntry[0]
  const restoredGoal = restoredGoalEntry[1]
  assert.equal(restoredGoal.goalLocked, true)
  assert.equal(restoredGoal.canEdit, true)
  assert.equal(restoredMessages.some(message => message.role === 'assistant' && message.text === 'second answer'), true)
  const replayedGoal = [...harness.sourceSession.events].reverse()
    .find(item => item.type === 'user/message' && item.data.source?.kind === 'dsh-chatlike:goal-replay')
  assert.ok(replayedGoal)
  assert.equal(replayedGoal.data.source.goalId, 'goal-test')
  assert.equal(replayedGoal.data.source.revision, 1)
  assert.equal(replayedGoal.data.source.round, 1)
  const replayEdit = await post(harness, 'edit', {
    sessionId: 's1', messageId: restoredGoalId, text: 'edited goal prompt after replay',
    regenerate: false,
  })
  assert.equal(replayEdit.status, 200, JSON.stringify(replayEdit.json))
  assert.equal(Object.values(replayEdit.json.state.messages)
    .some(message => message.role === 'user' && message.text === 'edited goal prompt after replay'), true)
  assert.equal(harness.records.size, 2)

  // The default allows every action, but the policy interface can still
  // restrict capabilities for callers that need it.
  harness.runtime.goalMessagePolicy = {
    version: 1,
    id: 'future-edit-test',
    capabilities: () => ({ edit: true }),
  }
  const withPolicy = await getState(harness, 's1')
  const policyGoalAssistant = Object.values(withPolicy.json.messages)
    .find(message => message.role === 'assistant' && message.text === 'second answer')
  assert.ok(policyGoalAssistant)
  assert.equal(policyGoalAssistant.canEdit, true)
  assert.equal(policyGoalAssistant.canRegenerate, false)
  assert.equal(policyGoalAssistant.canContinue, false)
  assert.equal(policyGoalAssistant.canDelete, false)
  assert.equal(policyGoalAssistant.goalLocked, true)

})

test('goal turns can be deleted without removing their durable goal events', async () => {
  const events = fixtureEventsWithTail()
  const prompt = events.find(item => item.type === 'user/message' && item.data.id === 'u2')
  prompt.data = {
    ...prompt.data,
    source: { kind: 'goal', goalId: 'goal-test', revision: 1, round: 1 },
    content: [{ type: 'text', text: '<goal_round>\nObjective: "finish the test"\nRound: 1/8' }],
  }
  const harness = createHarness({ events })
  const initial = await getState(harness, 's1')
  assert.equal(initial.json.messages.u2.canDelete, true)
  assert.equal(initial.json.messages.a2.canDelete, true)
  const goalSourceCount = () => harness.sourceSession.events.filter(item => (
    item.type === 'user/message' && item.data.source?.kind === 'goal'
  )).length
  const goalsBefore = goalSourceCount()
  const beforeEvents = harness.sourceSession.events.length
  const deleted = await post(harness, 'delete', { sessionId: 's1', turn: 2 })
  assert.equal(deleted.status, 200, deleted.body)
  assert.equal(deleted.json.ok, true)
  assert.equal(Object.values(deleted.json.state.messages)
    .some(message => typeof message.text === 'string' && message.text.startsWith('<goal_round>')), false)
  assert.equal(Object.values(deleted.json.state.messages)
    .some(message => message.text === 'third prompt'), true)
  assert.equal(Object.values(deleted.json.state.messages)
    .some(message => message.text === 'third answer'), true)
  assert.equal(goalSourceCount(), goalsBefore)
  assert.ok(harness.sourceSession.events.length > beforeEvents)
})

test('a goal-protected reply can be continued without adding a goal round', async () => {
  const events = fixtureEvents()
  const prompt = events.find(item => item.type === 'user/message' && item.data.id === 'u2')
  prompt.data = {
    ...prompt.data,
    source: { kind: 'goal', goalId: 'goal-test', revision: 1, round: 1 },
    content: [{ type: 'text', text: '<goal_round>\nObjective: "finish the test"\nRound: 1/8' }],
  }
  const harness = createHarness({
    events,
    llm: () => (async function* chunks() {
      yield { type: 'text-delta', index: 0, text: ' continued' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  const goalSourceCount = () => harness.sourceSession.events.filter(item => (
    item.type === 'user/message' && item.data.source?.kind === 'goal'
  )).length
  const before = await getState(harness, 's1')
  assert.equal(before.json.messages.a2.goalLocked, true)
  assert.equal(before.json.messages.a2.canRegenerate, true)
  assert.equal(before.json.messages.a2.canContinue, true)
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200, JSON.stringify(started.json))
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages.a2.text, 'second answer continued')
  assert.equal(goalSourceCount(), 1)
  const record = harness.records.get('s1:9')
  assert.equal(record.branch1s[0].branch2s.length, 2)
  assert.equal(harness.llmCalls.length, 1)
})

test('goal turns support editing, regenerating, and visibility changes without adding a goal round', async () => {
  const make = (options = {}) => {
    const events = fixtureEventsWithTail()
    const prompt = events.find(item => item.type === 'user/message' && item.data.id === 'u2')
    prompt.data = {
      ...prompt.data,
      source: { kind: 'goal', goalId: 'goal-test', revision: 1, round: 1 },
      content: [{ type: 'text', text: '<goal_round>\nObjective: "finish the test"\nRound: 1/8' }],
    }
    return createHarness({ ...options, events })
  }
  const goalSourceCount = harness => harness.sourceSession.events.filter(item => (
    item.type === 'user/message' && item.data.source?.kind === 'goal'
  )).length
  const cases = [
    {
      name: 'goal prompt edit with native regeneration',
      options: { native: true },
      action: 'edit',
      body: {
        sessionId: 's1', messageId: 'u2', text: 'edited goal prompt', regenerate: true,
      },
      wait: true,
    },
    {
      name: 'goal visibility',
      options: {},
      action: 'visibility',
      body: { sessionId: 's1', turn: 2, hidden: true },
      wait: false,
    },
    {
      name: 'direct goal regeneration',
      options: {},
      action: 'regenerate',
      body: { sessionId: 's1', messageId: 'a2' },
      wait: true,
    },
    {
      name: 'native goal regeneration',
      options: { native: true },
      action: 'regenerate',
      body: { sessionId: 's1', messageId: 'a2' },
      wait: true,
    },
  ]
  for (const item of cases) {
    const harness = make(item.options)
    await getState(harness, 's1')
    assert.equal(goalSourceCount(harness), 1)
    const result = await post(harness, item.action, item.body)
    assert.equal(result.status, 200, `${item.name}: ${JSON.stringify(result.json)}`)
    if (item.wait) {
      const finished = await waitForGeneration(harness, 's1')
      assert.equal(finished.json.generation.pending, false, item.name)
      assert.equal(finished.json.generation.error, undefined, item.name)
    }
    assert.equal(goalSourceCount(harness), 1, `${item.name} must not add a goal round`)
  }
})

test('ordinary continuation after a goal round forwards the goal prompt as plain text', async () => {
  const events = fixtureEvents()
  const prompt = events.find(item => item.type === 'user/message' && item.data.id === 'u2')
  prompt.data = {
    ...prompt.data,
    source: { kind: 'goal', goalId: 'goal-test', revision: 1, round: 1 },
    content: [{ type: 'text', text: '<goal_round>\nObjective: "finish the test"\nRound: 1/8' }],
  }
  const harness = createHarness({
    events,
    llm: () => (async function* chunks() {
      yield { type: 'text-delta', index: 0, text: ' continued' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  await getState(harness, 's1')
  appendConversationTurn(harness.sourceSession, {
    turn: 3, userId: 'u3', assistantId: 'a3', prompt: 'third prompt', answer: 'third answer',
  })
  const before = await getState(harness, 's1')
  assert.equal(before.json.messages.a3.goalLocked, false)
  assert.equal(before.json.messages.a3.canContinue, true)
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a3' })
  assert.equal(started.status, 200, JSON.stringify(started.json))
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages.a3.text, 'third answer continued')
  const call = harness.llmCalls[0]
  const goalMessage = call.messages.find(message => (
    message.role === 'user'
    && Array.isArray(message.content)
    && message.content.some(block => typeof block?.text === 'string' && block.text.startsWith('<goal_round>')))
  )
  assert.ok(goalMessage)
  assert.deepEqual(goalMessage.source, { kind: 'user' })
})

test('a human turn with a goal-mutating tool call allows edits and deletion', async () => {
  const makeEvents = () => {
    const items = fixtureEvents()
    items.push(event(13, 'tool/call', {
      turn: 2, step: 1, callId: 'goal-update-1', name: 'update_goal', arguments: '{}',
    }, { surfaceOp: 'append' }))
    return items
  }
  const events = makeEvents()
  const harness = createHarness({ events })
  const state = await getState(harness, 's1')
  assert.equal(state.json.messages.u1.goalLocked, false)
  assert.equal(state.json.messages.u1.canEdit, true)
  assert.equal(state.json.messages.u2.goalLocked, true)
  assert.equal(state.json.messages.a2.goalLocked, true)
  assert.equal(state.json.messages.a2.canEdit, true)
  assert.equal(state.json.messages.a2.canRegenerate, true)
  const edit = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a2', text: 'edited goal-operation answer',
  })
  assert.equal(edit.status, 200, edit.body)
  assert.equal(Object.values(edit.json.state.messages)
    .some(message => message.text === 'edited goal-operation answer'), true)
  const deleteHarness = createHarness({ events: makeEvents() })
  await getState(deleteHarness, 's1')
  const deleteTurn = await post(deleteHarness, 'delete', { sessionId: 's1', turn: 2 })
  assert.equal(deleteTurn.status, 200, deleteTurn.body)
  assert.equal(deleteTurn.json.ok, true)
  assert.equal(Object.values(deleteTurn.json.state.messages)
    .some(message => message.text === 'second prompt'), false)
})

test('branch1 switching swaps the whole descendant path of a turn', async () => {
  const harness = createHarness()
  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'u1', text: 'edited first prompt',
  });
  assert.equal(edited.status, 200)
  assert.equal(edited.json.kind, 'branch1')
  assert.equal(edited.json.state.messages.u2, undefined)
  assert.equal(edited.json.state.messages.a2, undefined)
  assert.deepEqual(edited.json.state.hiddenTurns, [2])
  assert.equal(harness.records.size, 2)

  const turn1 = harness.records.get('s1:3')
  const turn2 = [...harness.records.values()].find(record => record.userMessageId === 'u2')
  assert.equal(turn2.parentBranch2Id, turn1.branch1s[0].activeBranch2Id)

  const back = await post(harness, 'branch1', {
    sessionId: 's1', messageId: 'u1', index: 1,
  });
  assert.equal(back.status, 200)
  const restored = Object.values(back.json.state.messages)
  assert.equal(restored.some(message => message.role === 'user' && message.text === 'second prompt'), true)
  assert.equal(restored.some(message => message.role === 'assistant' && message.text === 'second answer'), true)
  assert.deepEqual(back.json.state.hiddenTurns, [2])
  assert.equal(harness.records.size, 2)
  assert.ok(harness.records.get('s1:9'))
  assert.equal(harness.sourceSession.deriveMessages().some(message => (
    message.role === 'user' && message.content[0]?.text === 'second prompt'
  )), true)

  const forward = await post(harness, 'branch1', {
    sessionId: 's1', messageId: 'u1', index: 2,
  })
  assert.equal(forward.status, 200)
  assert.equal(Object.values(forward.json.state.messages).some(message => message.text === 'second prompt'), false)
  assert.equal(harness.sourceSession.deriveMessages().some(message => (
    message.role === 'user' && message.content[0]?.text === 'second prompt'
  )), false)
})

test('the branch tree previews every version and selects a nested reply path atomically', async () => {
  const harness = createHarness()
  await getState(harness, 's1')
  const initialReply = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(initialReply.status, 200)
  assert.equal(initialReply.json.ok, true)
  assert.equal(initialReply.json.totals.exchanges, 2)
  assert.equal(initialReply.json.records.length, 2)
  const root = initialReply.json.records.find(record => record.parentBranch2Id === null)
  const child = initialReply.json.records.find(record => record.parentBranch2Id !== null)
  assert.ok(root)
  assert.ok(child)
  assert.ok(initialReply.json.roots.includes(root.id))
  const rootReply = root.branch1s[0].branch2s[0]
  const childReply = child.branch1s[0].branch2s[0]
  assert.equal(rootReply.messageId, 'a1')
  assert.equal(childReply.messageId, 'a2')
  assert.equal(root.selectedBranch2Id, rootReply.id)
  assert.equal(child.selectedBranch2Id, childReply.id)
  assert.equal(rootReply.locateTurn, 1)
  assert.equal(childReply.locateTurn, 2)
  assert.equal(Number.isInteger(rootReply.locateSeq), true)
  assert.equal(Number.isInteger(childReply.locateSeq), true)
  assert.equal(child.parentBranch2Id, rootReply.id)
  assert.equal(rootReply.active, true)
  assert.equal(childReply.active, true)
  assert.equal(initialReply.json.records.every(record => record.active === true), true)

  const firstEdit = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'u1', text: 'edited first prompt',
  })
  assert.equal(firstEdit.status, 200)
  const assistantId = Object.entries(firstEdit.json.state.messages)
    .find(([, message]) => message.role === 'assistant')?.[0]
  assert.ok(assistantId)
  const secondEdit = await post(harness, 'edit', {
    sessionId: 's1', messageId: assistantId, text: 'different first answer',
  })
  assert.equal(secondEdit.status, 200)
  const branched = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(branched.status, 200)
  const branchedRoot = branched.json.records.find(record => record.parentBranch2Id === null)
  assert.equal(branchedRoot.branch1s.length, 2)
  assert.equal(branchedRoot.branch1s.some(branch1 => branch1.active), true)
  const originalFirstReply = branchedRoot.branch1s
    .flatMap(branch1 => branch1.branch2s)
    .find(branch2 => branch2.messageId === 'a1')
  assert.ok(originalFirstReply)
  assert.equal(originalFirstReply.locateTurn, 1)
  const editedBranch1 = branchedRoot.branch1s.find(branch1 => branch1.active)
  const editedReply = editedBranch1.branch2s.find(branch2 => branch2.active)
  assert.equal(editedReply.text, 'different first answer')
  assert.equal(branched.json.records.some(record => record.active === false), true)
  assert.equal(branched.json.records.length, 2)

  const backToNested = await post(harness, 'tree-select', {
    sessionId: 's1', branch2Id: childReply.id,
  })
  assert.equal(backToNested.status, 200)
  assert.equal(backToNested.json.ok, true)
  assert.equal(backToNested.json.changed, true)
  const restored = Object.values(backToNested.json.state.messages)
  assert.ok(restored.some(message => message.role === 'user' && message.text === 'first prompt'))
  assert.ok(restored.some(message => message.role === 'assistant' && message.text === 'first answer'))
  assert.ok(restored.some(message => message.role === 'user' && message.text === 'second prompt'))
  assert.ok(restored.some(message => message.role === 'assistant' && message.text === 'second answer'))
  assert.equal(backToNested.json.turn,
    restored.find(message => message.role === 'user' && message.text === 'second prompt').turn)
  const afterReturn = await post(harness, 'tree', { sessionId: 's1' })
  const activeReplies = afterReturn.json.records
    .flatMap(record => record.branch1s.flatMap(branch1 => branch1.branch2s))
    .filter(branch2 => branch2.active)
  assert.deepEqual(activeReplies.map(branch2 => branch2.id), [rootReply.id, childReply.id])

  const backToEdited = await post(harness, 'tree-select', {
    sessionId: 's1', branch2Id: editedReply.id,
  })
  assert.equal(backToEdited.status, 200)
  assert.equal(backToEdited.json.changed, true)
  const editedMessages = Object.values(backToEdited.json.state.messages)
  assert.ok(editedMessages.some(message => message.role === 'user' && message.text === 'edited first prompt'))
  assert.ok(editedMessages.some(message => message.role === 'assistant' && message.text === 'different first answer'))
  assert.equal(editedMessages.some(message => message.role === 'user' && message.text === 'second prompt'), false)

  const missing = await post(harness, 'tree-select', { sessionId: 's1', branch2Id: 'missing-reply' })
  assert.equal(missing.status, 404)
})

test('the tree can hide, restore, and delete reply versions through the shared semantics', async () => {
  const harness = createHarness()
  await getState(harness, 's1')
  const initial = (await post(harness, 'tree', { sessionId: 's1' })).json
  const original = initial.records.find(record => record.parentBranch2Id === null).branch1s[0].branch2s[0].id
  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a1', text: 'alternate answer for tree actions',
  })
  assert.equal(edited.status, 200)
  const afterEdit = (await post(harness, 'tree', { sessionId: 's1' })).json
  const alternate = afterEdit.records.find(record => record.parentBranch2Id === null)
    .branch1s[0].branch2s.find(branch2 => branch2.id !== original).id
  assert.ok(alternate)

  const hide = await post(harness, 'tree-visibility', { sessionId: 's1', branch2Id: original, hidden: true })
  assert.equal(hide.status, 200)
  assert.equal(hide.json.changed, true)
  const hiddenTree = (await post(harness, 'tree', { sessionId: 's1' })).json
  const hiddenVersions = hiddenTree.records.flatMap(record => record.branch1s.flatMap(branch1 => branch1.branch2s))
  assert.equal(hiddenVersions.find(branch2 => branch2.id === original).hidden, true)
  assert.equal(hiddenVersions.find(branch2 => branch2.id === alternate).hidden, false)

  const selected = await post(harness, 'tree-select', { sessionId: 's1', branch2Id: original })
  assert.equal(selected.status, 200)
  assert.equal(Object.values(selected.json.state.messages).find(message => message.role === 'assistant').hidden, true)
  const show = await post(harness, 'tree-visibility', { sessionId: 's1', branch2Id: original, hidden: false })
  assert.equal(show.status, 200)
  assert.equal(show.json.changed, true)
  assert.equal(Object.values(show.json.state.messages).find(message => message.role === 'assistant').hidden, false)

  const switchBack = await post(harness, 'tree-select', { sessionId: 's1', branch2Id: alternate })
  assert.equal(switchBack.status, 200)
  const removed = await post(harness, 'tree-delete', { sessionId: 's1', branch2Id: original, mode: 'only' })
  assert.equal(removed.status, 200, JSON.stringify(removed.json))
  assert.equal(removed.json.ok, true)
  assert.equal(removed.json.flushed, true)
  const afterDelete = (await post(harness, 'tree', { sessionId: 's1' })).json
  const remaining = afterDelete.records.flatMap(record => record.branch1s.flatMap(branch1 => branch1.branch2s))
  assert.equal(remaining.some(branch2 => branch2.id === original), false)
  assert.equal(remaining.some(branch2 => branch2.id === alternate), true)

  const subtreeHarness = createHarness()
  const subtreeTree = (await post(subtreeHarness, 'tree', { sessionId: 's1' })).json
  const subtreeRoot = subtreeTree.records.find(record => record.parentBranch2Id === null)
  const subtreeDelete = await post(subtreeHarness, 'tree-delete', {
    sessionId: 's1', branch2Id: subtreeRoot.branch1s[0].branch2s[0].id, mode: 'subtree',
  })
  assert.equal(subtreeDelete.status, 200)
  assert.equal(subtreeDelete.json.flushed, true)
  assert.equal(Object.values(subtreeDelete.json.state.messages)
    .some(message => message.role === 'user' && message.text === 'second prompt'), false)
})

test('tree actions allow switching, hiding, and deleting goal-related replies', async () => {
  const events = fixtureEvents()
  const prompt = events.find(item => item.type === 'user/message' && item.data.id === 'u2')
  prompt.data = {
    ...prompt.data,
    source: { kind: 'goal', goalId: 'goal-test', revision: 1, round: 1 },
    content: [{ type: 'text', text: '<goal_round>\nObjective: "finish the test"\nRound: 1/8' }],
  }
  const harness = createHarness({ events })
  await getState(harness, 's1')
  const tree = (await post(harness, 'tree', { sessionId: 's1' })).json
  const replies = tree.records.flatMap(record => record.branch1s.flatMap(branch1 => branch1.branch2s))
  const protectedReply = replies.find(branch2 => branch2.text === 'second answer')
  const ordinaryReply = replies.find(branch2 => branch2.text === 'first answer')
  assert.equal(protectedReply.goalLocked, true)
  assert.equal(ordinaryReply.goalLocked, false)
  const switched = await post(harness, 'tree-select', { sessionId: 's1', branch2Id: protectedReply.id })
  assert.equal(switched.status, 200, switched.body)
  assert.equal(switched.json.ok, true)
  const hidden = await post(harness, 'tree-visibility', {
    sessionId: 's1', branch2Id: protectedReply.id, hidden: true,
  })
  assert.equal(hidden.status, 200, hidden.body)
  assert.equal(hidden.json.ok, true)
  const shown = await post(harness, 'tree-visibility', {
    sessionId: 's1', branch2Id: protectedReply.id, hidden: false,
  })
  assert.equal(shown.status, 200, shown.body)
  assert.equal(shown.json.ok, true)
  const deleted = await post(harness, 'tree-delete', {
    sessionId: 's1', branch2Id: protectedReply.id, mode: 'only',
  })
  assert.equal(deleted.status, 200, deleted.body)
  assert.equal(deleted.json.ok, true)
  assert.equal(Object.values(deleted.json.state.messages)
    .some(message => message.text === 'second answer'), false)
  assert.equal(harness.sourceSession.events.some(item => (
    item.type === 'user/message' && item.data.source?.kind === 'goal'
  )), true)
})

test('tree keeps goal provenance for a version whose goal turn is no longer visible', async () => {
  const events = fixtureEvents()
  const prompt = events.find(item => item.type === 'user/message' && item.data.id === 'u2')
  prompt.data = {
    ...prompt.data,
    source: { kind: 'goal', goalId: 'goal-test', revision: 1, round: 1 },
  }
  const harness = createHarness({ events })
  await getState(harness, 's1')
  const index = indexEvents(harness.sourceSession.events)
  const hidden = new Set(harness.sourceSession.surface.nodes
    .filter(seq => index.turnOf.get(seq) === 2))
  harness.sourceSession.surface.nodes = harness.sourceSession.surface.nodes
    .filter(seq => !hidden.has(seq))
  const tree = (await post(harness, 'tree', { sessionId: 's1' })).json
  const replies = tree.records.flatMap(record => record.branch1s.flatMap(branch1 => branch1.branch2s))
  assert.equal(replies.find(branch2 => branch2.text === 'second answer')?.goalLocked, true)
  assert.equal(replies.find(branch2 => branch2.text === 'first answer')?.goalLocked, false)
})

test('unchanged text still creates new user and assistant versions', async () => {
  const assistantHarness = createHarness()
  const sameAssistant = await post(assistantHarness, 'edit', {
    sessionId: 's1',
    messageId: 'a1',
    text: 'first answer',
  })
  assert.equal(sameAssistant.status, 200)
  assert.equal(sameAssistant.json.unchanged, undefined)
  assert.equal(sameAssistant.json.kind, 'branch2')
  const assistantRecord = assistantHarness.records.get('s1:3')
  assert.ok(assistantRecord)
  assert.deepEqual(assistantRecord.branch1s[0].branch2s.map(entry => entry.text), ['first answer', 'first answer'])
  assert.deepEqual(assistantRecord.branch1s[0].branch2s.map(entry => entry.kind), ['original', 'edit'])

  const userHarness = createHarness()
  const sameUser = await post(userHarness, 'edit', {
    sessionId: 's1',
    messageId: 'u1',
    text: 'first prompt',
    regenerate: true,
  })
  assert.equal(sameUser.status, 200)
  assert.equal(sameUser.json.unchanged, undefined)
  assert.equal(sameUser.json.kind, 'branch1')
  assert.equal(sameUser.json.autoRegenerate.started, true)
  assert.equal(sameUser.json.autoRegenerate.native, undefined)
  const finished = await waitForGeneration(userHarness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.generation.mode, 'direct')
  assert.equal(finished.json.messages.u1.text, 'first prompt')
  assert.equal(finished.json.messages.a1.text, 'regenerated answer')
  assert.deepEqual(finished.json.messages.a1.branch2, { index: 1, total: 1 })
  assert.equal(finished.json.messages.u2, undefined)
  assert.equal(userHarness.llmCalls.length, 1)
  const userRecord = userHarness.records.get('s1:3')
  assert.ok(userRecord)
  assert.equal(userRecord.branch1s.length, 2)
  assert.deepEqual(userRecord.branch1s.map(entry => entry.text), ['first prompt', 'first prompt'])
  assert.deepEqual(userRecord.branch1s[0].branch2s.map(entry => entry.text), ['first answer'])
  assert.deepEqual(userRecord.branch1s[1].branch2s.map(entry => entry.text), ['regenerated answer'])
})

test('regenerate uses the active prefix and adds a branch2 without a new session', async () => {
  const harness = createHarness()
  const result = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(result.status, 200)
  assert.equal(result.json.ok, true)
  assert.equal(result.json.targetMessageId, 'a2')
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages.a2.text, 'regenerated answer')
  assert.deepEqual(finished.json.messages.a2.branch2, { index: 2, total: 2 })
  assert.deepEqual(finished.json.messages.u2.branch1, { index: 1, total: 1 })
  assert.equal(harness.sessions.size, 1)
  assert.equal(harness.agents.size, 1)
  assert.equal(harness.llmCalls.length, 1)

  const call = harness.llmCalls[0]
  assert.equal(call.provider, 'p')
  assert.equal(call.model, 'm')
  assert.equal(call.reasoningEffort, 'high')
  assert.equal(call.tools, undefined)
  assert.deepEqual(call.messages.map(message => String(message.id)), ['s', 'u1', 'a1', 'u2'])
  const record = harness.sourceSession.events.find(item => item.seq === 13)
  assert.equal(record.type, VARIANT_RECORD_TYPE)
  assert.equal(harness.sourceSession.events.filter(item => item.type === 'turn/start').length, 3)
  const activeAssistant = harness.sourceSession.deriveMessages().filter(message => message.role === 'assistant').at(-1)
  assert.equal(activeAssistant.content[0].text, 'regenerated answer')
})

test('continue sends the selected assistant content as a prefix and saves a new branch2', async () => {
  const harness = createHarness({
    llm: () => (async function* chunks() {
      yield { type: 'text-delta', index: 0, text: ' continued' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200, JSON.stringify(started.json))
  assert.equal(started.json.ok, true)
  assert.equal(started.json.pending, true)
  assert.equal(started.json.state.generation.finalizing, undefined)
  assert.equal(started.json.state.messages.a2.branch2.total, 2)
  assert.equal(started.json.state.messages.a2.nativeText, 'second answer')
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages.a2.text, 'second answer continued')
  assert.equal(finished.json.messages.a2.nativeText, 'second answer')
  assert.equal(finished.json.messages.a2.canEdit, true)
  assert.equal(finished.json.messages.a2.canRegenerate, true)
  assert.deepEqual(finished.json.messages.a2.branch2, { index: 2, total: 2 })
  const record = harness.records.get('s1:9')
  assert.equal(record.branch1s[0].branch2s.length, 2)
  assert.equal(record.branch1s[0].branch2s[0].kind, 'original')
  assert.equal(record.branch1s[0].branch2s[0].text, 'second answer')
  assert.equal(record.branch1s[0].branch2s[1].kind, 'continue')
  assert.deepEqual(record.branch1s[0].branch2s[1].content, [
    { type: 'text', text: 'second answer continued' },
  ])
  const call = harness.llmCalls[0]
  assert.deepEqual(call.messages.map(message => String(message.id)), ['s', 'u1', 'a1', 'u2', 'a2'])
  assert.equal(call.messages.at(-1).role, 'assistant')
  assert.deepEqual(call.messages.at(-1).content, [{ type: 'text', text: 'second answer' }])
  assert.equal(call.messages.filter(message => message.role === 'user').length, 2)
})

test('continuing a reply keeps the replaced version usage on the continuation branch', async () => {
  const harness = createHarness({
    llm: () => (async function* chunks() {
      yield { type: 'text-delta', index: 0, text: ' continued' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  await getState(harness, 's1')
  const record = harness.records.get('s1:9')
  const withUsage = structuredClone(record)
  const usage = {
    uncachedInputTokens: 80,
    outputTokens: 15,
    cacheReadTokens: 20,
    cacheWriteTokens: 0,
    totalTokens: 115,
  }
  activeBranch2Of(activeBranch1Of(withUsage)).usage = structuredClone(usage)
  harness.records.set(record.id, withUsage)

  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200, JSON.stringify(started.json))
  assert.equal(started.json.pending, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  const branches = harness.records.get('s1:9').branch1s[0].branch2s
  assert.equal(branches.length, 2)
  assert.equal(branches[0].kind, 'original')
  assert.equal(branches[1].kind, 'continue')
  assert.deepEqual(branches[0].usage, usage)
  assert.deepEqual(branches[1].usage, usage)
  assert.deepEqual(finished.json.messages.a2.usage, usage)
  const tree = (await post(harness, 'tree', { sessionId: 's1' })).json
  const treeRecord = tree.records.find(record => record.turn === 2)
  assert.equal(treeRecord.branch1s[0].branch2s.find(branch => branch.kind === 'continue').tokens, usage.totalTokens)
})

test('continueOverwrite keeps the normal continuation path, removes the old branch, and inherits its version number', async () => {
  const harness = createHarness({
    config: { continueOverwrite: true },
    llm: () => (async function* chunks() {
      yield { type: 'text-delta', index: 0, text: ' continued' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  const before = await getState(harness, 's1')
  assert.deepEqual(before.json.messages.a2.branch2, { index: 1, total: 1 })
  const originalBranch2 = structuredClone(harness.records.get('s1:9').branch1s[0].branch2s[0])
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200, JSON.stringify(started.json))
  assert.equal(started.json.pending, true)
  assert.deepEqual(started.json.state.messages.a2.branch2, { index: 1, total: 1 })
  const pendingRecord = harness.records.get('s1:9')
  assert.equal(pendingRecord.branch1s[0].branch2s.length, 1)
  assert.equal(pendingRecord.branch1s[0].branch2s[0].kind, 'continue')
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages.a2.text, 'second answer continued')
  assert.equal(finished.json.messages.a2.nativeText, 'second answer')
  assert.deepEqual(finished.json.messages.a2.branch2, { index: 1, total: 1 })
  const record = harness.records.get('s1:9')
  assert.equal(record.branch1s.length, 1)
  assert.equal(record.branch1s[0].branch2s.length, 1)
  assert.equal(record.branch1s[0].branch2s[0].id, originalBranch2.id)
  assert.equal(record.branch1s[0].activeBranch2Id, originalBranch2.id)
  assert.equal(record.branch1s[0].branch2s[0].kind, 'continue')
  assert.deepEqual(record.branch1s[0].branch2s[0].content, [
    { type: 'text', text: 'second answer continued' },
  ])
})

test('continueOverwrite keeps descendants attached to the replacement branch', async () => {
  const harness = createHarness({
    config: { continueOverwrite: true },
    llm: () => (async function* chunks() {
      yield { type: 'text-delta', index: 0, text: ' continued' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  const before = await getState(harness, 's1')
  assert.equal(before.json.messages.a1.branch2.total, 1)
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a1' })
  assert.equal(started.status, 200, JSON.stringify(started.json))
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  assert.deepEqual(harness.warnings.filter(line => line.includes('could not refresh branch anchors')), [])
  const record = harness.records.get('s1:3')
  assert.equal(record.branch1s[0].branch2s.length, 1)
  assert.equal(record.branch1s[0].branch2s[0].kind, 'continue')
  assert.equal(harness.records.get('s1:9').parentBranch2Id, record.branch1s[0].branch2s[0].id)
})

test('ordinary continuation leaves its descendants on the old-content copy when overwrite is off', async () => {
  const harness = createHarness({
    llm: () => (async function* chunks() {
      yield { type: 'text-delta', index: 0, text: ' continued' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  const before = await getState(harness, 's1')
  const originalActiveId = harness.records.get('s1:3').branch1s[0].activeBranch2Id
  assert.equal(before.json.messages.a1.branch2.total, 1)
  assert.equal(harness.records.get('s1:9').parentBranch2Id, originalActiveId)

  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a1' })
  assert.equal(started.status, 200, JSON.stringify(started.json))
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  assert.deepEqual(harness.warnings.filter(line => line.includes('could not refresh branch anchors')), [])
  const record = harness.records.get('s1:3')
  assert.equal(record.branch1s[0].branch2s.length, 2)
  assert.equal(record.branch1s[0].activeBranch2Id, originalActiveId)
  const oldContentCopy = record.branch1s[0].branch2s.find(branch2 => branch2.id !== originalActiveId)
  assert.ok(oldContentCopy)
  assert.equal(harness.records.get('s1:9').parentBranch2Id, oldContentCopy.id)
  assert.equal(Object.values(finished.json.messages)
    .some(message => message.role === 'assistant' && message.text === 'first answer continued'), true)
  assert.equal(Object.values(finished.json.messages)
    .some(message => message.role === 'assistant' && message.text === 'second answer'), false)
})

test('a failed no-text ordinary continuation also hides its old-branch descendants', async () => {
  const harness = createHarness({
    llm: () => (async function* chunks() {
      throw new Error('stream broke before any text')
    })(),
  })
  await getState(harness, 's1')
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a1' })
  assert.equal(started.status, 200, JSON.stringify(started.json))
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error.code, 'continuation-failed')
  assert.deepEqual(harness.warnings.filter(line => line.includes('could not refresh branch anchors')), [])
  const record = harness.records.get('s1:3')
  const oldContentCopy = record.branch1s[0].branch2s.find(branch2 => branch2.id !== record.branch1s[0].activeBranch2Id)
  assert.ok(oldContentCopy)
  assert.equal(harness.records.get('s1:9').parentBranch2Id, oldContentCopy.id)
  assert.equal(Object.values(finished.json.messages)
    .some(message => message.role === 'assistant' && message.text === 'second answer'), false)
})

test('repair-sessions repairs an existing continuation whose children point to the old-content copy', async () => {
  const harness = createHarness()
  await getState(harness, 's1')
  const record = structuredClone(harness.records.get('s1:3'))
  const branch1 = record.branch1s[0]
  const activeId = branch1.activeBranch2Id
  const activeIndex = branch1.branch2s.findIndex(branch2 => branch2.id === activeId)
  const previousCopy = structuredClone(branch1.branch2s[activeIndex])
  previousCopy.id = 'older-content-copy'
  previousCopy.messageId = previousCopy.id
  branch1.branch2s.splice(activeIndex, 0, previousCopy)
  branch1.branch2s[activeIndex + 1].kind = 'continue'
  record.updatedAt = Date.now()
  harness.records.set(record.id, record)

  const brokenChild = structuredClone(harness.records.get('s1:9'))
  brokenChild.parentBranch2Id = previousCopy.id
  harness.records.set('s1:9', brokenChild)

  const beforeRepair = await getState(harness, 's1')
  assert.equal(beforeRepair.status, 200)
  assert.equal(harness.records.get('s1:9').parentBranch2Id, previousCopy.id)
  assert.equal(harness.warnings.some(line => line.includes('could not refresh branch anchors')), true)
  harness.warnings.length = 0
  const repairedAction = await post(harness, 'repair-sessions', {})
  assert.equal(repairedAction.status, 200, JSON.stringify(repairedAction.json))
  assert.equal(repairedAction.json.repaired, 1)
  const repaired = await getState(harness, 's1')
  assert.equal(repaired.status, 200)
  assert.deepEqual(harness.warnings.filter(line => line.includes('could not refresh branch anchors')), [])
  assert.equal(harness.records.get('s1:9').parentBranch2Id, activeId)
  assert.equal(Object.values(repaired.json.messages)
    .some(message => message.role === 'assistant' && message.text === 'second answer'), true)
})

test('DeepSeek continuation uses the Chat Completions beta prefix endpoint', async () => {
  const originalFetch = globalThis.fetch
  const requests = []
  const authRequests = []
  const deepseekAuth = {
    async authorize(request) {
      authRequests.push(request)
      return {
        kind: 'account',
        endpoint: 'https://api.deepseek.com/beta/chat/completions',
        headers: { authorization: 'Bearer test-token' },
      }
    },
  }
  const sse = [
    'data: {"id":"c1","object":"chat.completion.chunk","choices":[{"index":0,"delta":{"role":"assistant","reasoning_content":" 继续思考"},"finish_reason":null}]}\r\n\r\n',
    'data: {"choices":[{"index":0,"delta":{"content":"，又说下去"},"finish_reason":null}]}\r\n\r\n',
    'data: {"choices":[{"index":0,"delta":{"content":""},"finish_reason":"stop"}],"usage":{"prompt_tokens":10,"completion_tokens":4,"total_tokens":14}}\r\n\r\n',
    'data: [DONE]\r\n\r\n',
  ].join('')
  const emptySse = [
    'data: {"choices":[{"index":0,"delta":{"role":"assistant","content":""},"finish_reason":null}]}\r\n\r\n',
    'data: {"choices":[{"index":0,"delta":{"content":""},"finish_reason":"stop"}],"usage":{"prompt_tokens":10,"completion_tokens":1,"total_tokens":11}}\r\n\r\n',
    'data: [DONE]\r\n\r\n',
  ].join('')
  globalThis.fetch = async (url, init) => {
    requests.push({ url, init, body: JSON.parse(init.body) })
    return new Response(requests.length === 2 ? emptySse : sse, {
      status: 200, headers: { 'content-type': 'text/event-stream' },
    })
  }
  try {
    const harness = createHarness({ deepseekAuth })
    const carrierEvent = harness.sourceSession.append('user/message', {
      id: 'shadow-carrier-for-test',
      role: 'user',
      content: [{ type: 'text', text: '\u200b' }],
      source: { kind: 'plugin:dsh-chatlike/shadow', op: 'switch-path' },
    }, { surfaceOp: 'append' })
    const surfaceNodes = harness.sourceSession.surface.nodes
    surfaceNodes.splice(surfaceNodes.indexOf(carrierEvent.seq), 1)
    surfaceNodes.splice(surfaceNodes.indexOf(10), 0, carrierEvent.seq)
    const hiddenPlaceholderEvent = harness.sourceSession.append('user/message', {
      id: 'hidden-placeholder-for-test',
      role: 'user',
      content: [{ type: 'text', text: '\u200b' }],
      source: { kind: 'user' },
      chatlikeHiddenPlaceholder: true,
    }, { surfaceOp: 'append' })
    surfaceNodes.splice(surfaceNodes.indexOf(hiddenPlaceholderEvent.seq), 1)
    surfaceNodes.splice(surfaceNodes.indexOf(10), 0, hiddenPlaceholderEvent.seq)
    const runtimeContextEvent = harness.sourceSession.append('user/message', {
      id: 'runtime-context-for-test',
      role: 'user',
      content: [{ type: 'text', text: '<system-reminder>runtime context' }],
      source: { kind: 'runtime-context' },
    }, { surfaceOp: 'append' })
    surfaceNodes.splice(surfaceNodes.indexOf(runtimeContextEvent.seq), 1)
    surfaceNodes.splice(surfaceNodes.indexOf(10), 0, runtimeContextEvent.seq)
    harness.sourceSelection.provider = 'deepseek-account'
    harness.sourceSelection.model = 'deepseek-flash'
    harness.sourceSelection.reasoningEffort = 'high'
    const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a2' })
    assert.equal(started.status, 200)
    assert.equal(started.json.pending, true)
    const finished = await waitForGeneration(harness, 's1')
    assert.equal(finished.json.generation.pending, false)
    assert.equal(finished.json.generation.error, undefined)
    assert.equal(finished.json.messages.a2.text, 'second answer，又说下去')
    assert.deepEqual(finished.json.messages.a2.content, [
      { type: 'reasoning', text: ' 继续思考' },
      { type: 'text', text: 'second answer，又说下去' },
    ])
    assert.equal(requests.length, 1)
    assert.equal(requests[0].url, 'https://api.deepseek.com/beta/chat/completions')
    assert.equal(requests[0].init.method, 'POST')
    assert.equal(requests[0].init.headers.authorization, 'Bearer test-token')
    assert.equal(requests[0].init.headers['content-type'], 'application/json')
    assert.equal(requests[0].body.model, 'deepseek-flash')
    assert.equal(requests[0].body.stream, true)
    assert.deepEqual(requests[0].body.thinking, { type: 'enabled' })
    assert.equal(requests[0].body.reasoning_effort, 'high')
    assert.deepEqual(requests[0].body.messages.map(message => message.role),
      ['user', 'assistant', 'user', 'assistant'])
    assert.equal(requests[0].body.messages.some(message => message.content.includes('\u200b')), false)
    assert.equal(requests[0].body.messages[2].content, 'second prompt\n\n<system-reminder>runtime context')
    assert.equal(requests[0].body.messages[1].reasoning_content, 'think')
    assert.equal(requests[0].body.messages[1].prefix, undefined)
    const prefixMessage = requests[0].body.messages.at(-1)
    assert.equal(prefixMessage.content, 'second answer')
    assert.equal(prefixMessage.prefix, true)
    assert.equal(authRequests[0].destination.path, '/beta/chat/completions')
    assert.equal(authRequests[0].route, 'deepseek-account')
    assert.equal(authRequests[0].billing, 'auto')
    assert.equal(harness.llmCalls.length, 0)
    const nextId = Object.entries(finished.json.messages)
      .find(([, message]) => message.role === 'assistant' && message.text.startsWith('second answer'))[0]
    const startedAgain = await post(harness, 'continue', { sessionId: 's1', messageId: nextId })
    assert.equal(startedAgain.status, 200, JSON.stringify(startedAgain.json))
    const finishedAgain = await waitForGeneration(harness, 's1')
    assert.equal(finishedAgain.json.generation.pending, false)
    assert.equal(finishedAgain.json.generation.error, undefined)
    assert.equal(finishedAgain.json.messages[nextId].text, 'second answer，又说下去，又说下去')
    assert.equal(requests.length, 3)
    assert.equal(requests[1].body.messages.at(-1).prefix, true)
    assert.equal(requests[1].body.messages.at(-1).content, 'second answer，又说下去')
    assert.equal(requests[2].body.messages.at(-1).prefix, true)
    assert.equal(requests[2].body.messages.at(-1).content, 'second answer，又说下去\n\n')
    assert.equal(authRequests.length, 2)
    assert.equal(harness.llmCalls.length, 0)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('a running DeepSeek prefix continuation exposes live text and reasoning progress', async () => {
  const originalFetch = globalThis.fetch
  const encoder = new TextEncoder()
  let bodyController
  const deepseekAuth = {
    async authorize() {
      return {
        kind: 'account',
        endpoint: 'https://api.deepseek.com/beta/chat/completions',
        headers: { authorization: 'Bearer test-token' },
      }
    },
  }
  globalThis.fetch = async () => new Response(new ReadableStream({
    start(controller) { bodyController = controller },
  }), { status: 200, headers: { 'content-type': 'text/event-stream' } })
  try {
    const harness = createHarness({ deepseekAuth })
    harness.sourceSelection.provider = 'deepseek-account'
    harness.sourceSelection.model = 'deepseek-flash'
    harness.sourceSelection.reasoningEffort = 'high'
    const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a2' })
    assert.equal(started.status, 200, JSON.stringify(started.json))
    assert.equal(started.json.state.generation.pending, true)
    assert.deepEqual(started.json.state.generation.stream, { text: '', reasoning: false })
    for (let attempt = 0; attempt < 200 && bodyController === undefined; attempt += 1) {
      await new Promise(resolve => setTimeout(resolve, 5))
    }
    assert.ok(bodyController)
    bodyController.enqueue(encoder.encode(
      'data: {"choices":[{"index":0,"delta":{"reasoning_content":"想想"},"finish_reason":null}]}\n\n',
    ))
    bodyController.enqueue(encoder.encode(
      'data: {"choices":[{"index":0,"delta":{"content":"甲"},"finish_reason":null}]}\n\n',
    ))
    let progress
    for (let attempt = 0; attempt < 200; attempt += 1) {
      progress = await getContinuationProgress(harness, 's1')
      if (progress.json?.stream?.text === '甲') break
      await new Promise(resolve => setTimeout(resolve, 5))
    }
    assert.equal(progress.status, 200)
    assert.equal(progress.json.pending, true)
    assert.equal(progress.json.finalizing, false)
    assert.deepEqual(progress.json.stream, { text: '甲', reasoning: true })
    const liveState = await getState(harness, 's1')
    assert.equal(liveState.json.generation.pending, true)
    assert.deepEqual(liveState.json.generation.stream, { text: '甲', reasoning: true })
    assert.equal(liveState.json.messages.a2.text, 'second answer')
    bodyController.enqueue(encoder.encode(
      'data: {"choices":[{"index":0,"delta":{"content":"乙"},"finish_reason":null}]}\n\n',
    ))
    bodyController.enqueue(encoder.encode(
      'data: {"choices":[{"index":0,"delta":{"content":""},"finish_reason":"stop"}]}\n\n',
    ))
    bodyController.enqueue(encoder.encode('data: [DONE]\n\n'))
    bodyController.close()
    const finished = await waitForGeneration(harness, 's1')
    assert.equal(finished.json.generation.pending, false)
    assert.equal(finished.json.generation.error, undefined)
    assert.equal(finished.json.messages.a2.text, 'second answer甲乙')
    const after = await getContinuationProgress(harness, 's1')
    assert.equal(after.json.pending, false)
    assert.deepEqual(after.json.stream, { text: '甲乙', reasoning: true })
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('continuation progress is pushed as soon as each model delta arrives', async () => {
  let releaseFirst
  let releaseSecond
  const first = new Promise((resolve) => { releaseFirst = resolve })
  const second = new Promise((resolve) => { releaseSecond = resolve })
  const harness = createHarness({
    llm: () => (async function* gated() {
      await first
      yield { type: 'text-delta', index: 0, text: '续' }
      await second
      yield { type: 'text-delta', index: 0, text: '乙' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  try {
    const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a2' })
    assert.equal(started.status, 200, JSON.stringify(started.json))
    assert.equal(started.json.pending, true)
    const handler = harness.routes.get('/dsh-chatlike/continue-progress-stream')
    assert.equal(typeof handler, 'function')
    const chunks = []
    let ended = false
    const response = {
      statusCode: 0,
      headers: {},
      writeHead(status, headers) {
        this.statusCode = status
        this.headers = headers
      },
      flushHeaders() {},
      write(chunk) { chunks.push(String(chunk)) },
      end() { ended = true },
      on() { return this },
      get writableEnded() { return ended },
    }
    const request = {
      method: 'GET',
      url: '/dsh-chatlike/continue-progress-stream?sessionId=s1',
      headers: { host: '127.0.0.1:8883' },
      socket: { remoteAddress: '127.0.0.1' },
      on() { return this },
    }
    await handler(request, response)
    const events = () => chunks.join('').split('\n\n')
      .filter(part => part.startsWith('data: '))
      .map(part => JSON.parse(part.slice(6)))
    assert.equal(response.statusCode, 200)
    assert.equal(response.headers['content-type'], 'text/event-stream; charset=utf-8')
    assert.equal(events().at(-1).pending, true)
    assert.equal(events().at(-1).stream.text, '')
    releaseFirst()
    for (let attempt = 0; attempt < 200 && events().at(-1).stream.text !== '续'; attempt += 1) {
      await new Promise(resolve => setTimeout(resolve, 2))
    }
    assert.equal(events().at(-1).stream.text, '续')
    assert.equal(ended, false)
    releaseSecond()
    for (let attempt = 0; attempt < 200 && ended !== true; attempt += 1) {
      await new Promise(resolve => setTimeout(resolve, 2))
    }
    assert.equal(ended, true)
    assert.equal(events().at(-1).pending, false)
    assert.equal(events().some(event => event.stream?.text === '续'), true)
    assert.equal(events().some(event => event.stream?.text === '续乙'), true)
    const finished = await waitForGeneration(harness, 's1')
    assert.equal(finished.json.generation.error, undefined)
    assert.equal(finished.json.messages.a2.text, 'second answer续乙')
  } finally {
    releaseFirst()
    releaseSecond()
  }
})

test('aborting a continuation keeps its partial reply as a new unfinished branch', async () => {
  let markYielded
  const yielded = new Promise((resolve) => { markYielded = resolve })
  const harness = createHarness({
    llm: request => (async function* chunks() {
      yield { type: 'text-delta', index: 0, text: ' partial' }
      markYielded()
      await new Promise((resolve) => {
        if (request.signal?.aborted === true) resolve()
        else request.signal?.addEventListener('abort', resolve, { once: true })
      })
      throw Object.assign(new Error('aborted'), { name: 'AbortError' })
    })(),
  })
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200)
  assert.equal(started.json.state.generation.continuation, true)
  await yielded
  const stopped = await post(harness, 'continue-abort', { sessionId: 's1' })
  assert.equal(stopped.status, 200)
  assert.equal(stopped.json.ok, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error.code, 'continuation-aborted')
  assert.equal(finished.json.messages.a2.text, 'second answer partial')
  assert.equal(finished.json.messages.a2.unfinished, true)
  assert.deepEqual(finished.json.messages.a2.branch2, { index: 2, total: 2 })
  const record = harness.records.get('s1:9')
  assert.equal(record.branch1s[0].branch2s[0].kind, 'original')
  assert.equal(record.branch1s[0].branch2s[0].text, 'second answer')
  assert.equal(record.branch1s[0].branch2s[1].kind, 'unfinished')
  assert.equal(record.branch1s[0].branch2s[1].text, 'second answer partial')
})

test('continueOverwrite removes the old branch after an aborted continuation still saves a partial reply', async () => {
  let markYielded
  const yielded = new Promise((resolve) => { markYielded = resolve })
  const harness = createHarness({
    config: { continueOverwrite: true },
    llm: request => (async function* chunks() {
      yield { type: 'text-delta', index: 0, text: ' partial' }
      markYielded()
      await new Promise((resolve) => {
        if (request.signal?.aborted === true) resolve()
        else request.signal?.addEventListener('abort', resolve, { once: true })
      })
      throw Object.assign(new Error('aborted'), { name: 'AbortError' })
    })(),
  })
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200)
  await yielded
  await post(harness, 'continue-abort', { sessionId: 's1' })
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error.code, 'continuation-aborted')
  assert.equal(finished.json.messages.a2.text, 'second answer partial')
  assert.equal(finished.json.messages.a2.unfinished, true)
  assert.deepEqual(finished.json.messages.a2.branch2, { index: 1, total: 1 })
  const record = harness.records.get('s1:9')
  assert.equal(record.branch1s[0].branch2s.length, 1)
  assert.equal(record.branch1s[0].branch2s[0].kind, 'unfinished')
  assert.equal(record.branch1s[0].branch2s[0].text, 'second answer partial')
})

test('aborting before any new continuation text still creates an unfinished version', async () => {
  let markWaiting
  const waiting = new Promise((resolve) => { markWaiting = resolve })
  const harness = createHarness({
    llm: request => (async function* chunks() {
      markWaiting()
      await new Promise((resolve) => {
        if (request.signal?.aborted === true) resolve()
        else request.signal?.addEventListener('abort', resolve, { once: true })
      })
      throw Object.assign(new Error('aborted'), { name: 'AbortError' })
    })(),
  })
  await post(harness, 'continue', { sessionId: 's1', messageId: 'a2' })
  await waiting
  await post(harness, 'continue-abort', { sessionId: 's1' })
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error.code, 'continuation-aborted')
  assert.equal(finished.json.messages.a2.unfinished, true)
  assert.equal(finished.json.messages.a2.text, 'second answer')
  const record = harness.records.get('s1:9')
  assert.equal(record.branch1s[0].branch2s.length, 2)
  assert.equal(record.branch1s[0].branch2s[0].kind, 'original')
  assert.equal(record.branch1s[0].branch2s[1].kind, 'unfinished')
  assert.equal(record.branch1s[0].branch2s[1].text, 'second answer')
})

test('a continuation that emits reasoning remains editable and regenerable', async () => {
  const harness = createHarness({
    llm: () => (async function* chunks() {
      yield { type: 'reasoning-delta', index: 0, text: 'more thinking' }
      yield { type: 'text-delta', index: 1, text: ' continued' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages.a2.text, 'second answer continued')
  assert.equal(finished.json.messages.a2.canEdit, true)
  assert.equal(finished.json.messages.a2.canRegenerate, true)
  assert.deepEqual(finished.json.messages.a2.content, [
    { type: 'reasoning', text: 'more thinking' },
    { type: 'text', text: 'second answer continued' },
  ])
})

test('continue accepts a reasoning-only interrupted reply as its prefix', async () => {
  const harness = createHarness({
    events: fixtureEventsWithStoppedReply(),
    llm: () => (async function* chunks() {
      yield { type: 'reasoning-delta', index: 0, text: ' more thinking' }
      yield { type: 'text-delta', index: 1, text: 'new answer' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  const before = await getState(harness, 's1')
  assert.equal(before.json.messages.u3.unfinished, true)
  assert.equal(before.json.messages.u3.canContinue, true)
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'u3' })
  assert.equal(started.status, 200)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  const call = harness.llmCalls[0]
  assert.equal(call.messages.at(-1).role, 'assistant')
  assert.deepEqual(call.messages.at(-1).content, [{ type: 'reasoning', text: 'partial reasoning' }])
  const record = harness.records.get('s1:15')
  assert.equal(record.branch1s[0].branch2s.length, 2)
  assert.equal(record.branch1s[0].branch2s[0].kind, 'unfinished')
  assert.equal(record.branch1s[0].branch2s[1].kind, 'continue')
  assert.deepEqual(record.branch1s[0].branch2s[1].content, [
    { type: 'reasoning', text: 'partial reasoning more thinking' },
    { type: 'text', text: 'new answer' },
  ])
  assert.equal(record.branch1s[0].branch2s[1].text, 'new answer')
  assert.ok(Object.values(finished.json.messages).some(message => message.role === 'assistant' && message.text === 'new answer'))
})

test('continueOverwrite overwrites an unfinished reply through the normal completion path', async () => {
  const harness = createHarness({
    events: fixtureEventsWithStoppedReply(),
    config: { continueOverwrite: true },
    llm: () => (async function* chunks() {
      yield { type: 'reasoning-delta', index: 0, text: ' more thinking' }
      yield { type: 'text-delta', index: 1, text: 'new answer' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  const before = await getState(harness, 's1')
  assert.equal(before.json.messages.u3.unfinished, true)
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'u3' })
  assert.equal(started.status, 200, JSON.stringify(started.json))
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  assert.deepEqual(harness.warnings.filter(line => line.includes('could not refresh branch anchors')), [])
  const record = harness.records.get('s1:15')
  assert.equal(record.branch1s[0].branch2s.length, 1)
  const branch2 = record.branch1s[0].branch2s[0]
  assert.equal(branch2.kind, 'continue')
  assert.deepEqual(branch2.content, [
    { type: 'reasoning', text: 'partial reasoning more thinking' },
    { type: 'text', text: 'new answer' },
  ])
  assert.ok(Object.values(finished.json.messages).some(message => message.role === 'assistant' && message.text === 'new answer'))
})

test('continueOverwrite moves an unfinished reply’s children onto the completed continuation', async () => {
  const harness = createHarness({
    events: fixtureEventsWithStoppedReplyAndTail(),
    config: { continueOverwrite: true },
    llm: () => (async function* chunks() {
      yield { type: 'reasoning-delta', index: 0, text: ' more thinking' }
      yield { type: 'text-delta', index: 1, text: 'new answer' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  const before = await getState(harness, 's1')
  assert.equal(before.json.messages.u3.unfinished, true)
  const oldBranch2 = structuredClone(harness.records.get('s1:15').branch1s[0].branch2s[0])
  assert.equal(harness.records.get('s1:21').parentBranch2Id, oldBranch2.id)
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'u3' })
  assert.equal(started.status, 200, JSON.stringify(started.json))
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  const record = harness.records.get('s1:15')
  assert.equal(record.branch1s[0].branch2s.length, 1)
  const branch2 = record.branch1s[0].branch2s[0]
  assert.notEqual(branch2.id, oldBranch2.id)
  assert.equal(branch2.kind, 'continue')
  const childRecord = [...harness.records.values()]
    .find(entry => entry.branch1s.some(branch1 => branch1.text === 'fourth prompt'))
  assert.ok(childRecord)
  assert.equal(childRecord.parentBranch2Id, branch2.id)
  const derived = harness.sourceSession.deriveMessages()
  assert.ok(derived.some(message => message.role === 'assistant'
    && message.content.some(block => block.type === 'text' && block.text === 'new answer')))
  assert.ok(derived.some(message => message.role === 'assistant'
    && message.content.some(block => block.type === 'text' && block.text === 'fourth answer')))
})

test('continue sends all content blocks, drops only unresolved tool calls, and carries completed tool results', async () => {
  const events = [
    ...fixtureEvents(),
    event(13, 'turn/start', { turn: 3 }),
    event(14, 'step/start', { turn: 3, step: 1 }),
    event(15, 'user/message', {
      id: 'u3', role: 'user', content: [{ type: 'text', text: 'mixed prompt' }], source: { kind: 'user' },
    }, { surfaceOp: 'append' }),
    event(16, 'assistant/message', {
      turn: 3, step: 1,
      message: {
        id: 'a3',
        role: 'assistant',
        content: [
          { type: 'reasoning', text: 'mixed reasoning' },
          { type: 'text', text: 'mixed answer' },
          { type: 'tool-call', id: 'call-complete', name: 'read', arguments: '{"path":"a"}' },
          { type: 'tool-call', id: 'call-partial', name: 'write', arguments: '{"path":' },
        ],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
    }, { surfaceOp: 'append' }),
    event(17, 'tool/result', {
      turn: 3, step: 1,
      message: {
        id: 'result-1', role: 'tool', content: [{ type: 'text', text: 'tool result text' }],
        source: { kind: 'tool', callId: 'call-complete', name: 'read' }, toolCallId: 'call-complete',
      },
    }, { surfaceOp: 'append' }),
    event(18, 'step/end', { turn: 3, step: 1 }),
    event(19, 'turn/end', { turn: 3, reason: { kind: 'completed' } }),
  ]
  const harness = createHarness({
    events,
    llm: () => (async function* chunks() {
      yield { type: 'text-delta', index: 0, text: ' continued after tool' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  const before = await getState(harness, 's1')
  assert.equal(before.json.messages.a3.canContinue, true)
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a3' })
  assert.equal(started.status, 200)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  const call = harness.llmCalls[0]
  assert.equal(call.messages.at(-2).id, 'a3')
  assert.deepEqual(call.messages.at(-2).content, [
    { type: 'reasoning', text: 'mixed reasoning' },
    { type: 'text', text: 'mixed answer' },
    { type: 'tool-call', id: 'call-complete', name: 'read', arguments: '{"path":"a"}' },
  ])
  assert.equal(call.messages.at(-1).role, 'tool')
  assert.equal(call.messages.at(-1).toolCallId, 'call-complete')
  const record = harness.records.get('s1:15')
  const continued = record.branch1s[0].branch2s.at(-1)
  assert.equal(continued.kind, 'continue')
  assert.deepEqual(continued.content, [
    { type: 'reasoning', text: 'mixed reasoning' },
    { type: 'text', text: 'mixed answer' },
    { type: 'tool-call', id: 'call-complete', name: 'read', arguments: '{"path":"a"}' },
    { type: 'text', text: ' continued after tool' },
  ])
})

test('a failed continuation preserves its partial stream as a new unfinished branch', async () => {
  const harness = createHarness({
    llm: () => (async function* chunks() {
      yield { type: 'text-delta', index: 0, text: ' partial continuation' }
      throw new Error('stream broke')
    })(),
  })
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error.code, 'continuation-failed')
  const record = harness.records.get('s1:9')
  assert.equal(record.branch1s[0].branch2s.length, 2)
  assert.equal(record.branch1s[0].branch2s[0].kind, 'original')
  assert.equal(record.branch1s[0].branch2s[1].kind, 'unfinished')
  assert.equal(record.branch1s[0].branch2s[1].text, 'second answer partial continuation')
  assert.deepEqual(record.branch1s[0].branch2s[1].content, [
    { type: 'text', text: 'second answer partial continuation' },
  ])
})

test('direct regeneration of an earlier turn hides its descendant path', async () => {
  const harness = createHarness()
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a1' })
  assert.equal(started.status, 200)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages.a1.text, 'regenerated answer')
  assert.deepEqual(finished.json.messages.a1.branch2, { index: 2, total: 2 })
  assert.equal(finished.json.messages.u2, undefined)
  assert.equal(finished.json.messages.a2, undefined)
  assert.deepEqual(finished.json.hiddenTurns, [2])

  const oldAnswer = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a1', index: 1,
  })
  assert.equal(oldAnswer.status, 200)
  assert.equal(oldAnswer.json.state.messages.a1.text, 'first answer')
  assert.equal(Object.values(oldAnswer.json.state.messages).some(message => message.text === 'second prompt'), true)

  const newAnswer = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a1', index: 2,
  })
  assert.equal(newAnswer.status, 200)
  assert.equal(newAnswer.json.state.messages.a1.text, 'regenerated answer')
  assert.equal(Object.values(newAnswer.json.state.messages).some(message => message.text === 'second prompt'), false)
})

test("nested branch switches hide and restore each level's descendants", async () => {
  const harness = createHarness({
    events: fixtureEventsWithTail(),
    tokenMeter: {
      measure(session) {
        return { nodes: session.surface.nodes.map(seq => ({ seq, heuristicTokens: seq + 1 })) }
      },
    },
  })
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a1' })
  assert.equal(started.status, 200)
  await waitForGeneration(harness, 's1')

  const firstOld = await post(harness, 'branch2', { sessionId: 's1', messageId: 'a1', index: 1 })
  assert.equal(firstOld.status, 200)
  const turn2Messages = Object.entries(firstOld.json.state.messages)
    .filter(([, message]) => message.text === 'second prompt' || message.text === 'second answer')
  assert.equal(turn2Messages.length, 2)
  const turn2Assistant = turn2Messages.find(([, message]) => message.role === 'assistant')
  assert.ok(turn2Assistant)
  assert.equal(Object.values(firstOld.json.state.messages).some(message => message.text === 'third prompt'), true)

  const turn2Edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: turn2Assistant[0],
    text: 'second answer edited',
  })
  assert.equal(turn2Edited.status, 200)
  assert.equal(turn2Edited.json.state.messages[turn2Assistant[0]].text, 'second answer edited')
  assert.equal(Object.values(turn2Edited.json.state.messages).some(message => message.text === 'third prompt'), false)

  const turn2Old = await post(harness, 'branch2', {
    sessionId: 's1', messageId: turn2Assistant[0], index: 1,
  })
  assert.equal(turn2Old.status, 200)
  assert.equal(Object.values(turn2Old.json.state.messages).some(message => message.text === 'third prompt'), true)

  const turn2New = await post(harness, 'branch2', {
    sessionId: 's1', messageId: turn2Assistant[0], index: 2,
  })
  assert.equal(turn2New.status, 200)
  assert.equal(Object.values(turn2New.json.state.messages).some(message => message.text === 'third prompt'), false)

  const firstNew = await post(harness, 'branch2', { sessionId: 's1', messageId: 'a1', index: 2 })
  assert.equal(firstNew.status, 200)
  assert.equal(Object.values(firstNew.json.state.messages).some(message => message.text === 'second prompt'), false)

  const firstRestored = await post(harness, 'branch2', { sessionId: 's1', messageId: 'a1', index: 1 })
  assert.equal(firstRestored.status, 200)
  assert.equal(Object.values(firstRestored.json.state.messages).some(message => (
    message.role === 'assistant' && message.text === 'second answer edited'
  )), true)
  assert.equal(Object.values(firstRestored.json.state.messages).some(message => message.text === 'third prompt'), false)
  assert.equal(harness.sourceSession.deriveMessages().some(message => (
    message.role === 'assistant' && message.content.some(block => block.type === 'text' && block.text === 'second answer edited')
  )), true)
})

test('descendant replay keeps predicted tool links when a shadow claim shifts sequence numbers', async () => {
  const tokenMeter = {
    measure(session) {
      return { nodes: session.surface.nodes.map(seq => ({ seq, heuristicTokens: seq + 1 })) }
    },
  }
  const harness = createHarness({ events: fixtureEventsWithToolDescendant(), tokenMeter })
  const initial = await getState(harness, 's1')
  assert.equal(initial.status, 200)
  assert.equal(harness.sourceSession.deriveMessages().some(message => (
    message.role === 'tool' && message.content.some(block => block.type === 'text' && block.text === 'descendant tool secret')
  )), true)

  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a1',
    text: 'alternate first answer',
  })
  assert.equal(edited.status, 200)
  assert.equal(edited.json.state.messages.u2, undefined)

  const restored = await post(harness, 'branch2', {
    sessionId: 's1',
    messageId: 'a1',
    index: 1,
  })
  assert.equal(restored.status, 200)
  assert.equal(Object.values(restored.json.state.messages).some(message => message.text === 'second prompt'), true)
  assert.equal(Object.values(restored.json.state.messages).some(message => message.text === 'second answer'), true)

  const events = harness.sourceSession.events
  for (const replacement of events.filter(item => item.surfaceOp?.op === 'replace')) {
    const index = events.indexOf(replacement)
    assert.equal(events[index - 1]?.type, 'compaction/prune')
  }
  const assistant = events.filter(item => (
    item.type === 'assistant/message'
    && item.data?.message?.content?.some(block => block.type === 'tool-call' && block.id === 'desc-call')
  )).at(-1)
  assert.ok(assistant)
  const result = events.filter(item => (
    item.type === 'tool/result'
    && item.data?.message?.source?.callId === 'desc-call'
  )).at(-1)
  assert.ok(result)
  assert.deepEqual(result.sourceEventSeqs, [assistant.seq])
})

test('a later message attaches to the branch selected when it was sent', async () => {
  const harness = createHarness()
  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'u1', text: 'edited first prompt',
  });
  assert.equal(edited.status, 200)
  const root = harness.records.get('s1:3')
  const originalRoot = root.branch1s[0]
  const selectedBranch1 = root.branch1s.find(branch1 => branch1.id === root.activeBranch1Id)
  const selectedReply = selectedBranch1.branch2s.find(branch2 => branch2.id === selectedBranch1.activeBranch2Id)
  const oldTurn2 = [...harness.records.values()].find(record => record.userMessageId === 'u2')
  assert.equal(oldTurn2.parentBranch2Id, originalRoot.activeBranch2Id)

  appendConversationTurn(harness.sourceSession, {
    turn: 3,
    userId: 'u-follow',
    prompt: 'follow under branch',
    assistantId: 'a-follow',
    answer: 'answer under branch',
  })
  const followEdit = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'u-follow', text: 'follow under branch edited',
  })
  assert.equal(followEdit.status, 200)
  assert.equal(followEdit.json.state.messages.u2, undefined)
  assert.equal(followEdit.json.state.messages['u-follow'].text, 'follow under branch edited')
  assert.equal(harness.records.size, 3)
  const follow = [...harness.records.values()].find(record => (
    record.branch1s.some(branch1 => branch1.text === 'follow under branch edited')
  ))
  assert.equal(follow.parentBranch2Id, selectedReply.id)
  assert.equal(follow.branch1s.length, 2)

  const original = await post(harness, 'branch1', {
    sessionId: 's1', messageId: 'u1', index: 1,
  })
  assert.equal(original.status, 200)
  assert.equal(Object.values(original.json.state.messages).some(message => message.text === 'second prompt'), true)
  assert.equal(Object.values(original.json.state.messages).some(message => message.text === 'follow under branch edited'), false)

  const selected = await post(harness, 'branch1', {
    sessionId: 's1', messageId: 'u1', index: 2,
  })
  assert.equal(selected.status, 200)
  assert.equal(Object.values(selected.json.state.messages).some(message => message.text === 'follow under branch edited'), true)
  assert.equal(Object.values(selected.json.state.messages).some(message => message.text === 'second prompt'), false)
  assert.equal(harness.sourceSession.deriveMessages().some(message => (
    message.role === 'user' && message.content.some(block => block.type === 'text' && block.text === 'follow under branch edited')
  )), true)
  assert.equal(harness.sourceSession.deriveMessages().some(message => (
    message.content?.some?.(block => block.type === 'text' && block.text === 'second prompt')
  )), false)
})

test('legacy branchless turns are linked in their visible order', async () => {
  const harness = createHarness({ events: fixtureEventsWithTail() })
  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'u1', text: 'edited first prompt',
  });
  assert.equal(edited.status, 200)
  assert.equal(harness.records.size, 3)
  const turn1 = harness.records.get('s1:3')
  const turn2 = harness.records.get('s1:9')
  const turn3 = harness.records.get('s1:15')
  assert.equal(turn1.parentBranch2Id, null)
  assert.equal(turn2.parentBranch2Id, turn1.branch1s[0].activeBranch2Id)
  assert.equal(turn3.parentBranch2Id, turn2.branch1s[0].activeBranch2Id)
  assert.equal(turn1.version, 5)
  assert.deepEqual(turn1.hiddenPairs, [])
  assert.equal(edited.json.state.messages.u2, undefined)
  assert.equal(edited.json.state.messages.u3, undefined)
})

test('a legacy v1 exchange is upgraded and attached to its current parent', async () => {
  const harness = createHarness()
  const legacy = {
    version: 1,
    id: 's1:9',
    sessionId: 's1',
    turn: 2,
    createdAt: 10,
    updatedAt: 10,
    userSeq: 9,
    userMessageId: 'u2',
    assistantSeq: 10,
    assistantMessageId: 'a2',
    activeBranch1Id: 'legacy-b1',
    branch1s: [{
      id: 'legacy-b1',
      text: 'second prompt',
      createdAt: 10,
      activeBranch2Id: 'legacy-b2',
      branch2s: [{ id: 'legacy-b2', kind: 'original', text: 'second answer', createdAt: 10 }],
    }],
  }
  harness.records.set(legacy.id, legacy)
  const untouched = await getState(harness, 's1')
  assert.equal(untouched.status, 200)
  assert.equal(harness.records.get(legacy.id).version, 1)
  const repaired = await post(harness, 'repair-sessions', {})
  assert.equal(repaired.status, 200, JSON.stringify(repaired.json))
  assert.equal(repaired.json.repaired, 1)
  assert.equal(harness.lineageStores.modes.get('s1')?.mode, 'v2')
  const exchanges = [...harness.lineageStores.exchanges.values()].filter(exchange => (
    exchange.sessionId === 's1'
  ))
  assert.equal(exchanges.length, 2)
  const legacyPromptLink = [...harness.lineageStores.links.values()].find(link => (
    link.kind === 'branch1' && link.legacyId === 'legacy-b1'
  ))
  const legacyReplyLink = [...harness.lineageStores.links.values()].find(link => (
    link.kind === 'branch2' && link.legacyId === 'legacy-b2'
  ))
  assert.ok(legacyPromptLink)
  assert.ok(legacyReplyLink)
  assert.equal(legacyPromptLink.exchangeId, legacyReplyLink.exchangeId)
  const turn2Exchange = exchanges.find(exchange => exchange.id === legacyPromptLink.exchangeId)
  const turn1Exchange = exchanges.find(exchange => exchange.id !== turn2Exchange.id)
  assert.ok(turn1Exchange)
  assert.equal(
    turn2Exchange.parentReplyId,
    turn1Exchange.activeReplyByPrompt[turn1Exchange.activePromptId],
  )
  const prompt = harness.lineageStores.prompts.get(legacyPromptLink.promptId)
  const reply = harness.lineageStores.replies.get(legacyReplyLink.replyId)
  assert.equal(prompt.source.messageId, 'u2')
  assert.equal(reply.source.messageId, 'a2')

  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a2', text: 'edited second answer',
  })
  assert.equal(edited.status, 200)
  assert.equal(Object.values(edited.json.state.messages).some(message => (
    message.role === 'assistant' && message.text === 'edited second answer'
  )), true)
  const editedReplies = [...harness.lineageStores.replies.values()].filter(candidate => (
    candidate.exchangeId === turn2Exchange.id
  ))
  assert.equal(editedReplies.some(candidate => candidate.replyKind === 'edit'), true)
})

test('a legacy hidden exchange upgrades its hidden flag to the selected version pair', async () => {
  const harness = createHarness({ events: fixtureEventsWithTail() })
  await post(harness, 'edit', { sessionId: 's1', messageId: 'a2', text: 'edited second answer' })
  const target = harness.records.get('s1:9')
  const activeQuestion = activeBranch1Of(target)
  const activeAnswer = activeBranch2Of(activeQuestion)
  const legacy = { ...target, version: 3, hidden: true }
  delete legacy.hiddenPairs
  harness.records.set(target.id, legacy)
  const untouched = await getState(harness, 's1')
  assert.equal(untouched.status, 200)
  assert.equal(harness.records.get(target.id).version, 3)
  const repaired = await post(harness, 'repair-sessions', {})
  assert.equal(repaired.status, 200, JSON.stringify(repaired.json))
  assert.equal(repaired.json.repaired, 1)
  const before = await getState(harness, 's1')
  assert.equal(
    Object.values(before.json.messages).find(message => message.role === 'user' && message.text === 'second prompt').hidden,
    true,
  )
  assert.equal(before.json.messages.a2.hidden, true)
  const noop = await post(harness, 'branch2', { sessionId: 's1', messageId: 'a2', index: 2 })
  assert.equal(noop.status, 200)
  const migrated = harness.records.get(target.id)
  assert.equal(migrated.version, 5)
  assert.deepEqual(hiddenPairsOf(migrated), [{
    branch1Id: activeQuestion.id,
    branch2Id: activeAnswer.id,
  }])
})

test('regeneration sees only the selected descendant path', async () => {
  const harness = createHarness()
  await post(harness, 'edit', { sessionId: 's1', messageId: 'a1', text: 'earlier edited answer' })
  appendConversationTurn(harness.sourceSession, {
    turn: 3,
    userId: 'u-follow',
    prompt: 'follow under edited answer',
    assistantId: 'a-follow',
    answer: 'follow answer',
  })
  const result = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a-follow' })
  assert.equal(result.status, 200)
  await waitForGeneration(harness, 's1')
  const call = harness.llmCalls[0]
  const earlier = call.messages.find(message => (
    message.role === 'assistant' && message.content.some(block => block.text === 'earlier edited answer')
  ))
  assert.ok(earlier)
  assert.equal(call.messages.some(message => JSON.stringify(message).includes('second prompt')), false)
  assert.equal(call.messages.some(message => String(message.id) === 'u-follow'), true)
})

test('regenerate blocks other branch changes until it finishes', async () => {
  let release
  const gate = new Promise((resolve) => { release = resolve })
  const harness = createHarness({
    llm: () => (async function* delayed() {
      await gate
      yield { type: 'text-delta', index: 0, text: 'delayed answer' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200)
  const pendingState = await getState(harness, 's1')
  assert.equal(pendingState.json.generation.pending, true)
  assert.equal(pendingState.json.busy, true)

  const editDuring = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'u1', text: 'edited during generation',
  })
  assert.equal(editDuring.status, 409)
  assert.equal(editDuring.json.code, 'pending')
  const secondRegenerate = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a1' })
  assert.equal(secondRegenerate.status, 409)
  assert.equal(secondRegenerate.json.code, 'pending')
  const deleteDuring = await post(harness, 'delete', { sessionId: 's1', turn: 2 })
  assert.equal(deleteDuring.status, 409)
  assert.equal(deleteDuring.json.code, 'pending')

  release()
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.busy, false)
  assert.equal(finished.json.messages.a2.text, 'delayed answer')
  assert.deepEqual(finished.json.messages.a2.branch2, { index: 2, total: 2 })
  assert.equal(harness.sessions.size, 1)
})

test('a failed direct regenerate is preserved as an unfinished version', async () => {
  const harness = createHarness({
    llm: () => (async function* failed() {
      yield {
        type: 'finish',
        reason: { kind: 'error', failure: { message: 'provider failed' } },
      }
    })(),
  })
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error.code, 'regenerate-failed')
  assert.equal(finished.json.generation.result.branch2.total, 2)
  assert.equal(finished.json.messages.a2, undefined)
  assert.equal(finished.json.messages.u2.unfinished, true)
  assert.deepEqual(finished.json.messages.u2.branch2, { index: 2, total: 2 })
  assert.equal(harness.records.size, 2)
  const turn1 = harness.records.get('s1:3')
  const turn2 = harness.records.get('s1:9')
  assert.equal(turn2.parentBranch2Id, turn1.branch1s[0].activeBranch2Id)
  assert.equal(turn2.branch1s[0].branch2s.length, 2)
  assert.equal(turn2.branch1s[0].branch2s[1].kind, 'unfinished')
  assert.equal(turn2.branch1s[0].branch2s[1].text, '')
})

test('a failed direct regenerate keeps the partial text it produced', async () => {
  const harness = createHarness({
    llm: () => (async function* partial() {
      yield { type: 'text-delta', text: 'partial direct answer' }
      yield {
        type: 'finish',
        reason: { kind: 'error', failure: { message: 'provider failed mid-stream' } },
      }
    })(),
  })
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error.code, 'regenerate-failed')
  assert.equal(finished.json.generation.result.branch2.total, 2)
  assert.equal(finished.json.messages.a2.text, 'partial direct answer')
  assert.deepEqual(finished.json.messages.a2.branch2, { index: 2, total: 2 })
  const turn2 = harness.records.get('s1:9')
  assert.equal(turn2.branch1s[0].branch2s[1].kind, 'unfinished')
  assert.equal(turn2.branch1s[0].branch2s[1].text, 'partial direct answer')
})

test('a direct unfinished generation reports when its attempt could not be saved', async () => {
  let release
  const gate = new Promise((resolve) => { release = resolve })
  const harness = createHarness({
    llm: () => (async function* gated() {
      await gate
      yield { type: 'finish', reason: { kind: 'error', failure: { message: 'provider failed' } } }
    })(),
  })
  try {
    const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
    assert.equal(started.status, 200)
    const originalPut = harness.table.put
    harness.table.put = async () => { throw new Error('simulated exchange storage failure') }
    try {
      release()
      const finished = await waitForGeneration(harness, 's1')
      assert.equal(finished.json.generation.pending, false)
      assert.equal(finished.json.generation.error.code, 'regenerate-failed')
      assert.equal(finished.json.generation.result, undefined)
      assert.equal(finished.json.generation.preserveWarning, 'unfinished-not-preserved')
    } finally {
      harness.table.put = originalPut
    }
  } finally {
    release()
  }
})

test('native regenerate uses the official agent loop and saves the answer as a branch2', async () => {
  const harness = createHarness({ native: true })
  const result = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(result.status, 200)
  assert.equal(result.json.native, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.generation.mode, 'native')
  assert.equal(finished.json.generation.result.messageId, 'a-native-1')
  assert.deepEqual(finished.json.generation.result.branch2, { index: 2, total: 2 })
  assert.deepEqual(finished.json.hiddenTurns, [2])
  assert.equal(Object.hasOwn(finished.json.messages, 'u2'), false)
  assert.equal(finished.json.messages['u-native-1'].role, 'user')
  assert.equal(finished.json.messages['u-native-1'].text, 'second prompt')
  assert.equal(finished.json.messages['a-native-1'].role, 'assistant')
  assert.equal(finished.json.messages['a-native-1'].text, 'native regenerated answer')
  assert.deepEqual(finished.json.messages['a-native-1'].branch2, { index: 2, total: 2 })

  assert.equal(harness.nativeRequests.length, 1)
  assert.equal(harness.nativeRequests[0].sessionId, 's1')
  assert.equal(harness.nativeRequests[0].mode, 'queue')
  assert.deepEqual(harness.nativeRequests[0].content, [{ type: 'text', text: 'second prompt' }])
  assert.equal(harness.llmCalls.length, 0)
  assert.equal(harness.sessions.size, 1)
  assert.equal(harness.agents.size, 1)
  assert.equal(harness.sourceAgent.phase.lastTurn, 3)

  const session = harness.sourceSession
  const carrier = session.events.find(item => item.type === 'user/message' && item.surfaceOp?.op === 'replace')
  assert.ok(carrier)
  assert.deepEqual(carrier.data.source.maskedTurns, [2])
  assert.deepEqual(carrier.surfaceOp, { op: 'replace', startSeq: 9, endSeq: 10 })
  assert.equal(session.events.filter(item => item.type === 'user/message').some(item => item.data?.id === 'u-native-1'), true)
  const promptEvent = session.events.find(item => item.type === 'user/message' && item.data?.id === 'u-native-1')
  const assistantEvent = session.events.find(item => (
    item.type === 'assistant/message' && item.data?.message?.id === 'a-native-1'
  ))
  assert.ok(promptEvent)
  assert.ok(assistantEvent)
  assert.equal(harness.records.size, 2)
  const record = harness.records.get(`s1:${promptEvent.seq}`)
  assert.ok(record)
  assert.equal(record.id, `s1:${promptEvent.seq}`)
  assert.equal(record.userSeq, promptEvent.seq)
  assert.equal(record.userMessageId, 'u-native-1')
  assert.equal(record.assistantSeq, assistantEvent.seq)
  assert.equal(record.assistantMessageId, 'a-native-1')
  assert.deepEqual(
    record.branch1s[0].branch2s.map(entry => branchContentOf(harness, 'branch2', entry)?.text),
    ['second answer', 'native regenerated answer'],
  )
  assert.equal(record.branch1s[0].branch2s[1].kind, 'regenerate')
  const derived = session.deriveMessages()
  assert.equal(derived.some(message => message.id === 'a2' || message.id === 'u2'), false)
  assert.equal(derived.find(message => message.id === 'a-native-1').content[1].text, 'native regenerated answer')

  const previous = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a-native-1', index: 1,
  })
  assert.equal(previous.status, 200)
  assert.equal(previous.json.state.messages['a-native-1'].text, 'second answer')
  assert.deepEqual(previous.json.state.messages['a-native-1'].branch2, { index: 1, total: 2 })
  const back = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a-native-1', index: 2,
  })
  assert.equal(back.json.state.messages['a-native-1'].text, 'native regenerated answer')
})

test('native regeneration waits without a wall-clock deadline until the turn finishes', async (t) => {
  const realNow = Date.now
  let releaseTurn
  const nativeGate = new Promise((resolve) => { releaseTurn = resolve })
  t.after(() => {
    Date.now = realNow
    releaseTurn()
  })
  const harness = createHarness({ native: true, nativeGate })
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200)
  assert.equal(started.json.native, true)

  // Let the native wait begin, then move the clock past the old 10-minute cap
  // while the native turn is still held.
  await new Promise(resolve => setTimeout(resolve, 100))
  Date.now = () => realNow() + 11 * 60 * 1000
  await new Promise(resolve => setTimeout(resolve, 1200))
  Date.now = realNow
  releaseTurn()

  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.generation.result.messageId, 'a-native-1')
  assert.equal(finished.json.messages['a-native-1'].text, 'native regenerated answer')
})

test('native regeneration does not attach a timeout signal to prompt admission', async (t) => {
  const original = AbortSignal.timeout
  let timeoutCalls = 0
  AbortSignal.timeout = (...args) => {
    timeoutCalls += 1
    return original(...args)
  }
  t.after(() => { AbortSignal.timeout = original })
  const harness = createHarness({ native: true })
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages['a-native-1'].text, 'native regenerated answer')
  assert.equal(timeoutCalls, 0)
})

test("native regeneration keeps an old answer's descendant path under that answer", async () => {
  const harness = createHarness({ native: true })
  const regen = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a1' })
  assert.equal(regen.status, 200)
  assert.equal(regen.json.native, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.deepEqual(finished.json.generation.result.branch2, { index: 2, total: 2 })
  assert.equal(Object.hasOwn(finished.json.messages, 'u1'), false)
  assert.equal(finished.json.messages.u2, undefined)
  assert.equal(finished.json.messages.a2, undefined)
  assert.equal(finished.json.messages['u-native-1'].text, 'first prompt')
  assert.equal(finished.json.messages['a-native-1'].text, 'native regenerated answer')
  assert.deepEqual(finished.json.hiddenTurns, [1, 2])
  assert.equal(harness.sourceSession.events.filter(item => item.type === 'turn/start').length, 3)
  assert.equal(harness.sourceSession.events.some(item => (
    item.type === 'user/message' && item.data?.source?.branchReplayBy === 'dsh-chatlike'
  )), false)
  assert.equal(harness.sourceSession.deriveMessages().some(message => (
    message.content?.some?.(block => block.type === 'text' && block.text === 'second prompt')
  )), false)

  const oldAnswer = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a-native-1', index: 1,
  })
  assert.equal(oldAnswer.status, 200)
  const restored = Object.values(oldAnswer.json.state.messages)
  assert.equal(restored.some(message => message.role === 'assistant' && message.text === 'first answer'), true)
  assert.equal(restored.some(message => message.role === 'user' && message.text === 'second prompt'), true)
  assert.equal(restored.some(message => message.role === 'assistant' && message.text === 'second answer'), true)
  assert.equal(harness.sourceSession.deriveMessages().some(message => (
    message.content?.some?.(block => block.type === 'text' && block.text === 'second prompt')
  )), true)

  const newAnswer = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a-native-1', index: 2,
  })
  assert.equal(newAnswer.status, 200)
  assert.equal(newAnswer.json.state.messages['a-native-1'].text, 'native regenerated answer')
  assert.equal(Object.values(newAnswer.json.state.messages).some(message => message.text === 'second prompt'), false)
  assert.equal(harness.sourceSession.deriveMessages().some(message => (
    message.content?.some?.(block => block.type === 'text' && block.text === 'second prompt')
  )), false)
})

test('native regenerate re-admits prompt images through the official prompt path', async () => {
  const events = fixtureEvents()
  events.find(item => item.seq === 9).data.content = [
    { type: 'text', text: 'second prompt' },
    {
      type: 'image',
      attachment: {
        attachmentId: 'att-1',
        mediaType: 'image/png',
        bytes: 3,
        width: 1,
        height: 1,
        name: 'pixel.png',
      },
    },
  ]
  const harness = createHarness({ native: true, events })
  const result = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(result.status, 200)
  assert.equal(result.json.native, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(harness.nativeRequests.length, 1)
  assert.deepEqual(harness.nativeRequests[0].content, [
    { type: 'text', text: 'second prompt' },
    { type: 'image', mediaType: 'image/png', data: 'AQID', name: 'pixel.png' },
  ])
  assert.equal(finished.json.messages['u-native-1'].nonTextBlocks, 1)
  assert.equal(finished.json.messages['u-native-1'].text, 'second prompt')
  assert.equal(finished.json.messages['u-native-1'].canEdit, true)
  assert.deepEqual(finished.json.messages['a-native-1'].branch2, { index: 2, total: 2 })
})

test('a file-attached prompt keeps the direct regenerator without native streaming', async () => {
  const events = fixtureEvents()
  events.find(item => item.seq === 9).data.content = [
    { type: 'text', text: 'second prompt' },
    {
      type: 'file',
      attachment: { attachmentId: 'file-1', name: 'notes.txt', bytes: 1 },
    },
  ]
  const harness = createHarness({ native: true, events })
  const result = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(result.status, 200)
  assert.equal(result.json.native, undefined)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.mode, 'direct')
  assert.equal(harness.nativeRequests.length, 0)
  assert.equal(harness.llmCalls.length, 1)
  assert.equal(finished.json.messages.a2.text, 'regenerated answer')
  assert.equal(harness.sourceSession.events.some(item => item.surfaceOp?.op === 'replace'), true)
})

test('native regeneration does not re-materialize old descendants under the new answer', async () => {
  const harness = createHarness({ native: true, events: fixtureEventsWithTail() })
  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a2', text: 'edited second answer',
  })
  assert.equal(edited.status, 200)
  assert.equal(Object.values(edited.json.state.messages).some(message => message.text === 'third prompt'), false)
  const old = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a2', index: 1,
  })
  assert.equal(old.status, 200)
  assert.equal(Object.values(old.json.state.messages).some(message => message.text === 'third prompt'), true)

  const regen = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(regen.status, 200)
  assert.equal(regen.json.native, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages['u-native-1'].text, 'second prompt')
  assert.deepEqual(finished.json.generation.result.branch1, { index: 1, total: 1 })
  assert.deepEqual(finished.json.generation.result.branch2, { index: 3, total: 3 })
  assert.equal(finished.json.messages['a-native-1'].text, 'native regenerated answer')
  assert.equal(Object.values(finished.json.messages).some(message => message.text === 'third prompt'), false)
  assert.equal(harness.nativeRequests.length, 1)
  assert.deepEqual(harness.nativeRequests[0].content, [{ type: 'text', text: 'second prompt' }])

  const turn2 = [...harness.records.values()].find(record => record.userMessageId === 'u-native-1')
  assert.ok(turn2)
  assert.equal(turn2.branch1s.length, 1)
  assert.deepEqual(
    turn2.branch1s[0].branch2s.map(entry => branchContentOf(harness, 'branch2', entry)?.text),
    ['second answer', 'edited second answer', 'native regenerated answer'],
  )
  const turn3 = [...harness.records.values()].find(record => (
    record.branch1s.some(branch1 => branchContentOf(harness, 'branch1', branch1)?.text === 'third prompt')
  ))
  assert.ok(turn3)
  assert.equal(turn3.parentBranch2Id, turn2.branch1s[0].branch2s[0].id)

  const oldAgain = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a-native-1', index: 1,
  })
  assert.equal(oldAgain.status, 200)
  assert.equal(Object.values(oldAgain.json.state.messages).some(message => message.text === 'third prompt'), true)
  assert.equal(Object.values(oldAgain.json.state.messages).some(message => message.text === 'second answer'), true)
  const editedAgain = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a-native-1', index: 2,
  })
  assert.equal(editedAgain.status, 200)
  assert.equal(Object.values(editedAgain.json.state.messages).some(message => message.text === 'third prompt'), false)
  assert.equal(Object.values(editedAgain.json.state.messages).some(message => message.text === 'edited second answer'), true)
})

test('a refused native prompt rolls back the target and its descendants', async () => {
  const harness = createHarness({
    native: true,
    nativePromptFailure: true,
    events: fixtureEventsWithTail(),
  })
  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a2', text: 'edited second answer',
  })
  assert.equal(edited.status, 200)
  const old = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a2', index: 1,
  })
  assert.equal(old.status, 200)
  assert.equal(Object.values(old.json.state.messages).some(message => message.text === 'third prompt'), true)

  const result = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(result.status, 200)
  assert.equal(result.json.native, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error.code, 'regenerate-failed')
  assert.equal(finished.json.generation.result, undefined)
  assert.equal(harness.nativeRequests.length, 1)
  assert.equal(finished.json.messages['u-native-1'], undefined)
  assert.equal(finished.json.messages['a-native-1'], undefined)
  assert.equal(harness.records.size, 3)
  const targetEntry = Object.entries(finished.json.messages).find(([, message]) => (
    message.role === 'assistant' && message.text === 'second answer'
  ))
  assert.ok(targetEntry)
  const targetId = targetEntry[0]
  assert.equal(Object.values(finished.json.messages).some(message => message.text === 'third prompt'), true)
  const targetRecord = [...harness.records.values()].find(record => record.assistantMessageId === targetId)
  assert.ok(targetRecord)
  assert.equal(targetRecord.branch1s[0].branch2s.length, 2)
  assert.equal(targetRecord.branch1s[0].activeBranch2Id, targetRecord.branch1s[0].branch2s[0].id)

  const toEdited = await post(harness, 'branch2', {
    sessionId: 's1', messageId: targetId, index: 2,
  })
  assert.equal(toEdited.status, 200)
  assert.equal(toEdited.json.state.messages[targetId].text, 'edited second answer')
  assert.equal(Object.values(toEdited.json.state.messages).some(message => message.text === 'third prompt'), false)
  const toOriginal = await post(harness, 'branch2', {
    sessionId: 's1', messageId: targetId, index: 1,
  })
  assert.equal(toOriginal.status, 200)
  assert.equal(toOriginal.json.state.messages[targetId].text, 'second answer')
  assert.equal(Object.values(toOriginal.json.state.messages).some(message => message.text === 'third prompt'), true)
})

test('a refused native goal regeneration rollback keeps a single goal round', async () => {
  const events = fixtureEventsWithTail()
  const prompt = events.find(item => item.type === 'user/message' && item.data.id === 'u2')
  prompt.data = {
    ...prompt.data,
    source: { kind: 'goal', goalId: 'goal-test', revision: 1, round: 1 },
    content: [{ type: 'text', text: '<goal_round>\nObjective: "finish the test"\nRound: 1/8' }],
  }
  const harness = createHarness({
    native: true,
    nativePromptFailure: true,
    events,
  })
  await getState(harness, 's1')
  const goalSourceCount = () => harness.sourceSession.events.filter(item => (
    item.type === 'user/message' && item.data.source?.kind === 'goal'
  )).length
  assert.equal(goalSourceCount(), 1)
  const result = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(result.status, 200, result.body)
  assert.equal(result.json.native, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error.code, 'regenerate-failed')
  assert.equal(goalSourceCount(), 1)
  const restored = Object.values(finished.json.messages)
    .find(message => message.role === 'user' && message.text.startsWith('<goal_round>'))
  assert.ok(restored)
  assert.equal(restored.goalLocked, true)
})

test('a failed native turn is preserved as an unfinished version instead of rolling back', async () => {
  const harness = createHarness({
    native: true,
    nativeTurnFailure: true,
    events: fixtureEventsWithTail(),
  })
  await post(harness, 'edit', { sessionId: 's1', messageId: 'a2', text: 'edited second answer' })
  await post(harness, 'branch2', { sessionId: 's1', messageId: 'a2', index: 1 })
  const result = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(result.status, 200)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error.code, 'regenerate-failed')
  assert.equal(finished.json.generation.result.branch2.total, 3)
  const attempt = finished.json.messages['u-native-1']
  assert.ok(attempt)
  assert.equal(attempt.role, 'user')
  assert.equal(attempt.text, 'second prompt')
  assert.equal(attempt.hostActions, false)
  assert.equal(attempt.unfinished, true)
  assert.equal(attempt.canEdit, true)
  assert.equal(finished.json.messages['a-native-1'], undefined)
  assert.equal(harness.records.size, 3)
})

test('a stopped native turn is preserved as an unfinished version', async () => {
  const harness = createHarness({ native: true, nativeTurnAborted: true })
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error.code, 'aborted')
  assert.equal(finished.json.generation.result.branch2.total, 2)
  const attempt = finished.json.messages['u-native-1']
  assert.ok(attempt)
  assert.equal(attempt.role, 'user')
  assert.equal(attempt.hostActions, false)
  assert.equal(attempt.unfinished, true)
  assert.equal(attempt.canEdit, true)
  const record = [...harness.records.values()]
    .find(candidate => candidate.userMessageId === 'u-native-1')
  assert.ok(record)
  assert.equal(record.assistantMessageId, 'a-native-1')
  assert.equal(record.branch1s[0].branch2s[1].kind, 'unfinished')
  assert.equal(record.branch1s[0].branch2s[1].text, '')
  assert.equal(finished.json.messages['a-native-1'], undefined)
})

test('a stopped native turn stays on the surface when final preservation fails', async () => {
  let release
  const gate = new Promise((resolve) => { release = resolve })
  const harness = createHarness({ native: true, nativeTurnFailure: true, nativeGate: gate })
  try {
    await getState(harness, 's1')
    const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
    assert.equal(started.status, 200)
    const originalPut = harness.table.put
    harness.table.put = async () => { throw new Error('simulated exchange storage failure') }
    try {
      release()
      const finished = await waitForGeneration(harness, 's1')
      assert.equal(finished.json.generation.pending, false)
      assert.equal(finished.json.generation.error.code, 'regenerate-failed')
      assert.equal(finished.json.generation.result, undefined)
      assert.equal(finished.json.generation.preserveWarning, 'unfinished-not-preserved')
      assert.ok(finished.json.messages['u-native-1'])
    } finally {
      harness.table.put = originalPut
    }
  } finally {
    release()
  }
})

test('a successful native turn stays on the surface when branch recording fails', async () => {
  let release
  const gate = new Promise((resolve) => { release = resolve })
  const harness = createHarness({ native: true, nativeGate: gate })
  try {
    await getState(harness, 's1')
    const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
    assert.equal(started.status, 200)
    const originalPut = harness.table.put
    harness.table.put = async () => { throw new Error('simulated exchange storage failure') }
    try {
      release()
      const finished = await waitForGeneration(harness, 's1')
      assert.equal(finished.json.generation.pending, false)
      assert.equal(finished.json.generation.error.code, 'regenerate-failed')
      assert.equal(finished.json.generation.result, undefined)
      assert.equal(finished.json.generation.preserveWarning, 'branch-update-failed')
      assert.ok(finished.json.messages['u-native-1'])
    } finally {
      harness.table.put = originalPut
    }
  } finally {
    release()
  }
})

test('native regeneration keeps the session locked while the official turn is still running', async () => {
  let release
  const gate = new Promise((resolve) => { release = resolve })
  const harness = createHarness({ native: true, nativeGate: gate })
  try {
    const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
    assert.equal(started.status, 200)
    assert.equal(started.json.native, true)
    const pending = await getState(harness, 's1')
    assert.equal(pending.json.generation.pending, true)
    assert.equal(pending.json.generation.mode, 'native')
    assert.equal(pending.json.busy, true)
    assert.deepEqual(pending.json.hiddenTurns, [2])
    assert.equal(pending.json.messages.a2, undefined)
    assert.equal(pending.json.messages.u2, undefined)

    const editDuring = await post(harness, 'edit', {
      sessionId: 's1', messageId: 'u1', text: 'edited during native generation',
    })
    assert.equal(editDuring.status, 409)
    assert.equal(editDuring.json.code, 'pending')
    const deleteDuring = await post(harness, 'delete', { sessionId: 's1', turn: 1 })
    assert.equal(deleteDuring.status, 409)
    assert.equal(deleteDuring.json.code, 'pending')
    const regenerateDuring = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a1' })
    assert.equal(regenerateDuring.status, 409)
    assert.equal(regenerateDuring.json.code, 'pending')
    assert.equal(harness.nativeRequests.length, 1)
  } finally {
    release()
  }
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages['a-native-1'].text, 'native regenerated answer')
  assert.deepEqual(finished.json.hiddenTurns, [2])
})

test('native regeneration reacts to turn/end without waiting for the next idle poll', async () => {
  let turnEndedAt = 0
  const harness = createHarness({
    native: true,
    nativeDelayMs: 300,
    onNativeTurnEnd() { turnEndedAt = Date.now() },
  })
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200)
  assert.equal(started.json.state.generation.pending, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages['a-native-1'].text, 'native regenerated answer')
  assert.ok(turnEndedAt > 0)
  assert.ok(Date.now() - turnEndedAt < 150, 'turn/end should wake native settlement')
})

test('native finalization reacts to the agent idle event instead of polling', async () => {
  let releaseIdle
  const idleGate = new Promise((resolve) => { releaseIdle = resolve })
  const harness = createHarness({ native: true, nativeIdleGate: idleGate })
  try {
    const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
    assert.equal(started.status, 200)
    assert.equal(started.json.state.generation.pending, true)
    let listening = false
    for (let attempt = 0; attempt < 100; attempt += 1) {
      if ((harness.operationListeners.get('agent/status') ?? []).length > 0) {
        listening = true
        break
      }
      await new Promise(resolve => setTimeout(resolve, 5))
    }
    assert.equal(listening, true, 'the native finalizer should listen for agent status')
    assert.equal(harness.sourceAgent.status, 'running')
    await new Promise(resolve => setTimeout(resolve, 20))
    const releasedAt = Date.now()
    releaseIdle()
    const finished = await waitForGeneration(harness, 's1')
    assert.equal(finished.json.generation.pending, false)
    assert.equal(finished.json.generation.error, undefined)
    assert.ok(Date.now() - releasedAt < 150, 'agent idle should wake native finalization')
  } finally {
    releaseIdle()
  }
})

test('native regeneration uses a client-supplied prompt request id', async () => {
  const promptRequestId = '123e4567-e89b-42d3-a456-426614174000'
  const harness = createHarness({ native: true })
  await getState(harness, 's1')
  const invalid = await post(harness, 'regenerate', {
    sessionId: 's1',
    messageId: 'a2',
    promptRequestId: 'not-a-uuid',
  })
  assert.equal(invalid.status, 400)
  assert.equal(invalid.json.code, 'invalid')
  const started = await post(harness, 'regenerate', {
    sessionId: 's1',
    messageId: 'a2',
    promptRequestId,
  })
  assert.equal(started.status, 200)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(harness.nativeRequests.length, 1)
  assert.equal(harness.nativeRequests[0].requestId, promptRequestId)
  const journal = operationRecords(harness).find(event => event.data?.phase === 'pending')
  assert.ok(journal)
  assert.equal(journal.data.plan.promptRequestId, promptRequestId)
})

test('native regeneration exposes its branch view before the durable settlement flush', async () => {
  let releaseFlush
  const flushGate = new Promise((resolve) => { releaseFlush = resolve })
  let markFlushStarted
  const flushStarted = new Promise((resolve) => { markFlushStarted = resolve })
  const harness = createHarness({ native: true })
  const originalFlush = harness.runtime.flush
  harness.runtime.flush = async (session) => {
    if (session.events.some(event => (
      event.type === OPERATION_RECORD_TYPE && event.data?.phase === 'settled'
    ))) {
      markFlushStarted()
      await flushGate
    }
    return originalFlush(session)
  }
  let mutation
  try {
    await getState(harness, 's1')
    const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
    assert.equal(started.status, 200)
    await flushStarted
    const ready = await getState(harness, 's1')
    assert.equal(ready.status, 200)
    assert.equal(ready.json.generation.pending, true)
    assert.equal(ready.json.generation.ready, true)
    assert.equal(ready.json.busy, false)
    assert.deepEqual(ready.json.messages['a-native-1'].branch2, { index: 2, total: 2 })
    let mutationFinished = false
    mutation = post(harness, 'branch1', {
      sessionId: 's1',
      messageId: 'u-native-1',
      index: 1,
    }).then((result) => {
      mutationFinished = true
      return result
    })
    await new Promise(resolve => setTimeout(resolve, 20))
    assert.equal(mutationFinished, false, 'branch actions should queue behind settlement')
    releaseFlush()
    const switched = await mutation
    assert.equal(switched.status, 200)
    const finished = await waitForGeneration(harness, 's1')
    assert.equal(finished.json.generation.pending, false)
    assert.equal(finished.json.generation.error, undefined)
  } finally {
    releaseFlush()
    harness.runtime.flush = originalFlush
  }
})

test('multi-text messages expose no branch edit and are refused', async () => {
  const events = fixtureEvents()
  events.find(item => item.seq === 4).data.message.content = [
    { type: 'text', text: 'one' },
    { type: 'reasoning', text: 'middle' },
    { type: 'text', text: 'two' },
  ]
  events.find(item => item.seq === 3).data.content = [
    { type: 'text', text: 'one' },
    { type: 'text', text: 'two' },
  ]
  const harness = createHarness({ events })
  const state = await getState(harness, 's1')
  assert.equal(state.json.messages.u1.canEdit, false)
  assert.equal(state.json.messages.a1.canEdit, false)
  assert.equal(state.json.messages.a1.canRegenerate, false)
  const assistant = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a1', text: 'changed',
  })
  assert.equal(assistant.status, 409)
  assert.equal(assistant.json.code, 'not-available')
  const user = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'u1', text: 'changed',
  })
  assert.equal(user.status, 409)
  assert.equal(user.json.code, 'not-available')
  const regenerate = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a1' })
  assert.equal(regenerate.status, 409)
  assert.equal(regenerate.json.code, 'not-available')
})

test('hiding a turn removes it from the model context while keeping its transcript and descendants', async () => {
  const harness = createHarness({ events: fixtureEventsWithTail() })
  const hidden = await post(harness, 'visibility', { sessionId: 's1', turn: 1, hidden: true })
  assert.equal(hidden.status, 200)
  assert.equal(hidden.json.hidden, true)
  assert.equal(hidden.json.state.messages.u1.hidden, true)
  assert.equal(hidden.json.state.messages.a1.hidden, true)
  assert.equal(hidden.json.state.messages.u1.text, 'first prompt')
  assert.equal(hidden.json.state.messages.a1.text, 'first answer')
  assert.equal(hidden.json.state.messages.u2.hidden, false)
  assert.deepEqual(hidden.json.state.hiddenTurns, [])
  assert.equal(harness.records.size, 3)
  assert.equal(isActivePairHidden(harness.records.get('s1:3')), true)
  assert.equal(hiddenPairsOf(harness.records.get('s1:3')).length, 1)

  let derived = harness.sourceSession.deriveMessages()
  assert.equal(derived.find(message => message.id === 'u1').content[0].text, '\u200b')
  assert.equal(derived.find(message => message.id === 'a1').content[0].text, '\u200b')
  assert.equal(JSON.stringify(derived).includes('first prompt'), false)
  assert.equal(JSON.stringify(derived).includes('first answer'), false)
  assert.equal(JSON.stringify(derived).includes('second prompt'), true)
  assert.equal(JSON.stringify(derived).includes('third prompt'), true)

  const callsBeforeHiddenForward = harness.llmCalls.length
  let hiddenNextCalls = 0
  harness.operationListeners.get('llm/stream')[0]({
    provider: 'p', model: 'm', messages: derived,
  }, () => { hiddenNextCalls += 1; return (async function* () {})() })
  assert.equal(hiddenNextCalls, 0)
  assert.equal(harness.llmCalls.length, callsBeforeHiddenForward + 1)
  const hiddenForwarded = harness.llmCalls[callsBeforeHiddenForward]
  assert.equal(hiddenForwarded.messages.some(message => isHiddenPlaceholderMessage(message)), false)
  assert.equal(JSON.stringify(hiddenForwarded.messages).includes('\u200b'), false)
  assert.equal(JSON.stringify(hiddenForwarded.messages).includes('first prompt'), false)
  assert.equal(JSON.stringify(hiddenForwarded.messages).includes('first answer'), false)
  assert.equal(JSON.stringify(hiddenForwarded.messages).includes('second prompt'), true)

  const beforeRepeat = harness.sourceSession.events.filter(item => (
    item.type === VARIANT_RECORD_TYPE && item.data?.version === 2
  )).length
  const repeated = await post(harness, 'visibility', { sessionId: 's1', turn: 1, hidden: true })
  assert.equal(repeated.status, 200)
  assert.equal(harness.sourceSession.events.filter(item => (
    item.type === VARIANT_RECORD_TYPE && item.data?.version === 2
  )).length, beforeRepeat)

  const shown = await post(harness, 'visibility', { sessionId: 's1', turn: 1, hidden: false })
  assert.equal(shown.status, 200)
  assert.equal(shown.json.state.messages.u1.hidden, false)
  assert.equal(shown.json.state.messages.a1.hidden, false)
  assert.equal(isActivePairHidden(harness.records.get('s1:3')), false)
  assert.deepEqual(hiddenPairsOf(harness.records.get('s1:3')), [])
  derived = harness.sourceSession.deriveMessages()
  assert.equal(derived.find(message => message.id === 'u1').content[0].text, 'first prompt')
  assert.equal(derived.find(message => message.id === 'a1').content[1].text, 'first answer')
})

test('hidden turns survive branch path switches that copy them', async () => {
  const harness = createHarness({ events: fixtureEventsWithTail() })
  await post(harness, 'edit', { sessionId: 's1', messageId: 'a1', text: 'edited first answer' })
  const original = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a1', index: 1,
  })
  assert.equal(original.status, 200)
  const targetBefore = Object.values(original.json.state.messages)
    .find(message => message.role === 'user' && message.text === 'second prompt')
  assert.ok(targetBefore)
  assert.ok(Number.isInteger(targetBefore.turn))

  const hidden = await post(harness, 'visibility', {
    sessionId: 's1', turn: targetBefore.turn, hidden: true,
  })
  assert.equal(hidden.status, 200)
  const hiddenUser = Object.values(hidden.json.state.messages)
    .find(message => message.role === 'user' && message.text === 'second prompt')
  assert.equal(hiddenUser.hidden, true)

  const away = await post(harness, 'branch2', { sessionId: 's1', messageId: 'a1', index: 2 })
  assert.equal(away.status, 200)
  assert.equal(Object.values(away.json.state.messages).some(message => message.text === 'second prompt'), false)

  const back = await post(harness, 'branch2', { sessionId: 's1', messageId: 'a1', index: 1 })
  assert.equal(back.status, 200)
  const restoredUser = Object.values(back.json.state.messages)
    .find(message => message.role === 'user' && message.text === 'second prompt')
  assert.equal(restoredUser.hidden, true)
  assert.notEqual(restoredUser.turn, targetBefore.turn)
  const thirdUser = Object.values(back.json.state.messages)
    .find(message => message.role === 'user' && message.text === 'third prompt')
  assert.equal(thirdUser.hidden, false)
  const hiddenRecord = [...harness.records.values()]
    .find(record => isActivePairHidden(record) && record.branch1s[0].text === 'second prompt')
  assert.ok(hiddenRecord)

  let derived = harness.sourceSession.deriveMessages()
  assert.equal(JSON.stringify(derived).includes('second prompt'), false)
  assert.equal(JSON.stringify(derived).includes('second answer'), false)
  assert.equal(JSON.stringify(derived).includes('third prompt'), true)

  const shown = await post(harness, 'visibility', {
    sessionId: 's1', turn: restoredUser.turn, hidden: false,
  })
  assert.equal(shown.status, 200)
  const visibleUser = Object.values(shown.json.state.messages)
    .find(message => message.role === 'user' && message.text === 'second prompt')
  assert.equal(visibleUser.hidden, false)
  derived = harness.sourceSession.deriveMessages()
  assert.equal(derived.some(message => message.role === 'user' && message.content[0]?.text === 'second prompt'), true)
})

test('hiding a whole turn also blanks intermediate tool calls and tool results', async () => {
  const harness = createHarness({ events: fixtureEventsWithToolTurn() })
  const hidden = await post(harness, 'visibility', { sessionId: 's1', turn: 1, hidden: true })
  assert.equal(hidden.status, 200)
  assert.equal(hidden.json.state.messages.u1.hidden, true)
  assert.equal(hidden.json.state.messages.a1.hidden, true)
  let derived = harness.sourceSession.deriveMessages()
  assert.equal(derived.find(message => message.id === 'call-answer').role, 'assistant')
  const blankResult = derived.find(message => message.id === 'result-1')
  assert.equal(blankResult.role, 'user')
  assert.deepEqual(blankResult.content, [{ type: 'text', text: '\u200b' }])
  assert.equal('toolCallId' in blankResult, false)
  assert.equal(JSON.stringify(derived).includes('tool secret'), false)
  assert.equal(JSON.stringify(derived).includes('use a tool'), false)
  assert.equal(JSON.stringify(derived).includes('tool final'), false)

  const shown = await post(harness, 'visibility', { sessionId: 's1', turn: 1, hidden: false })
  assert.equal(shown.status, 200)
  derived = harness.sourceSession.deriveMessages()
  const toolResult = derived.find(message => message.id === 'result-1')
  assert.equal(toolResult.role, 'tool')
  assert.equal(toolResult.content[0].text, 'tool secret')
  assert.equal(derived.find(message => message.id === 'call-answer').role, 'assistant')
})

test('switching away and back restores the reply version’s own reasoning and tool blocks', async () => {
  const events = fixtureEventsWithToolTurn()
  events.find(item => item.seq === 6).data.message.content.unshift({ type: 'reasoning', text: 'tool reasoning' })
  for (const item of events) {
    for (const block of item.data?.message?.content ?? []) {
      if (block.type !== 'tool-call' || block.id !== undefined) continue
      block.id = block.callId
      delete block.callId
    }
  }
  const insertAt = events.findIndex(item => item.seq === 5)
  events.splice(insertAt, 0, event(5, 'tool/call', {
    turn: 1, step: 1, callId: 'call-1', name: 'read', arguments: '{}',
  }))
  for (let index = insertAt + 1; index < events.length; index += 1) events[index].seq += 1
  const harness = createHarness({ events, native: true })
  await getState(harness, 's1')
  const original = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(original.includes('tool reasoning'), true)
  assert.equal(original.includes('tool secret'), true)

  const regen = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a1' })
  assert.equal(regen.json.native, true)
  const finished = await waitForGeneration(harness, 's1')
  const nativeAssistantId = Object.entries(finished.json.messages)
    .find(([, item]) => item.role === 'assistant' && item.text === 'native regenerated answer')?.[0]
  assert.ok(nativeAssistantId)
  const regeneratedVersion = [...harness.records.values()]
    .filter(item => item.sessionId === 's1')
    .flatMap(item => item.branch1s.flatMap(branch1 => branch1.branch2s))
    .find(branch2 => branch2.messageId === nativeAssistantId)
  assert.ok(regeneratedVersion)
  assert.equal(branchContentOf(harness, 'branch2', regeneratedVersion).content.some(block => (
    block.type === 'reasoning' && block.text === 'native reasoning'
  )), true)
  const afterRegen = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(afterRegen.includes('native reasoning'), true)
  assert.equal(afterRegen.includes('tool secret'), false)

  const back = await post(harness, 'branch2', {
    sessionId: 's1', messageId: nativeAssistantId, index: 1,
  })
  assert.equal(back.status, 200)
  const restored = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(restored.includes('tool reasoning'), true)
  assert.equal(restored.includes('tool secret'), true)
  assert.equal(restored.includes('tool final'), true)
  assert.equal(restored.includes('native reasoning'), false)
  assert.equal(restored.includes('native regenerated answer'), false)
})

test('repair-sessions repairs an already materialized branch that contains another branch’s reasoning', async () => {
  const harness = createHarness({ native: true })
  await getState(harness, 's1')
  await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a1' })
  const finished = await waitForGeneration(harness, 's1')
  const nativeAssistantId = Object.entries(finished.json.messages)
    .find(([, item]) => item.role === 'assistant' && item.text === 'native regenerated answer')?.[0]
  await post(harness, 'branch2', { sessionId: 's1', messageId: nativeAssistantId, index: 1 })
  const record = [...harness.records.values()]
    .find(item => {
      if (item.sessionId !== 's1') return false
      const active = activeBranch1Of(item)
      return active !== undefined
        && branchContentOf(harness, 'branch1', active)?.text === 'first prompt'
    })
  assert.ok(record)
  const idleCount = harness.sourceSession.events.length
  await getState(harness, 's1')
  assert.equal(harness.sourceSession.events.length, idleCount)

  const polluted = harness.sourceSession.events.find(item => item.seq === record.assistantSeq)
  polluted.data.message.content = polluted.data.message.content.map(block => (
    block.type === 'reasoning' ? { ...block, text: 'leaked reasoning from another branch' } : block
  ))
  const unrepaired = await getState(harness, 's1')
  assert.equal(unrepaired.status, 200)
  assert.equal(JSON.stringify(harness.sourceSession.deriveMessages()).includes('leaked reasoning from another branch'), true)
  const repaired = await post(harness, 'repair-sessions', {})
  assert.equal(repaired.status, 200, JSON.stringify(repaired.json))
  assert.equal(repaired.json.repaired, 1)
  const healed = await getState(harness, 's1')
  assert.equal(healed.status, 200)
  const healedMessages = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(healedMessages.includes('leaked reasoning from another branch'), false)
  assert.equal(healedMessages.includes('think'), true)
  const healedRecord = [...harness.records.values()]
    .find(item => {
      if (item.sessionId !== 's1') return false
      const active = activeBranch1Of(item)
      return active !== undefined
        && branchContentOf(harness, 'branch1', active)?.text === 'first prompt'
    })
  assert.notEqual(healedRecord.assistantSeq, record.assistantSeq)
})

test('native regeneration accepts a mid-turn DSH interjection and keeps it on the version', async () => {
  const harness = createHarness({
    native: true,
    nativeSteer: { text: 'interjection text', answer: 'interjected answer' },
  })
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200)
  assert.equal(started.json.native, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  const result = finished.json.generation.result
  assert.ok(result?.messageId)
  assert.equal(finished.json.messages[result.messageId]?.text, 'interjected answer')

  let derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('interjection text'), true)
  assert.equal(derived.includes('interjected answer'), true)
  assert.equal(derived.includes('native regenerated answer'), true)
  assert.equal(derived.includes('steered native reasoning'), true)

  const back = await post(harness, 'branch2', {
    sessionId: 's1', messageId: result.messageId, index: 1,
  })
  assert.equal(back.status, 200)
  derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('interjection text'), false)
  assert.equal(derived.includes('interjected answer'), false)
  const forward = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a2', index: 2,
  })
  assert.equal(forward.status, 200)
  derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('interjection text'), true)
  assert.equal(derived.includes('interjected answer'), true)
})

test('a queued DSH busy-composer message attaches below the regenerated reply', async () => {
  const harness = createHarness({
    native: true,
    nativeQueue: { text: 'queued follow-up', answer: 'queued answer' },
  })
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200)
  assert.equal(started.json.native, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  const state = await getState(harness, 's1')
  assert.equal(state.json.generation.pending, false)
  const messages = Object.values(state.json.messages)
  assert.equal(messages.some(message => message.role === 'user' && message.text === 'queued follow-up'), true)
  assert.equal(messages.some(message => message.role === 'assistant' && message.text === 'queued answer'), true)
  assert.equal(messages.some(message => message.role === 'assistant' && message.text === 'native regenerated answer'), true)
  const followUp = [...harness.records.values()]
    .find(record => {
      const active = activeBranch1Of(record)
      return active !== undefined
        && branchContentOf(harness, 'branch1', active)?.text === 'queued follow-up'
    })
  const regenerated = [...harness.records.values()]
    .find(record => record.branch1s.some(branch1 => (
      branchContentOf(harness, 'branch1', branch1)?.text === 'second prompt'
    )))
  assert.ok(followUp)
  assert.ok(regenerated)
  assert.equal(followUp.parentBranch2Id, activeBranch1Of(regenerated).activeBranch2Id)
})

test('a permission-change next-step notice does not leave the conversation busy', async () => {
  const harness = createHarness()
  for (const kind of ['user-approval', 'working-directory', 'cua-inputs-released', 'schedule', 'cordis-host-runner']) {
    harness.sourceAgent.inbox.nextStep.push({
      id: `${kind}-notice`,
      role: 'user',
      content: [{ type: 'text', text: 'passive context notice' }],
      source: { kind },
    })
  }
  const state = await getState(harness, 's1')
  assert.equal(state.status, 200)
  assert.equal(state.json.busy, false)
  const edit = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a1', text: 'edited after permission change',
  })
  assert.equal(edit.status, 200)
  assert.equal(edit.json.kind, 'branch2')
  assert.equal(harness.sourceAgent.inbox.nextStep.length, 5)
})

test('a passive next-step notice is ignored but a pending user steer still blocks branch work', async () => {
  const harness = createHarness()
  harness.sourceAgent.inbox.nextStep.push(
    { id: 'approval-notice', role: 'user', content: [], source: { kind: 'user-approval' } },
    { id: 'steer', role: 'user', content: [], source: { kind: 'user' } },
  )
  const state = await getState(harness, 's1')
  assert.equal(state.json.busy, true)
  const edit = await post(harness, 'edit', { sessionId: 's1', messageId: 'a1', text: 'blocked' })
  assert.equal(edit.status, 409)
  assert.equal(edit.json.code, 'busy')

  const scheduled = createHarness()
  scheduled.sourceAgent.inbox.nextTurn.push({ id: 'scheduled', role: 'user', content: [], source: { kind: 'schedule' } })
  const scheduledState = await getState(scheduled, 's1')
  assert.equal(scheduledState.json.busy, true)
})

test('editing a hidden reply stays available and creates a visible sibling', async () => {
  const harness = createHarness()
  await post(harness, 'visibility', { sessionId: 's1', turn: 2, hidden: true })
  const state = await getState(harness, 's1')
  assert.equal(state.json.messages.a2.canEdit, true)
  assert.equal(state.json.messages.a2.canRegenerate, true)
  const edit = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a2', text: 'edited hidden answer',
  })
  assert.equal(edit.status, 200)
  const record = harness.records.get('s1:9')
  assert.equal(hiddenPairsOf(record).length, 1)
  const shown = Object.values(edit.json.state.messages)
    .find(message => message.role === 'assistant' && message.text === 'edited hidden answer')
  assert.ok(shown)
  assert.equal(shown.hidden, false)
  const derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('edited hidden answer'), true)
  assert.equal(derived.includes('second answer'), false)
})

test('editing a hidden prompt still triggers regeneration into a visible branch', async () => {
  const harness = createHarness()
  await post(harness, 'visibility', { sessionId: 's1', turn: 1, hidden: true })
  const edit = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'u1', text: 'edited hidden prompt', regenerate: true,
  })
  assert.equal(edit.status, 200)
  assert.equal(edit.json.ok, true)
  assert.equal(edit.json.autoRegenerate.started, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  const refreshed = await getState(harness, 's1')
  assert.equal(Object.values(refreshed.json.messages)
    .some(message => message.role === 'user' && message.text === 'edited hidden prompt' && message.hidden === false), true)
  assert.equal(Object.values(refreshed.json.messages)
    .some(message => message.role === 'assistant' && message.text === 'regenerated answer' && message.hidden === false), true)
  const derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('edited hidden prompt'), true)
  assert.equal(derived.includes('regenerated answer'), true)
  assert.equal(derived.includes('first prompt'), false)
  assert.equal(derived.includes('first answer'), false)
})

test('direct regeneration of a hidden version shows the new sibling while the old pair stays hidden', async () => {
  const harness = createHarness()
  await post(harness, 'visibility', { sessionId: 's1', turn: 2, hidden: true })
  const hiddenBefore = hiddenPairsOf(harness.records.get('s1:9'))
  assert.equal(hiddenBefore.length, 1)
  const result = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(result.status, 200)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  const request = JSON.stringify(harness.llmCalls[0].messages)
  assert.equal(request.includes('second prompt'), true)
  assert.equal(request.includes('second answer'), false)
  assert.equal(finished.json.messages.a2.text, 'regenerated answer')
  assert.equal(finished.json.messages.a2.hidden, false)
  assert.deepEqual(hiddenPairsOf(harness.records.get('s1:9')), hiddenBefore)
  assert.equal(isActivePairHidden(harness.records.get('s1:9')), false)
  const derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('second prompt'), true)
  assert.equal(derived.includes('second answer'), false)
  assert.equal(derived.includes('regenerated answer'), true)

  const back = await post(harness, 'branch2', { sessionId: 's1', messageId: 'a2', index: 1 })
  assert.equal(back.status, 200)
  assert.equal(back.json.state.messages.a2.hidden, true)
  const backDerived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(backDerived.includes('second prompt'), false)
  assert.equal(backDerived.includes('second answer'), false)
})

test('hiding applies to the selected answer version and its sibling stays visible', async () => {
  const harness = createHarness({ events: fixtureEventsWithTail() })
  const edited = await post(harness, 'edit', { sessionId: 's1', messageId: 'a2', text: 'edited second answer' })
  const turn = Object.values(edited.json.state.messages)
    .find(message => message.role === 'user' && message.text === 'second prompt').turn
  const hidden = await post(harness, 'visibility', { sessionId: 's1', turn, hidden: true })
  assert.equal(hidden.status, 200)
  const hiddenPair = hiddenPairsOf(harness.records.get('s1:9'))
  assert.equal(hiddenPair.length, 1)
  const sibling = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a2', index: 1,
  })
  assert.equal(sibling.status, 200)
  assert.equal(sibling.json.state.messages.a2.hidden, false)
  assert.equal(sibling.json.state.messages.a2.text, 'second answer')
  assert.equal(Object.values(sibling.json.state.messages).some(message => message.text === 'third prompt'), true)
  assert.deepEqual(hiddenPairsOf(harness.records.get('s1:9')), hiddenPair)
  let derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('second prompt'), true)
  assert.equal(derived.includes('second answer'), true)

  const switchedBack = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a2', index: 2,
  })
  assert.equal(switchedBack.status, 200)
  assert.equal(switchedBack.json.state.messages.a2.hidden, true)
  derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('second prompt'), false)
  assert.equal(derived.includes('second answer'), false)
})

test('native regeneration creates a visible new version while the old hidden pair stays hidden', async () => {
  const harness = createHarness({ native: true })
  await post(harness, 'visibility', { sessionId: 's1', turn: 2, hidden: true })
  const regen = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(regen.status, 200)
  assert.equal(regen.json.native, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages['u-native-1'].hidden, false)
  assert.equal(finished.json.messages['a-native-1'].hidden, false)
  assert.equal(finished.json.messages['a-native-1'].text, 'native regenerated answer')
  let derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('second prompt'), true)
  assert.equal(derived.includes('native regenerated answer'), true)

  const back = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a-native-1', index: 1,
  })
  assert.equal(back.status, 200)
  assert.equal(back.json.state.messages['a-native-1'].hidden, true)
  derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('second prompt'), false)
  assert.equal(derived.includes('native regenerated answer'), false)
})

test('a failed native turn of a hidden version preserves the attempt and the hidden sibling', async () => {
  const harness = createHarness({ native: true, nativeTurnFailure: true })
  await post(harness, 'visibility', { sessionId: 's1', turn: 2, hidden: true })
  const regen = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(regen.status, 200)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error.code, 'regenerate-failed')
  const attempt = finished.json.messages['u-native-1']
  assert.ok(attempt)
  assert.equal(attempt.role, 'user')
  assert.equal(attempt.hidden, false)
  assert.equal(attempt.unfinished, true)
  const migrated = [...harness.records.values()]
    .find(record => record.userMessageId === 'u-native-1')
  assert.ok(migrated)
  assert.equal(hiddenPairsOf(migrated).length, 1)
  const derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('second prompt'), true)
  assert.equal(derived.includes('second answer'), false)
})

test('hiding applies to the selected question version and its sibling stays visible', async () => {
  const harness = createHarness({ events: fixtureEventsWithTail() })
  await post(harness, 'edit', { sessionId: 's1', messageId: 'u2', text: 'edited second prompt' })
  const hidden = await post(harness, 'visibility', { sessionId: 's1', turn: 2, hidden: true })
  assert.equal(hidden.status, 200)
  assert.equal(hidden.json.state.messages.u2.hidden, true)
  const sibling = await post(harness, 'branch1', { sessionId: 's1', messageId: 'u2', index: 1 })
  assert.equal(sibling.status, 200)
  assert.equal(sibling.json.state.messages.u2.hidden, false)
  assert.equal(sibling.json.state.messages.u2.text, 'second prompt')
  assert.equal(sibling.json.state.messages.a2.hidden, false)
  let derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('second prompt'), true)
  assert.equal(derived.includes('edited second prompt'), false)

  const back = await post(harness, 'branch1', { sessionId: 's1', messageId: 'u2', index: 2 })
  assert.equal(back.status, 200)
  assert.equal(back.json.state.messages.u2.hidden, true)
  derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('second prompt'), false)
  assert.equal(derived.includes('edited second prompt'), false)
})

test('a follow-up message attaches under a hidden leaf turn and stays model-readable', async () => {
  const harness = createHarness({ events: fixtureEventsWithTail() })
  await post(harness, 'visibility', { sessionId: 's1', turn: 3, hidden: true })
  appendConversationTurn(harness.sourceSession, {
    turn: 4,
    userId: 'u4',
    prompt: 'fourth prompt',
    assistantId: 'a4',
    answer: 'fourth answer',
  })
  const shown = await post(harness, 'visibility', { sessionId: 's1', turn: 3, hidden: false })
  assert.equal(shown.status, 200)
  const turn3 = [...harness.records.values()].find(record => record.userMessageId === 'u3')
  const turn4 = [...harness.records.values()].find(record => record.userMessageId === 'u4')
  assert.ok(turn3)
  assert.ok(turn4)
  assert.equal(turn4.parentBranch2Id, turn3.branch1s[0].activeBranch2Id)
  const derived = harness.sourceSession.deriveMessages()
  assert.equal(derived.some(message => message.role === 'user' && message.content[0]?.text === 'fourth prompt'), true)
})

test('deleting only the current version of a leaf turn removes the turn', async () => {
  const harness = createHarness()
  const result = await post(harness, 'delete', { sessionId: 's1', turn: 2, mode: 'only' })
  assert.equal(result.status, 200)
  assert.equal(result.json.ok, true)
  assert.equal(result.json.mode, 'only')
  assert.equal(result.json.promptOnly, false)
  assert.equal(result.json.questionRemoved, true)
  assert.equal(result.json.merged, false)
  assert.equal(result.json.reparented, false)
  assert.equal(result.json.flushed, true)
  assert.deepEqual(result.json.hiddenTurns, [2])
  assert.equal(harness.records.size, 1)
  const session = harness.sourceSession
  const carrier = session.events.at(-1)
  assert.equal(carrier.type, 'user/message')
  assert.equal(carrier.data.source.kind, SOURCE_KIND)
  assert.equal(carrier.data.source.op, 'delete-turn')
  assert.deepEqual(carrier.data.source.deletedTurns, [2])
  assert.deepEqual(carrier.surfaceOp, { op: 'replace', startSeq: 9, endSeq: 10 })
  assert.deepEqual(carrier.sourceEventSeqs, [9, 10])
  assert.deepEqual(session.surface.nodes, [2, 3, 4, carrier.seq])
  const state = await getState(harness, 's1')
  assert.deepEqual(state.json.hiddenTurns, [2])
  assert.deepEqual(Object.keys(state.json.messages).sort(), ['a1', 'u1'])
  const again = await post(harness, 'delete', { sessionId: 's1', turn: 2, mode: 'only' })
  assert.equal(again.status, 409)
  assert.equal(again.json.code, 'not-available')
})

test('deleting a fresh turn before any branch operation uses its implicit versions', async () => {
  const harness = createHarness()
  const before = await getState(harness, 's1')
  assert.equal(before.json.messages.u1.hasAnswer, true)
  assert.equal(before.json.messages.u1.answerVersionCount, 1)
  const result = await post(harness, 'delete', {
    sessionId: 's1', turn: 1, mode: 'only',
  })
  assert.equal(result.status, 200)
  assert.equal(result.json.promptOnly, false)
  assert.equal(result.json.questionRemoved, true)
  assert.equal(result.json.reparented, true)
  const state = await getState(harness, 's1')
  assert.deepEqual(Object.keys(state.json.messages).sort(), ['a2', 'u2'])
  assert.deepEqual(result.json.hiddenTurns, [1])
})

test('deleting only the current answer version keeps its question and selects a sibling', async () => {
  const harness = createHarness()
  const edited = await post(harness, 'edit', { sessionId: 's1', messageId: 'a2', text: 'second branch answer' })
  const turn = Object.values(edited.json.state.messages)
    .find(message => message.role === 'user' && message.text === 'second prompt').turn
  await post(harness, 'visibility', { sessionId: 's1', turn, hidden: true })
  const result = await post(harness, 'delete', { sessionId: 's1', turn, mode: 'only' })
  assert.equal(result.status, 200)
  assert.equal(result.json.mode, 'only')
  assert.equal(result.json.questionRemoved, false)
  assert.equal(result.json.reparented, false)
  assert.equal(harness.records.size, 2)
  const target = harness.records.get('s1:9')
  assert.equal(activeBranch1Of(target).branch2s.length, 1)
  assert.equal(activeBranch1Of(target).branch2s[0].text, 'second answer')
  assert.equal(isActivePairHidden(target), false)
  assert.deepEqual(hiddenPairsOf(target), [])
  const state = await getState(harness, 's1')
  assert.deepEqual(state.json.hiddenTurns, [2])
  assert.equal(state.json.messages.a2.text, 'second answer')
  assert.equal(state.json.messages.a2.hidden, false)
  const derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('second prompt'), true)
  assert.equal(derived.includes('second answer'), true)
  assert.equal(derived.includes('second branch answer'), false)
})

test('replaying a path masks off-surface copies left by compaction', async () => {
  const harness = createHarness()
  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a2', text: 'second branch answer',
  })
  assert.equal(edited.status, 200)
  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200)
  const record = tree.json.records.find(item => (
    item.branch1s.some(branch1 => branch1.text === 'second prompt')
  ))
  const original = record.branch1s
    .flatMap(branch1 => branch1.branch2s)
    .find(branch2 => branch2.text === 'second answer')
  assert.ok(original)

  const session = harness.sourceSession
  const turn = maxTurnOf(indexEvents(session.events)) + 1
  session.append('turn/start', { turn })
  session.append('step/start', { turn, step: 1 })
  const stalePrompt = session.append('user/message', {
    id: 'u-stale-replay-copy',
    role: 'user',
    content: [{ type: 'text', text: 'second prompt' }],
    source: { kind: 'user' },
  }, { surfaceOp: 'append' })
  const staleAnswer = session.append('assistant/message', {
    turn,
    step: 1,
    message: {
      id: original.messageId,
      role: 'assistant',
      content: [{ type: 'text', text: 'second answer' }],
      source: { kind: 'model', provider: 'p', model: 'm' },
    },
    stream: [],
  }, { surfaceOp: 'append' })
  session.append('step/end', { turn, step: 1 })
  session.append('turn/end', { turn, reason: { kind: 'completed' } })
  session.append('user/message', {
    id: 'u-stale-replay-compaction',
    role: 'user',
    content: [{ type: 'text', text: 'compacted stale replay copy' }],
    source: { kind: 'compact-checkpoint' },
  }, {
    surfaceOp: { op: 'replace', startSeq: stalePrompt.seq, endSeq: staleAnswer.seq },
    sourceEventSeqs: [stalePrompt.seq, staleAnswer.seq],
  })

  const switched = await post(harness, 'tree-select', {
    sessionId: 's1', branch2Id: original.id,
  })
  assert.equal(switched.status, 200, switched.body)
  assert.equal(switched.json.state.hiddenTurns.includes(turn), true)
  const answers = Object.values(switched.json.state.messages)
    .filter(message => message.role === 'assistant' && message.text === 'second answer')
  assert.equal(answers.length, 1)
})

test('deleting only a root version reattaches its child as the new root', async () => {
  const harness = createHarness()
  const result = await post(harness, 'delete', { sessionId: 's1', turn: 1, mode: 'only' })
  assert.equal(result.status, 200)
  assert.equal(result.json.questionRemoved, true)
  assert.equal(result.json.reparented, true)
  assert.equal(result.json.merged, false)
  assert.deepEqual(result.json.hiddenTurns, [1])
  assert.equal(harness.records.size, 1)
  const second = harness.records.get('s1:9')
  assert.equal(second.parentBranch2Id, null)
  const state = await getState(harness, 's1')
  assert.deepEqual(Object.keys(state.json.messages).sort(), ['a2', 'u2'])
  const carrier = harness.sourceSession.events.at(-1)
  assert.equal(carrier.data.source.kind, SOURCE_KIND)
  assert.deepEqual(carrier.surfaceOp, { op: 'replace', startSeq: 3, endSeq: 4 })
  assert.deepEqual(carrier.sourceEventSeqs, [3, 4])
  assert.deepEqual(carrier.data.source.deletedTurns, [1])
  const derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('first prompt'), false)
  assert.equal(derived.includes('second prompt'), true)
  const followUp = await post(harness, 'branch2', { sessionId: 's1', messageId: 'a2', index: 1 })
  assert.equal(followUp.status, 200)
})

test('deleting only a version with later messages promotes the child and merges remaining versions', async () => {
  const harness = createHarness({ events: fixtureEventsWithTail() })
  await post(harness, 'edit', { sessionId: 's1', messageId: 'a2', text: 'edited second answer' })
  appendConversationTurn(harness.sourceSession, {
    turn: 4,
    userId: 'u4',
    prompt: 'fourth prompt',
    assistantId: 'a4',
    answer: 'fourth answer',
  })
  const linked = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a2', index: 2,
  })
  assert.equal(linked.status, 200)
  assert.equal(harness.records.size, 4)
  const targetBefore = harness.records.get('s1:9')
  assert.equal(targetBefore.branch1s[0].branch2s.length, 2)
  const originalAnswer = targetBefore.branch1s[0].branch2s[0].id
  const editedAnswer = targetBefore.branch1s[0].branch2s[1].id
  assert.equal([...harness.records.values()].some(record => (
    record.userMessageId === 'u4' && record.parentBranch2Id === editedAnswer
  )), true)
  assert.equal([...harness.records.values()].some(record => (
    record.parentBranch2Id === originalAnswer
  )), true)

  const result = await post(harness, 'delete', { sessionId: 's1', turn: targetBefore.turn, mode: 'only' })
  assert.equal(result.status, 200)
  assert.equal(result.json.reparented, true)
  assert.equal(result.json.merged, true)
  assert.equal(result.json.questionRemoved, false)
  assert.equal(harness.records.size, 3)
  assert.equal([...harness.records.values()].some(record => record.userMessageId === 'u2'), false)
  const first = [...harness.records.values()].find(record => record.userMessageId === 'u1')
  const moved = [...harness.records.values()].find(record => record.userMessageId === 'u4')
  assert.ok(moved)
  assert.equal(moved.parentBranch2Id, activeBranch1Of(first).activeBranch2Id)
  assert.deepEqual(moved.branch1s.map(branch1 => branch1.text), [
    'second prompt',
    'fourth prompt',
  ])
  assert.equal(moved.activeBranch1Id, moved.branch1s[1].id)
  const mergedQuestion = moved.branch1s.find(branch1 => branch1.text === 'second prompt')
  assert.deepEqual(mergedQuestion.branch2s.map(branch2 => branch2.text), ['second answer'])
  const originalChild = [...harness.records.values()].find(record => record.userMessageId === 'u3')
  assert.ok(originalChild)
  assert.equal(originalChild.parentBranch2Id, originalAnswer)
  const state = await getState(harness, 's1')
  assert.deepEqual(Object.keys(state.json.messages).sort(), ['a1', 'a4', 'u1', 'u4'])
  assert.deepEqual(state.json.messages.u4.branch1, { index: 2, total: 2 })
  assert.equal(state.json.hiddenTurns.includes(targetBefore.turn), true)
  const derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('fourth prompt'), true)
  assert.equal(derived.includes('second prompt'), false)
  const carrier = harness.sourceSession.events.at(-1)
  assert.equal(carrier.data.source.kind, SOURCE_KIND)
  assert.deepEqual(carrier.surfaceOp, {
    op: 'replace', startSeq: targetBefore.userSeq, endSeq: targetBefore.assistantSeq,
  })
  assert.deepEqual(carrier.data.source.deletedTurns, [targetBefore.turn])
  const followUp = await post(harness, 'branch2', { sessionId: 's1', messageId: 'a4', index: 1 })
  assert.equal(followUp.status, 200)
})

test('deleting the current version and its descendants keeps sibling versions and switches', async () => {
  const harness = createHarness({ events: fixtureEventsWithTail() })
  await post(harness, 'edit', { sessionId: 's1', messageId: 'a2', text: 'edited second answer' })
  const original = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a2', index: 1,
  })
  assert.equal(original.status, 200)
  assert.equal(harness.records.size, 3)
  const targetBefore = harness.records.get('s1:9')
  const originalAnswer = targetBefore.branch1s[0].branch2s[0].id
  const editedAnswer = targetBefore.branch1s[0].branch2s[1].id
  assert.equal(activeBranch1Of(targetBefore).activeBranch2Id, originalAnswer)
  const copiedThird = [...harness.records.values()].find(record => (
    record.parentBranch2Id === originalAnswer
  ))
  assert.ok(copiedThird)

  const result = await post(harness, 'delete', { sessionId: 's1', turn: targetBefore.turn, mode: 'subtree' })
  assert.equal(result.status, 200)
  assert.equal(result.json.mode, 'subtree')
  assert.equal(result.json.merged, false)
  assert.equal(result.json.reparented, false)
  assert.equal(result.json.questionRemoved, false)
  const targetAfter = harness.records.get('s1:9')
  assert.ok(targetAfter)
  assert.equal(activeBranch1Of(targetAfter).branch2s.length, 1)
  assert.equal(activeBranch1Of(targetAfter).activeBranch2Id, editedAnswer)
  assert.equal(activeBranch1Of(targetAfter).branch2s[0].text, 'edited second answer')
  assert.equal([...harness.records.values()].some(record => record.id === copiedThird.id), false)
  assert.equal(harness.records.size, 2)
  const state = await getState(harness, 's1')
  assert.equal(Object.values(state.json.messages).some(message => (
    message.role === 'assistant' && message.text === 'edited second answer'
  )), true)
  assert.equal(Object.values(state.json.messages).some(message => message.text === 'third prompt'), false)
  const derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('edited second answer'), true)
  assert.equal(derived.includes('third prompt'), false)
  assert.equal(harness.sourceSession.deriveMessages().some(message => (
    message.content?.[0]?.text === 'second answer'
  )), false)
})

test('deleting the root with the subtree mode clears the whole branch tree', async () => {
  const harness = createHarness({ events: fixtureEventsWithTail() })
  const result = await post(harness, 'delete', { sessionId: 's1', turn: 1, mode: 'subtree' })
  assert.equal(result.status, 200)
  assert.equal(result.json.questionRemoved, true)
  assert.deepEqual(result.json.hiddenTurns, [1, 2, 3])
  assert.equal(harness.records.size, 0)
  const state = await getState(harness, 's1')
  assert.deepEqual(state.json.messages, {})
})

test('deleting the second question version lets its first follow-up take that version slot', async () => {
  const harness = createHarness({ events: fixtureEventsWithTail() })
  await post(harness, 'edit', { sessionId: 's1', messageId: 'u2', text: 'edited second prompt' })
  appendConversationTurn(harness.sourceSession, {
    turn: 4,
    userId: 'u4',
    prompt: 'fourth prompt',
    assistantId: 'a4',
    answer: 'fourth answer',
  })
  await getState(harness, 's1')
  const before = [...harness.records.values()]
    .find(record => record.branch1s.some(branch1 => branch1.text === 'edited second prompt'))
  const child = [...harness.records.values()].find(record => record.userMessageId === 'u4')
  assert.ok(before)
  assert.ok(child)
  assert.equal(before.branch1s.length, 2)
  assert.equal(before.branch1s[1].text, 'edited second prompt')
  const deletedAnswer = before.branch1s[1].branch2s.find(branch2 => branch2.id === before.branch1s[1].activeBranch2Id)
  assert.equal(child.parentBranch2Id, deletedAnswer.id)

  const result = await post(harness, 'delete', { sessionId: 's1', turn: before.turn, mode: 'only' })
  assert.equal(result.status, 200)
  assert.equal(result.json.questionRemoved, true)
  assert.equal(result.json.merged, true)
  const moved = [...harness.records.values()].find(record => record.userMessageId === 'u4')
  assert.ok(moved)
  assert.deepEqual(moved.branch1s.map(branch1 => branch1.text), [
    'second prompt',
    'fourth prompt',
  ])
  assert.equal(moved.activeBranch1Id, moved.branch1s[1].id)
  const state = await getState(harness, 's1')
  assert.deepEqual(state.json.messages.u4.branch1, { index: 2, total: 2 })
})

test('deleting the active question version removes it only when it has no other answer version', async () => {
  const harness = createHarness({ events: fixtureEventsWithTail() })
  await post(harness, 'edit', { sessionId: 's1', messageId: 'u2', text: 'edited second prompt' })
  const targetBefore = harness.records.get('s1:9')
  assert.equal(targetBefore.branch1s.length, 2)
  const originalQuestion = targetBefore.branch1s[0].id
  const editedQuestion = activeBranch1Of(targetBefore).id
  assert.notEqual(originalQuestion, editedQuestion)
  const result = await post(harness, 'delete', { sessionId: 's1', turn: 2, mode: 'only' })
  assert.equal(result.status, 200)
  assert.equal(result.json.reparented, false)
  assert.equal(result.json.questionRemoved, true)
  const targetAfter = harness.records.get('s1:9')
  assert.equal(targetAfter.branch1s.length, 1)
  assert.equal(activeBranch1Of(targetAfter).id, originalQuestion)
  const state = await getState(harness, 's1')
  assert.equal(state.json.messages.u2.text, 'second prompt')
  assert.equal(state.json.messages.a2.text, 'second answer')
  assert.equal(Object.values(state.json.messages).some(message => message.text === 'third prompt'), true)
  const derived = JSON.stringify(harness.sourceSession.deriveMessages())
  assert.equal(derived.includes('second prompt'), true)
  assert.equal(derived.includes('edited second prompt'), false)
})

test('delete rejects unsupported modes', async () => {
  const harness = createHarness()
  const result = await post(harness, 'delete', { sessionId: 's1', turn: 2, mode: 'bogus' })
  assert.equal(result.status, 400)
  assert.equal(result.json.code, 'invalid')
})

test('a closed error turn without a reply becomes an unfinished version and can be deleted', async () => {
  const harness = createHarness({
    events: [
      ...fixtureEvents().slice(0, 7),
      event(7, 'turn/start', { turn: 2 }),
      event(8, 'step/start', { turn: 2, step: 1 }),
      event(9, 'user/message', {
        id: 'u2',
        role: 'user',
        content: [{ type: 'text', text: 'unanswered prompt' }],
        source: { kind: 'user' },
      }, { surfaceOp: 'append' }),
      event(10, 'step/end', { turn: 2, step: 1 }),
      event(11, 'turn/end', { turn: 2, reason: { kind: 'error' } }),
    ],
  })
  const before = await getState(harness, 's1')
  assert.equal(before.json.messages.u2.hasAnswer, true)
  assert.equal(before.json.messages.u2.answerVersionCount, 1)
  assert.equal(before.json.messages.u2.hostActions, false)
  assert.equal(before.json.messages.u2.unfinished, true)
  assert.equal(before.json.messages.u2.canEdit, true)
  assert.equal(before.json.messages.u2.canHide, true)
  assert.equal(before.json.messages.u2.canDelete, true)
  const result = await post(harness, 'delete', { sessionId: 's1', turn: 2, mode: 'only' })
  assert.equal(result.status, 200)
  assert.equal(result.json.promptOnly, false)
  assert.equal(result.json.questionRemoved, true)
  assert.equal(result.json.reparented, false)
  assert.equal(result.json.merged, false)
  assert.deepEqual(result.json.hiddenTurns, [2])
  assert.equal(harness.records.size, 1)
  const state = await getState(harness, 's1')
  assert.deepEqual(Object.keys(state.json.messages).sort(), ['a1', 'u1'])
  const carrier = harness.sourceSession.events.at(-1)
  assert.equal(carrier.data.source.kind, SOURCE_KIND)
  assert.deepEqual(carrier.surfaceOp, { op: 'replace', startSeq: 9, endSeq: 9 })
  assert.deepEqual(carrier.sourceEventSeqs, [9])
})

test('flush failures are reported on branch and delete responses', async () => {
  const harness = createHarness({ failFlush: true })
  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a2', text: 'changed answer',
  })
  assert.equal(edited.status, 200)
  assert.deepEqual(edited.json.warnings, ['branch-flush-failed'])
  const deleteHarness = createHarness({ failFlush: true })
  const deleted = await post(deleteHarness, 'delete', { sessionId: 's1', turn: 2, mode: 'only' })
  assert.equal(deleted.status, 200)
  assert.equal(deleted.json.flushed, false)
  assert.match(deleted.json.warning, /flush denied/)
  assert.deepEqual(deleted.json.hiddenTurns, [2])
})

test('busy, empty, side-session, and cross-origin requests are refused', async () => {
  const harness = createHarness()
  const agent = harness.agents.get('s1')
  agent.status = 'running'
  const busyEdit = await post(harness, 'edit', { sessionId: 's1', messageId: 'u1', text: 'x' })
  assert.equal(busyEdit.status, 409)
  assert.equal(busyEdit.json.code, 'busy')
  const busyState = await getState(harness, 's1')
  assert.equal(busyState.json.busy, true)
  agent.status = 'idle'

  const empty = await post(harness, 'edit', { sessionId: 's1', messageId: 'u1', text: '   ' })
  assert.equal(empty.status, 400)
  assert.equal(empty.json.code, 'empty')

  const badIndex = await post(harness, 'branch1', { sessionId: 's1', messageId: 'u1', index: 2 })
  assert.equal(badIndex.status, 400)
  assert.equal(badIndex.json.code, 'invalid-branch')

  const forbidden = await callRoute(harness, 'state', {
    method: 'GET',
    url: '/dsh-chatlike/state?sessionId=s1',
    host: 'example.test:8883',
  })
  assert.equal(forbidden.status, 403)
  assert.equal(forbidden.json.code, 'forbidden')

  const crossOrigin = await callRoute(harness, 'edit', {
    method: 'POST',
    url: '/dsh-chatlike/edit',
    body: { sessionId: 's1', messageId: 'u1', text: 'x' },
    origin: 'http://example.test:8883',
  })
  assert.equal(crossOrigin.status, 403)

  const sideSession = harness.makeSession(
    makeHeader('side-1', { origin: 'side', parentSession: 's1' }),
    harness.fixtureEvents(),
  )
  harness.makeAgent(sideSession)
  const sideEdit = await post(harness, 'edit', { sessionId: 'side-1', messageId: 'u1', text: 'x' })
  assert.equal(sideEdit.status, 403)
  assert.equal(sideEdit.json.code, 'unsupported')
  const sideState = await getState(harness, 'side-1')
  assert.equal(sideState.json.writable, false)
})

test('the plugin exposes its loopback route family and validates queries', async () => {
  const harness = createHarness()
  assert.deepEqual([...harness.routes.keys()].sort(), [
    '/dsh-chatlike/attachment',
    '/dsh-chatlike/branch1',
    '/dsh-chatlike/branch2',
    '/dsh-chatlike/continue',
    '/dsh-chatlike/continue-abort',
    '/dsh-chatlike/continue-progress',
    '/dsh-chatlike/continue-progress-stream',
    '/dsh-chatlike/deepseek-import',
    '/dsh-chatlike/deepseek-import-inspect',
    '/dsh-chatlike/deepseek-import-limits',
    '/dsh-chatlike/delete',
    '/dsh-chatlike/edit',
    '/dsh-chatlike/export-versions',
    '/dsh-chatlike/git-refs',
    '/dsh-chatlike/regenerate',
    '/dsh-chatlike/repair-sessions',
    '/dsh-chatlike/state',
    '/dsh-chatlike/tree',
    '/dsh-chatlike/tree-annotate',
    '/dsh-chatlike/tree-delete',
    '/dsh-chatlike/tree-select',
    '/dsh-chatlike/tree-visibility',
    '/dsh-chatlike/visibility',
    '/dsh-chatlike/workspace-repos',
  ])
  const noSession = await callRoute(harness, 'state', { method: 'GET', url: '/dsh-chatlike/state' })
  assert.equal(noSession.status, 400)
  assert.equal(noSession.json.code, 'invalid')
  const exportGet = await callRoute(harness, 'export-versions', {
    method: 'GET', url: '/dsh-chatlike/export-versions',
  })
  assert.equal(exportGet.status, 405)
  const repairGet = await callRoute(harness, 'repair-sessions', {
    method: 'GET', url: '/dsh-chatlike/repair-sessions',
  })
  assert.equal(repairGet.status, 405)
})

test('native regeneration journals its intent before masking and settles after completion', async () => {
  let release
  const gate = new Promise((resolve) => { release = resolve })
  const harness = createHarness({ native: true, nativeGate: gate })
  try {
    await getState(harness, 's1')
    const started = await post(harness, 'regenerate', {
      sessionId: 's1',
      messageId: 'a2',
    })
    assert.equal(started.status, 200)
    const pending = operationRecords(harness)
      .find(event => event.data?.phase === 'pending')
    assert.ok(pending)
    assert.equal(pending.data.version, OPERATION_VERSION)
    assert.equal(pending.data.sessionId, 's1')
    assert.equal(pending.data.operationId, pending.data.plan.operationId)
    assert.equal(pending.data.plan.sessionId, 's1')
    assert.equal(pending.data.plan.targetPromptSeq, 9)
    assert.equal(pending.data.plan.previousKey, 's1:9')
    const mask = harness.sourceSession.events.find(event => (
      event.type === 'user/message'
      && event.data?.source?.branchOperationId === pending.data.operationId
    ))
    assert.ok(mask)
    assert.ok(pending.seq < mask.seq)
    assert.equal(harness.sourceSession.events.some(event => (
      event.type === 'user/message'
      && event.data?.source?.rpcId === pending.data.plan.promptRequestId
    )), false)
    release()
    const finished = await waitForGeneration(harness, 's1')
    assert.equal(finished.json.generation.pending, false)
    assert.equal(finished.json.generation.error, undefined)
    const settled = operationRecords(harness).find(event => (
      event.data?.phase === 'settled'
      && event.data.operationId === pending.data.operationId
    ))
    assert.ok(settled)
    assert.equal(settled.data.sessionId, 's1')
    assert.equal(settled.data.outcome, 'committed')
  } finally {
    release()
  }
})

test('native regeneration does not mask the turn before its journal is durable', async () => {
  const harness = createHarness({ native: true, failFlush: true })
  const started = await post(harness, 'regenerate', {
    sessionId: 's1',
    messageId: 'a2',
  })
  assert.equal(started.status, 503)
  assert.equal(started.json.code, 'branch-record-failed')
  assert.equal(harness.nativeRequests.length, 0)
  assert.equal(harness.sourceSession.events.some(event => (
    event.type === 'user/message' && event.data?.source?.branchOperationId !== undefined
  )), false)
  assert.equal(harness.sourceSession.events.some(event => (
    event.type === 'user/message'
    && typeof event.data?.source?.rpcId === 'string'
    && event.data.source.rpcId !== undefined
  )), false)
})

test('a pending native operation without a mask only retires its journal', async () => {
  const setup = await setupNativeCrashHarnessWithPriorVersion()
  const plan = nativeCrashPlan(setup, {
    targetPromptMessageId: 'u2',
    targetAssistantMessageId: 'a2',
    operationId: 'op-no-mask',
    promptRequestId: 'req-no-mask',
  })
  await appendPendingNativeCrash(setup, plan)
  const restarted = restartFromHarness(setup)
  const state = await getState(restarted, 's1')
  assert.equal(state.status, 200)
  assert.equal(state.json.busy, false)
  const settled = operationRecords(restarted).find(event => (
    event.data?.phase === 'settled' && event.data.operationId === 'op-no-mask'
  ))
  assert.ok(settled)
  assert.equal(settled.data.outcome, 'aborted')
  assert.equal(restarted.sourceSession.events.some(event => (
    event.type === 'user/message' && event.data?.source?.branchOperationId === 'op-no-mask'
  )), false)
  const target = restarted.records.get(plan.previousKey)
  assert.ok(target)
  assert.equal(target.id, plan.previousKey)
  assert.equal(activeBranch1Of(target).branch2s.length, 2)
  assertUniqueBranchParents(restarted)
  await selectVisibleBranch1Noop(restarted, 'second prompt')
})

test('a recorded mask without a native prompt restores the old branch path', async () => {
  const setup = await setupNativeCrashHarnessWithPriorVersion()
  const plan = nativeCrashPlan(setup, {
    targetPromptMessageId: 'u2',
    targetAssistantMessageId: 'a2',
    operationId: 'op-mask-only',
    promptRequestId: 'req-mask-only',
  })
  await appendPendingNativeCrash(setup, plan)
  appendNativeCrashMask(setup, plan)
  const restarted = restartFromHarness(setup)
  const state = await getState(restarted, 's1')
  assert.equal(state.status, 200)
  const settled = operationRecords(restarted).find(event => (
    event.data?.phase === 'settled' && event.data.operationId === 'op-mask-only'
  ))
  assert.ok(settled)
  assert.equal(settled.data.outcome, 'rolled-back')
  assert.equal(restarted.records.has('s1:9'), false)
  const target = [...restarted.records.values()]
    .find(record => record.branch1s[0]?.text === 'second prompt')
  assert.ok(target)
  assert.notEqual(target.id, 's1:9')
  assert.equal(activeBranch1Of(target).branch2s.length, 2)
  assert.equal(activeBranch2Of(activeBranch1Of(target)).text, 'edited second answer')
  assert.equal(Object.hasOwn(state.json.messages, 'u2'), false)
  assertUniqueBranchParents(restarted)
  await selectVisibleBranch1Noop(restarted, 'second prompt')
})

test('an interrupted native attempt is recovered as an unfinished answer version', async () => {
  const setup = await setupNativeCrashHarnessWithPriorVersion()
  const plan = nativeCrashPlan(setup, {
    targetPromptMessageId: 'u2',
    targetAssistantMessageId: 'a2',
    operationId: 'op-interrupted',
    promptRequestId: 'req-interrupted',
  })
  await appendPendingNativeCrash(setup, plan)
  appendNativeCrashMask(setup, plan)
  const turn = appendNativeCrashTurn(setup, plan, { outcome: 'unfinished' })
  assert.equal(turn.promptId, 'u-native-recovery')
  const restarted = restartFromHarness(setup)
  const state = await getState(restarted, 's1')
  assert.equal(state.status, 200)
  const settled = operationRecords(restarted).find(event => (
    event.data?.phase === 'settled' && event.data.operationId === 'op-interrupted'
  ))
  assert.ok(settled)
  assert.equal(settled.data.outcome, 'unfinished')
  assert.equal(restarted.records.has('s1:9'), false)
  const recovered = recordForPromptMessage(restarted, 'u-native-recovery')
  assert.ok(recovered)
  assert.equal(recovered.id, `s1:${setup.sourceSession.events.find(event => (
    event.type === 'user/message' && event.data?.source?.rpcId === 'req-interrupted'
  )).seq}`)
  assert.equal(activeBranch1Of(recovered).text, 'second prompt')
  assert.equal(activeBranch1Of(recovered).branch2s.length, 3)
  assert.equal(activeBranch1Of(recovered).branch2s[2].kind, 'unfinished')
  assert.ok(recovered.assistantMessageId.startsWith(VIRTUAL_ANSWER_PREFIX))
  const tempInfo = state.json.messages['u-native-recovery']
  assert.ok(tempInfo)
  assert.equal(tempInfo.role, 'user')
  assert.equal(tempInfo.unfinished, true)
  assert.equal(tempInfo.hostActions, false)
  assert.equal(tempInfo.branch2.total, 3)
  assert.equal(tempInfo.canEdit, true)
  assertUniqueBranchParents(restarted)
  await selectVisibleBranch1Noop(restarted, 'second prompt')
})

test('a completed native attempt is recovered under its original branch question', async () => {
  const setup = await setupNativeCrashHarnessWithPriorVersion()
  const plan = nativeCrashPlan(setup, {
    targetPromptMessageId: 'u2',
    targetAssistantMessageId: 'a2',
    operationId: 'op-completed',
    promptRequestId: 'req-completed',
  })
  await appendPendingNativeCrash(setup, plan)
  appendNativeCrashMask(setup, plan)
  appendNativeCrashTurn(setup, plan, { outcome: 'success', answer: 'native recovered answer' })
  const restarted = restartFromHarness(setup)
  const state = await getState(restarted, 's1')
  assert.equal(state.status, 200)
  const settled = operationRecords(restarted).find(event => (
    event.data?.phase === 'settled' && event.data.operationId === 'op-completed'
  ))
  assert.ok(settled)
  assert.equal(settled.data.outcome, 'committed')
  assert.equal(restarted.records.has('s1:9'), false)
  const recovered = recordForPromptMessage(restarted, 'u-native-recovery')
  assert.ok(recovered)
  assert.equal(activeBranch1Of(recovered).branch2s.length, 3)
  assert.equal(activeBranch2Of(activeBranch1Of(recovered)).kind, 'regenerate')
  assert.equal(activeBranch2Of(activeBranch1Of(recovered)).text, 'native recovered answer')
  assert.equal(state.json.messages['u-native-recovery']?.branch2.total, 3)
  assert.equal(state.json.messages['a-native-recovery']?.role, 'assistant')
  assert.equal(state.json.messages['a-native-recovery']?.hostActions, true)
  assert.equal(state.json.messages['a-native-recovery']?.branch2.total, 3)
  assertUniqueBranchParents(restarted)
  await selectVisibleBranch1Noop(restarted, 'second prompt')
})

test('a completed native attempt with no usable body is rolled back', async () => {
  const setup = await setupNativeCrashHarnessWithPriorVersion()
  const plan = nativeCrashPlan(setup, {
    targetPromptMessageId: 'u2',
    targetAssistantMessageId: 'a2',
    operationId: 'op-invalid',
    promptRequestId: 'req-invalid',
  })
  await appendPendingNativeCrash(setup, plan)
  appendNativeCrashMask(setup, plan)
  appendNativeCrashTurn(setup, plan, { outcome: 'invalid' })
  const restarted = restartFromHarness(setup)
  const state = await getState(restarted, 's1')
  assert.equal(state.status, 200)
  const settled = operationRecords(restarted).find(event => (
    event.data?.phase === 'settled' && event.data.operationId === 'op-invalid'
  ))
  assert.ok(settled)
  assert.equal(settled.data.outcome, 'rolled-back')
  assert.equal(restarted.records.has('s1:9'), false)
  const target = [...restarted.records.values()]
    .find(record => record.branch1s[0]?.text === 'second prompt')
  assert.ok(target)
  assert.equal(activeBranch1Of(target).branch2s.length, 2)
  assert.equal(Object.hasOwn(state.json.messages, 'u-native-recovery'), false)
  assert.equal(Object.hasOwn(state.json.messages, 'a-native-recovery'), false)
  assertUniqueBranchParents(restarted)
  await selectVisibleBranch1Noop(restarted, 'second prompt')
})

test('edit-triggered native recovery replaces the new question version’s fallback reply', async () => {
  const setup = createHarness()
  await getState(setup, 's1')
  const edited = await post(setup, 'edit', {
    sessionId: 's1',
    messageId: 'u2',
    text: 'edited second prompt',
  })
  assert.equal(edited.status, 200)
  const previous = recordForPromptMessage(setup, 'u2')
  assert.ok(previous)
  const branch1 = activeBranch1Of(previous)
  assert.equal(branch1.text, 'edited second prompt')
  const plan = nativeCrashPlan(setup, {
    targetPromptMessageId: 'u2',
    targetAssistantMessageId: 'a2',
    operationId: 'op-edit-native',
    promptRequestId: 'req-edit-native',
    replaceBranch2: { branch1Id: branch1.id, branch2Id: branch1.branch2s[0].id },
  })
  assert.equal(plan.branch1Text, 'edited second prompt')
  await appendPendingNativeCrash(setup, plan)
  appendNativeCrashMask(setup, plan)
  appendNativeCrashTurn(setup, plan, {
    outcome: 'success',
    answer: 'native replacement',
  })
  const restarted = restartFromHarness(setup)
  const state = await getState(restarted, 's1')
  assert.equal(state.status, 200)
  const settled = operationRecords(restarted).find(event => (
    event.data?.phase === 'settled' && event.data.operationId === 'op-edit-native'
  ))
  assert.ok(settled)
  assert.equal(settled.data.outcome, 'committed')
  assert.equal(restarted.records.has('s1:9'), false)
  const recovered = recordForPromptMessage(restarted, 'u-native-recovery')
  assert.ok(recovered)
  assert.equal(recovered.branch1s.length, 2)
  const active = activeBranch1Of(recovered)
  assert.equal(active.text, 'edited second prompt')
  assert.equal(active.branch2s.length, 1)
  assert.equal(activeBranch2Of(active).kind, 'regenerate')
  assert.equal(activeBranch2Of(active).text, 'native replacement')
  const original = recovered.branch1s.find(entry => entry.text === 'second prompt')
  assert.ok(original)
  assert.equal(original.branch2s[0].text, 'second answer')
  const tempInfo = state.json.messages['u-native-recovery']
  assert.ok(tempInfo)
  assert.equal(tempInfo.text, 'edited second prompt')
  assert.equal(tempInfo.branch1.total, 2)
  assert.equal(tempInfo.branch2.total, 1)
  assertUniqueBranchParents(restarted)
  await selectVisibleBranch1Noop(restarted, 'edited second prompt')
})

test('an operation whose answer record was already committed settles without a duplicate branch2', async () => {
  const setup = await setupNativeCrashHarnessWithPriorVersion()
  const plan = nativeCrashPlan(setup, {
    targetPromptMessageId: 'u2',
    targetAssistantMessageId: 'a2',
    operationId: 'op-already-committed',
    promptRequestId: 'req-already-committed',
  })
  await appendPendingNativeCrash(setup, plan)
  appendNativeCrashMask(setup, plan)
  const turn = appendNativeCrashTurn(setup, plan, {
    outcome: 'success',
    answer: 'native recovered answer',
  })
  const events = setup.sourceSession.events
  const tempPrompt = events.find(event => (
    event.type === 'user/message' && event.data?.source?.rpcId === plan.promptRequestId
  ))
  const tempAssistant = events.find(event => (
    event.type === 'assistant/message' && event.data?.message?.id === turn.assistantId
  ))
  const index = indexEvents(events)
  const added = addBranch2(plan.previousExchange, {
    id: 'committed-native-branch2',
    text: 'native recovered answer',
    kind: 'regenerate',
    now: 1,
  })
  const committed = parseExchangeRecord({
    ...added,
    id: `s1:${tempPrompt.seq}`,
    turn: index.turnOf.get(tempPrompt.seq),
    userSeq: tempPrompt.seq,
    userMessageId: tempPrompt.data.id,
    assistantSeq: tempAssistant.seq,
    assistantMessageId: tempAssistant.data.message.id,
    updatedAt: 1,
  })
  setup.records.set(committed.id, committed)
  const restarted = restartFromHarness(setup)
  const state = await getState(restarted, 's1')
  assert.equal(state.status, 200)
  const settled = operationRecords(restarted).find(event => (
    event.data?.phase === 'settled' && event.data.operationId === 'op-already-committed'
  ))
  assert.ok(settled)
  assert.equal(settled.data.outcome, 'committed')
  assert.equal(restarted.records.has('s1:9'), false)
  const recovered = recordForPromptMessage(restarted, 'u-native-recovery')
  assert.ok(recovered)
  assert.equal(activeBranch1Of(recovered).branch2s.length, 3)
  assert.equal(state.json.messages['u-native-recovery']?.branch2.total, 3)
  assertUniqueBranchParents(restarted)
  await selectVisibleBranch1Noop(restarted, 'second prompt')
})

test('native rollback migrates a virtual target without creating a duplicate branch', async () => {
  const harness = createHarness({
    native: true,
    nativePromptFailure: true,
    events: fixtureEventsWithErrorAttempt(),
  })
  await getState(harness, 's1')
  const before = [...harness.records.values()].find(record => record.userMessageId === 'u3')
  assert.ok(before)
  assert.ok(before.assistantMessageId.startsWith(VIRTUAL_ANSWER_PREFIX))
  const result = await post(harness, 'regenerate', {
    sessionId: 's1',
    messageId: 'u3',
  })
  assert.equal(result.status, 200)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error.code, 'regenerate-failed')
  const targetEntry = Object.entries(finished.json.messages).find(([, message]) => (
    message.role === 'user' && message.text === 'error prompt'
  ))
  assert.ok(targetEntry)
  const [targetMessageId] = targetEntry
  const targetRecords = [...harness.records.values()].filter(record => (
    record.branch1s[0]?.text === 'error prompt'
  ))
  assert.equal(targetRecords.length, 1)
  assert.notEqual(targetRecords[0].userMessageId, 'u3')
  assert.equal(targetRecords[0].userMessageId, targetMessageId)
  assert.ok(targetRecords[0].assistantMessageId.startsWith(VIRTUAL_ANSWER_PREFIX))
  assert.equal(activeBranch1Of(targetRecords[0]).branch2s.length, 1)
  assert.equal(Object.hasOwn(finished.json.messages, 'u3'), false)
  assertUniqueBranchParents(harness)
  const settled = operationRecords(harness).filter(event => event.data?.phase === 'settled').at(-1)
  assert.ok(settled)
  assert.equal(settled.data.outcome, 'rolled-back')
  await selectVisibleBranch1Noop(harness, 'error prompt')
})

test('a recovered unfinished attempt keeps its unfinished outcome', async () => {
  const setup = await setupNativeCrashHarnessWithPriorVersion()
  const plan = nativeCrashPlan(setup, {
    targetPromptMessageId: 'u2',
    targetAssistantMessageId: 'a2',
    operationId: 'op-lost-unfinished-settlement',
    promptRequestId: 'req-lost-unfinished-settlement',
  })
  await appendPendingNativeCrash(setup, plan)
  appendNativeCrashMask(setup, plan)
  appendNativeCrashTurn(setup, plan, { outcome: 'interrupted' })
  const first = restartFromHarness(setup)
  const firstState = await getState(first, 's1')
  assert.equal(firstState.status, 200)
  const initial = recordForPromptMessage(first, 'u-native-recovery')
  assert.ok(initial)
  assert.equal(activeBranch2Of(activeBranch1Of(initial)).kind, 'unfinished')
  const initialVersions = activeBranch1Of(initial).branch2s.length
  const events = first.sourceSession.events.filter(event => !(
    event.type === OPERATION_RECORD_TYPE
    && event.data?.operationId === plan.operationId
    && event.data?.phase === 'settled'
  ))
  const second = createHarness({ events: structuredClone(events) })
  for (const [key, record] of first.records) {
    second.records.set(key, structuredClone(record))
  }
  const secondState = await getState(second, 's1')
  assert.equal(secondState.status, 200)
  const settled = operationRecords(second).find(event => (
    event.data?.operationId === plan.operationId && event.data?.phase === 'settled'
  ))
  assert.ok(settled)
  assert.equal(settled.data.outcome, 'unfinished')
  const recovered = recordForPromptMessage(second, 'u-native-recovery')
  assert.ok(recovered)
  assert.equal(activeBranch1Of(recovered).branch2s.length, initialVersions)
  assert.equal(activeBranch2Of(activeBranch1Of(recovered)).kind, 'unfinished')
  assert.equal(second.records.has('s1:9'), false)
  assertUniqueBranchParents(second)
})

test('a branch mutation recovers a pending native operation before mutating', async () => {
  const setup = await setupNativeCrashHarnessWithPriorVersion()
  const plan = nativeCrashPlan(setup, {
    targetPromptMessageId: 'u2',
    targetAssistantMessageId: 'a2',
    operationId: 'op-mutation-recovery',
    promptRequestId: 'req-mutation-recovery',
  })
  await appendPendingNativeCrash(setup, plan)
  appendNativeCrashMask(setup, plan)
  appendNativeCrashTurn(setup, plan, {
    outcome: 'success',
    answer: 'native recovered answer',
  })
  const restarted = restartFromHarness(setup)
  const selected = await post(restarted, 'branch1', {
    sessionId: 's1',
    messageId: 'u-native-recovery',
    index: 1,
  })
  assert.equal(selected.status, 200)
  assert.equal(selected.json.ok, true)
  const settled = operationRecords(restarted).find(event => (
    event.data?.phase === 'settled' && event.data.operationId === 'op-mutation-recovery'
  ))
  assert.ok(settled)
  assert.equal(settled.data.outcome, 'committed')
  assert.equal(restarted.records.has('s1:9'), false)
  const recovered = recordForPromptMessage(restarted, 'u-native-recovery')
  assert.ok(recovered)
  assert.equal(activeBranch1Of(recovered).branch2s.length, 3)
  assertUniqueBranchParents(restarted)
})

test('a malformed operation record without a mask is retired without blocking branches', async () => {
  const harness = createHarness()
  await getState(harness, 's1')
  await harness.runtime.appendOperation(harness.sourceSession, {
    version: OPERATION_VERSION,
    sessionId: 's1',
    operationId: 'op-malformed-no-carrier',
    phase: 'pending',
    startedAt: Date.now(),
    plan: null,
  })
  const restarted = restartFromHarness(harness)
  const state = await getState(restarted, 's1')
  assert.equal(state.status, 200)
  const settled = operationRecords(restarted).find(event => (
    event.data?.operationId === 'op-malformed-no-carrier' && event.data?.phase === 'settled'
  ))
  assert.ok(settled)
  assert.equal(settled.data.outcome, 'aborted')
  const noop = await post(restarted, 'branch1', {
    sessionId: 's1',
    messageId: 'u2',
    index: 1,
  })
  assert.equal(noop.status, 200)
})

test('a pending operation record owned by another session is ignored', async () => {
  const harness = createHarness()
  await getState(harness, 's1')
  const plan = nativeCrashPlan(harness, {
    targetPromptMessageId: 'u2',
    targetAssistantMessageId: 'a2',
    operationId: 'op-foreign-session',
    promptRequestId: 'req-foreign-session',
  })
  plan.sessionId = 'other-session'
  await appendPendingNativeCrash(harness, plan)
  const restarted = restartFromHarness(harness)
  const state = await getState(restarted, 's1')
  assert.equal(state.status, 200)
  assert.equal(operationRecords(restarted).some(event => (
    event.data?.operationId === 'op-foreign-session' && event.data?.phase === 'settled'
  )), false)
  const noop = await post(restarted, 'branch1', {
    sessionId: 's1',
    messageId: 'u2',
    index: 1,
  })
  assert.equal(noop.status, 200)
})

test('a settlement flush failure keeps the native operation pending and blocks new branch actions', async () => {
  const harness = createHarness({ native: true })
  await getState(harness, 's1')
  const originalFlush = harness.runtime.flush
  harness.runtime.flush = async (session) => {
    if (session.events.some(event => (
      event.type === OPERATION_RECORD_TYPE && event.data?.phase === 'settled'
    ))) {
      return { flushed: false, warning: 'simulated settlement flush failure' }
    }
    return originalFlush(session)
  }
  try {
    const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
    assert.equal(started.status, 200)
    const finished = await waitForGeneration(harness, 's1')
    assert.equal(finished.json.generation.pending, false)
    assert.equal(finished.json.generation.error, undefined)
    const operations = operationRecords(harness)
    assert.equal(operations.some(event => event.data?.phase === 'settled'), true)
    assert.equal(operations.at(-1)?.data?.phase, 'pending')
    assert.ok([...harness.records.values()].some(record => (
      record.userMessageId === 'u-native-1'
    )))

    const blocked = await post(harness, 'branch1', {
      sessionId: 's1',
      messageId: 'u-native-1',
      index: 1,
    })
    assert.equal(blocked.status, 409)
    assert.equal(blocked.json.code, 'recovery-pending')
    assert.equal(operationRecords(harness).at(-1)?.data?.phase, 'pending')
  } finally {
    harness.runtime.flush = originalFlush
  }
  const recovered = await getState(harness, 's1')
  assert.equal(recovered.status, 200)
  assert.equal(operationRecords(harness).at(-1)?.data?.phase, 'settled')
  const after = await post(harness, 'branch1', {
    sessionId: 's1',
    messageId: 'u-native-1',
    index: 1,
  })
  assert.equal(after.status, 200)
})

test('a failed retirement of the old exchange record is retried by recovery', async () => {
  const harness = createHarness({ native: true })
  await getState(harness, 's1')
  const originalDelete = harness.table.delete
  let failed = false
  harness.table.delete = async (key) => {
    if (!failed && key === 's1:9') {
      failed = true
      throw new Error('simulated old-record retirement failure')
    }
    return originalDelete(key)
  }
  try {
    const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
    assert.equal(started.status, 200)
    const finished = await waitForGeneration(harness, 's1')
    assert.equal(finished.json.generation.pending, false)
    assert.equal(failed, true)
    assert.equal(harness.records.has('s1:9'), false)
    assert.equal(operationRecords(harness).at(-1)?.data?.phase, 'settled')
    const target = [...harness.records.values()]
      .find(record => record.userMessageId === 'u-native-1')
    assert.ok(target)
    assert.equal(activeBranch1Of(target).branch2s.length, 2)
    assertUniqueBranchParents(harness)
    const noop = await post(harness, 'branch1', {
      sessionId: 's1',
      messageId: 'u-native-1',
      index: 1,
    })
    assert.equal(noop.status, 200)
  } finally {
    harness.table.delete = originalDelete
  }
})

test('a completed native rollback without its settlement is recognized and retired', async () => {
  const harness = createHarness({ native: true, nativePromptFailure: true })
  await getState(harness, 's1')
  const started = await post(harness, 'regenerate', {
    sessionId: 's1',
    messageId: 'a2',
  })
  assert.equal(started.status, 200)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error.code, 'regenerate-failed')
  const originalSettled = operationRecords(harness)
    .filter(event => event.data?.phase === 'settled')
    .at(-1)
  assert.ok(originalSettled)
  assert.equal(originalSettled.seq, harness.sourceSession.events.at(-1).seq)
  const restarted = createHarness({
    events: structuredClone(harness.sourceSession.events.slice(0, -1)),
  })
  for (const [key, record] of harness.records) {
    restarted.records.set(key, structuredClone(record))
  }
  const state = await getState(restarted, 's1')
  assert.equal(state.status, 200)
  const settled = operationRecords(restarted).filter(event => event.data?.phase === 'settled').at(-1)
  assert.ok(settled)
  assert.equal(settled.data.outcome, 'rolled-back')
  assert.equal(restarted.records.has('s1:9'), false)
  assertUniqueBranchParents(restarted)
  await selectVisibleBranch1Noop(restarted, 'second prompt')
})

test('a crash after rollback replays but before table migration is repaired', async () => {
  const harness = createHarness({ native: true, nativePromptFailure: true })
  await getState(harness, 's1')
  const originalPut = harness.table.put
  let capturedResolve
  const captured = new Promise((resolve) => { capturedResolve = resolve })
  let failed = false
  harness.table.put = async (key, value) => {
    const hasReplay = harness.sourceSession.events.some((item) => {
      const source = item.type === 'user/message'
        ? item.data?.source
        : item.type === 'assistant/message'
          ? item.data?.message?.source
          : undefined
      return typeof source?.branchReplayId === 'string'
    })
    if (!failed && hasReplay) {
      failed = true
      capturedResolve({
        events: structuredClone(harness.sourceSession.events),
        records: new Map([...harness.records].map(([recordKey, record]) => [
          recordKey,
          structuredClone(record),
        ])),
      })
      throw new Error('simulated branch store failure during rollback migration')
    }
    return originalPut(key, value)
  }
  const started = await post(harness, 'regenerate', {
    sessionId: 's1',
    messageId: 'a2',
  })
  assert.equal(started.status, 200)
  const crash = await captured
  assert.equal(crash.events.some(event => (
    event.type === OPERATION_RECORD_TYPE
    && event.data?.phase === 'pending'
    && event.data.operationId !== undefined
  )), true)
  assert.equal(crash.events.some(event => (
    event.type === OPERATION_RECORD_TYPE && event.data?.phase === 'settled'
  )), false)
  assert.equal(crash.events.some((item) => {
    const source = item.type === 'user/message'
      ? item.data?.source
      : item.type === 'assistant/message'
        ? item.data?.message?.source
        : undefined
    return typeof source?.branchReplayId === 'string'
  }), true)
  const restarted = createHarness({ events: crash.events })
  for (const [key, record] of crash.records) {
    restarted.records.set(key, structuredClone(record))
  }
  const state = await getState(restarted, 's1')
  assert.equal(state.status, 200)
  const settled = operationRecords(restarted)
    .filter(event => event.data?.phase === 'settled')
    .at(-1)
  assert.ok(settled)
  assert.equal(settled.data.outcome, 'rolled-back')
  assert.equal(restarted.records.has('s1:9'), false)
  const target = [...restarted.records.values()]
    .find(record => record.branch1s[0]?.text === 'second prompt')
  assert.ok(target)
  assertUniqueBranchParents(restarted)
  await selectVisibleBranch1Noop(restarted, 'second prompt')
})

test('a crash midway through a non-root rollback replay is rebuilt from the operation prefix', async () => {
  const harness = createHarness({ native: true, nativePromptFailure: true })
  await getState(harness, 's1')
  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a2', text: 'edited second answer',
  })
  assert.equal(edited.status, 200)
  const captured = capturePartialRollback(harness)
  const started = await post(harness, 'regenerate', {
    sessionId: 's1',
    messageId: 'a2',
  })
  assert.equal(started.status, 200)
  const crash = await captured
  assert.equal(crash.events.some(event => (
    event.type === OPERATION_RECORD_TYPE && event.data?.phase === 'rollback-replay-complete'
  )), false)
  assert.equal(crash.events.some((item) => {
    const source = item.type === 'user/message'
      ? item.data?.source
      : item.type === 'assistant/message'
        ? item.data?.message?.source
        : undefined
    return typeof source?.branchReplayId === 'string'
  }), true)
  const restarted = createHarness({ events: withInterruptedClosers(crash.events) })
  for (const [key, record] of crash.records) {
    restarted.records.set(key, structuredClone(record))
  }
  const state = await getState(restarted, 's1')
  assert.equal(state.status, 200)
  const settled = operationRecords(restarted).filter(event => event.data?.phase === 'settled').at(-1)
  assert.ok(settled)
  assert.equal(settled.data.outcome, 'rolled-back')
  assert.equal(operationRecords(restarted).some(event => (
    event.data?.phase === 'rollback-replay-complete'
  )), true)
  assert.equal(restarted.records.has('s1:9'), false)
  const targets = [...restarted.records.values()]
    .filter(record => record.branch1s[0]?.text === 'second prompt')
  assert.equal(targets.length, 1)
  assert.equal(activeBranch1Of(targets[0]).branch2s.length, 2)
  assert.equal(activeBranch2Of(activeBranch1Of(targets[0])).text, 'edited second answer')
  const surfaceTargets = Object.values(state.json.messages)
    .filter(message => message.role === 'user' && message.text === 'second prompt')
  assert.equal(surfaceTargets.length, 1)
  assertUniqueBranchParents(restarted)
  await selectVisibleBranch1Noop(restarted, 'second prompt')
})

test('a crash midway through a root rollback replay keeps the old root versions', async () => {
  const harness = createHarness({ native: true, nativePromptFailure: true })
  await getState(harness, 's1')
  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a1', text: 'edited first answer',
  })
  assert.equal(edited.status, 200)
  const captured = capturePartialRollback(harness)
  const started = await post(harness, 'regenerate', {
    sessionId: 's1',
    messageId: 'a1',
  })
  assert.equal(started.status, 200)
  const crash = await captured
  assert.equal(crash.events.some(event => (
    event.type === OPERATION_RECORD_TYPE && event.data?.phase === 'rollback-replay-complete'
  )), false)
  const restarted = createHarness({ events: withInterruptedClosers(crash.events) })
  for (const [key, record] of crash.records) {
    restarted.records.set(key, structuredClone(record))
  }
  const state = await getState(restarted, 's1')
  assert.equal(state.status, 200)
  const settled = operationRecords(restarted).filter(event => event.data?.phase === 'settled').at(-1)
  assert.ok(settled)
  assert.equal(settled.data.outcome, 'rolled-back')
  assert.equal(restarted.records.has('s1:3'), false)
  const root = [...restarted.records.values()]
    .find(record => record.branch1s[0]?.text === 'first prompt')
  assert.ok(root)
  assert.equal(root.parentBranch2Id, null)
  assert.equal(activeBranch1Of(root).branch2s.length, 2)
  assert.equal(activeBranch2Of(activeBranch1Of(root)).text, 'edited first answer')
  const retiredBranch2 = activeBranch1Of(root).branch2s
    .find(branch2 => branch2.id !== activeBranch2Of(activeBranch1Of(root)).id)
  assert.ok(retiredBranch2)
  const follower = [...restarted.records.values()]
    .find(record => record.branch1s[0]?.text === 'second prompt')
  assert.ok(follower)
  assert.equal(follower.parentBranch2Id, retiredBranch2.id)
  const prompts = Object.values(state.json.messages)
    .filter(message => message.role === 'user' && message.text === 'first prompt')
  assert.equal(prompts.length, 1)
  const laterPrompts = Object.values(state.json.messages)
    .filter(message => message.role === 'user' && message.text === 'second prompt')
  assert.equal(laterPrompts.length, 0)
  assertUniqueBranchParents(restarted)
  await selectVisibleBranch1Noop(restarted, 'first prompt')
})

test('a reply switch materializes the selected text, id, usage and branch timestamp', async () => {
  const harness = createHarness()
  const initial = await getState(harness, 's1');
  assert.equal(initial.json.messages.a2.createdAt, 10)
  const record = harness.records.get('s1:9')
  const summary = { uncachedInputTokens: 100, outputTokens: 20, totalTokens: 120 }
  const withUsage = structuredClone(record)
  activeBranch2Of(activeBranch1Of(withUsage)).usage = summary
  harness.records.set(record.id, withUsage)

  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a2', text: 'edited second answer',
  })
  assert.equal(edited.status, 200)
  const editedState = await getState(harness, 's1')
  const editedReply = Object.values(editedState.json.messages)
    .find(message => message.role === 'assistant' && message.text === 'edited second answer')
  assert.ok(editedReply)
  assert.notEqual(editedReply.createdAt, 10)

  const back = await post(harness, 'branch2', {
    sessionId: 's1', messageId: 'a2', index: 1,
  })
  assert.equal(back.status, 200)
  const activeReply = Object.entries(back.json.state.messages)
    .find(([, message]) => message.role === 'assistant' && message.text === 'second answer')
  assert.ok(activeReply)
  const [activeId, active] = activeReply
  assert.equal(activeId, 'a2')
  assert.equal(active.createdAt, 10)
  assert.equal(active.nativeText, 'second answer')

  const nodes = harness.sourceSession.surface.nodes
  const activeAssistantEvents = harness.sourceSession.events.filter(event => (
    event.type === 'assistant/message'
    && nodes.includes(event.seq)
    && event.data?.message?.id === activeId
  ))
  assert.equal(activeAssistantEvents.length, 1)
  const raw = activeAssistantEvents[0]
  assert.notEqual(raw.time, active.createdAt)
  assert.deepEqual(raw.data.message.content, [{ type: 'text', text: 'second answer' }])
  assert.deepEqual(raw.data.usage, {
    inputTokens: 100, outputTokens: 20, totalTokens: 120,
  })
  assert.equal(JSON.stringify(harness.sourceSession.deriveMessages()).includes('edited second answer'), false)
  assert.equal(back.json.state.supersededTurns.length > 0, true)
})

test('replaying a branch gives every visible prompt a fresh host message id', async () => {
  const harness = createHarness()
  const initial = await getState(harness, 's1');
  const firstUserId = Object.keys(initial.json.messages)
    .find(id => initial.json.messages[id].role === 'user' && initial.json.messages[id].turn === 1)
  assert.equal(firstUserId, 'u1')

  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a1', text: 'edited first answer',
  })
  assert.equal(edited.status, 200)
  const editedUser = Object.entries(edited.json.state.messages)
    .find(([, message]) => message.role === 'user')
  assert.equal(editedUser[1].text, 'first prompt')
  assert.notEqual(editedUser[0], firstUserId)
  const editedAssistantId = Object.keys(edited.json.state.messages)
    .find(id => edited.json.state.messages[id].role === 'assistant')

  const back = await post(harness, 'branch2', {
    sessionId: 's1', messageId: editedAssistantId, index: 1,
  })
  assert.equal(back.status, 200)
  const restoredUserId = Object.keys(back.json.state.messages)
    .find(id => back.json.state.messages[id].role === 'user')
  assert.notEqual(restoredUserId, firstUserId)
  assert.notEqual(restoredUserId, editedUser[0])
  assert.equal(back.json.state.messages[restoredUserId].text, 'first prompt')

  const promptIds = harness.sourceSession.events
    .filter(event => event.type === 'user/message' && event.data?.source?.kind === 'user')
    .map(event => event.data.id)
  assert.equal(new Set(promptIds).size, promptIds.length)
})

test('repair-sessions heals prompts left with duplicate message ids by an older replay', async () => {
  const events = fixtureEvents()
  events.find(item => item.seq === 9).data.id = 'u1'
  const harness = createHarness({ events })
  const unrepaired = await getState(harness, 's1')
  assert.equal(unrepaired.status, 200)
  assert.equal(Object.entries(unrepaired.json.messages)
    .filter(([, message]) => message.role === 'user').length, 1)
  const repair = await post(harness, 'repair-sessions', {})
  assert.equal(repair.status, 200, JSON.stringify(repair.json))
  assert.equal(repair.json.repaired, 1)
  const state = await getState(harness, 's1')
  assert.equal(state.status, 200)
  const prompts = Object.entries(state.json.messages)
    .filter(([, message]) => message.role === 'user')
  assert.equal(prompts.length, 2)
  assert.equal(new Set(prompts.map(([id]) => id)).size, 2)
  assert.deepEqual(prompts.map(([, message]) => message.text), ['first prompt', 'second prompt'])
  const promptUseCounts = new Map()
  for (const event of harness.sourceSession.events) {
    if (event.type !== 'user/message' || event.surfaceOp !== 'append') continue
    promptUseCounts.set(event.data.id, (promptUseCounts.get(event.data.id) ?? 0) + 1)
  }
  for (const [id] of prompts) assert.equal(promptUseCounts.get(id), 1)
})

test('a leaf snapshot rebuilds only its selected path without branch carriers', async () => {
  const harness = createHarness({ events: fixtureEventsWithTail() })
  await post(harness, 'edit', { sessionId: 's1', messageId: 'a2', text: 'edited second answer' })
  const record = harness.records.get('s1:9')
  const editedAnswer = record.branch1s[0].branch2s.find(branch2 => branch2.kind === 'edit')
  const snapshot = findLeafSnapshot(harness.sourceSession.events, editedAnswer.messageId)
  assert.ok(snapshot)
  const writes = buildCleanConversationWrites({
    events: harness.sourceSession.events,
    snapshot,
    startSeq: 0,
    baseTurn: 1,
    operationId: 'export-test',
  })
  assert.equal(writes.filter(write => write.type === 'turn/start').length, 2)
  assert.deepEqual(
    writes
      .filter(write => write.type === 'assistant/message')
      .map(write => write.data.message.content.filter(block => block.type === 'text').map(block => block.text).join('')),
    ['first answer', 'edited second answer'],
  )
  const serialized = JSON.stringify(writes)
  assert.equal(serialized.includes('third prompt'), false)
})

test('unloading Chatlike never creates exported conversations', async () => {
  const harness = createHarness({ events: fixtureEventsWithTail() })
  await getState(harness, 's1')
  await post(harness, 'edit', { sessionId: 's1', messageId: 'a1', text: 'edited first answer' })
  assert.equal(leafVersionPaths([...harness.records.values()]).length, 2)
  harness.ctx.emit('plugin-manager/operation', {
    phase: 'started', reason: 'remove', target: 'dsh-chatlike',
  })
  await harness.cleanups[0]()
  assert.equal(harness.createdSessions.length, 0)
})

test('repair-sessions is a no-op for a healthy conversation', async () => {
  const harness = createHarness()
  await getState(harness, 's1')
  const eventsBefore = harness.sourceSession.events.length
  const answer = await post(harness, 'repair-sessions', {})
  assert.equal(answer.status, 200, JSON.stringify(answer.json))
  assert.deepEqual(
    { checked: answer.json.checked, repaired: answer.json.repaired, skipped: answer.json.skipped },
    { checked: 1, repaired: 0, skipped: 0 },
  )
  assert.equal(harness.sourceSession.events.length, eventsBefore)
})

test('repair-sessions rewrites a stored corrupt log only when the manual route runs', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-chatlike-route-repair-'))
  try {
    const path = join(directory, 'session.v4.jsonl.zstd')
    const header = {
      type: 'session',
      version: 4,
      id: 's1',
      createdAt: 1,
      cwd: 'C:/work',
      isSeeded: false,
      delegationDepth: 0,
      agentPreset: 'standard',
    }
    const events = fixtureEventsWithToolTurn()
    events.push(
      event(9, 'turn/start', { turn: 2 }),
      event(10, 'step/start', { turn: 2, step: 1 }),
      event(11, 'tool/result', {
        turn: 1,
        step: 1,
        message: {
          id: 'orphan-result',
          role: 'tool',
          toolCallId: 'call-1',
          source: {
            kind: 'tool',
            callId: 'call-1',
            branchReplayBy: 'dsh-chatlike',
            branchReplayOriginalSeq: 5,
          },
          content: [{ type: 'text', text: 'orphan duplicate result' }],
        },
      }, { surfaceOp: 'append', sourceEventSeqs: [4] }),
      event(12, 'step/end', { turn: 2, step: 1 }),
      event(13, 'turn/end', { turn: 2, reason: { kind: 'completed' } }),
    )
    const bytes = Buffer.concat([
      zstdCompressSync(Buffer.from(`${JSON.stringify(header)}\n`)),
      zstdCompressSync(Buffer.from(`${events.map(item => JSON.stringify(item)).join('\n')}\n`)),
    ])
    await writeFile(path, bytes)

    const sessionPersistence = {
      async stat(id) {
        return id === 's1' ? { header, location: { kind: 'jsonl', path } } : undefined
      },
    }
    const harness = createHarness({ events: fixtureEventsWithToolTurn(), sessionPersistence })
    await getState(harness, 's1')
    harness.sessions.delete('s1')
    let resolves = 0
    const controller = harness.ctx.get('sessionController')
    controller.resolveAgent = async () => {
      resolves += 1
      if (resolves === 1) {
        return { error: { code: 'gateway/internal', message: 'corrupt stored log' } }
      }
      harness.sessions.set('s1', harness.sourceAgent.session)
      return { agent: harness.sourceAgent }
    }

    const repaired = await post(harness, 'repair-sessions', {})
    assert.equal(repaired.status, 200, JSON.stringify(repaired.json))
    assert.equal(repaired.json.repaired, 1)
    assert.equal(resolves, 2)
    const parsed = parseSessionLog(zstdDecompressSync(await readFile(path)).toString('utf8'), 's1')
    assert.equal(parsed.events[11].type, HEALED_REPLAY_RECORD_TYPE)
    assert.equal(parsed.events[11].ignorable, true)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('manual export creates every leaf version as a clean ordinary Session', async () => {
  const events = fixtureEventsWithTail()
  const prompt = events.find(item => item.type === 'user/message' && item.data.id === 'u2')
  prompt.data = {
    ...prompt.data,
    source: { kind: 'goal', goalId: 'goal-test', revision: 1, round: 1 },
    content: [{ type: 'text', text: '<goal_round>\nObjective: "finish the test"\nRound: 1/8' }],
  }
  const harness = createHarness({ events })
  await getState(harness, 's1')
  await post(harness, 'edit', { sessionId: 's1', messageId: 'a1', text: 'edited first answer' })
  const leafCount = leafVersionPaths([...harness.records.values()]).length
  assert.equal(leafCount, 2)
  const sourceEventsBefore = harness.sourceSession.events.length
  const answer = await post(harness, 'export-versions', {})
  assert.equal(answer.status, 200)
  assert.equal(answer.json.ok, true)
  assert.equal(answer.json.exported.length, leafCount)
  assert.equal(answer.json.skipped, 0)
  assert.equal(harness.createdSessions.length, leafCount)
  assert.equal(harness.sourceSession.events.length, sourceEventsBefore)
  const exportedSessions = harness.createdSessions
    .map(request => harness.sessions.get(request.sessionId))
  assert.equal(new Set(exportedSessions.map(session => session.title)).size, leafCount)
  for (const session of exportedSessions) {
    assert.equal(session.title.includes('版本 '), true)
    const exportedEvents = session.events
    assert.equal(exportedEvents.some(event => event.type.startsWith('plugin:dsh-chatlike/')), false)
    assert.equal(exportedEvents.some(event => event.surfaceOp?.op === 'replace'), false)
    assert.equal(exportedEvents.some(event => (
      event.type === 'user/message' && event.data?.source?.kind === 'goal'
    )), false)
  }
  assert.equal(exportedSessions.some(session => session.events.some(event => (
    event.type === 'user/message' && event.data?.source?.kind === 'dsh-chatlike:goal-replay'
  ))), true)
  assert.deepEqual(
    exportedSessions
      .map(session => session.events
        .filter(event => event.type === 'assistant/message')
        .map(event => event.data.message.content
          .filter(block => block.type === 'text').map(block => block.text).join('')))
      .sort((left, right) => left.length - right.length),
    [['edited first answer'], ['first answer', 'second answer', 'third answer']],
  )
})

test('manual export reports an empty result when no version history exists', async () => {
  const harness = createHarness()
  const answer = await post(harness, 'export-versions', {})
  assert.equal(answer.status, 200)
  assert.equal(answer.json.ok, true)
  assert.deepEqual(answer.json.exported, [])
  assert.equal(answer.json.skipped, 0)
  assert.equal(harness.createdSessions.length, 0)
})

test('Chatlike settings are validated volatile values with safe image-mapping defaults', () => {
  const selected = Config({})
  assert.equal(typeof selected.boldUi.get, 'function')
  assert.equal(selected.boldUi.get(), true)
  assert.equal(Config({ boldUi: false }).boldUi.get(), false)
  assert.throws(() => Config({ boldUi: 'yes' }))
  assert.equal(typeof selected.chatModeOnly.get, 'function')
  assert.equal(selected.chatModeOnly.get(), false)
  assert.equal(Config({ chatModeOnly: true }).chatModeOnly.get(), true)
  assert.throws(() => Config({ chatModeOnly: 'yes' }))
  assert.equal(typeof selected.confirmRegenerate.get, 'function')
  assert.equal(selected.confirmRegenerate.get(), false)
  assert.equal(Config({ confirmRegenerate: true }).confirmRegenerate.get(), true)
  assert.throws(() => Config({ confirmRegenerate: 'yes' }))
  assert.equal(typeof selected.confirmContinue.get, 'function')
  assert.equal(selected.confirmContinue.get(), true)
  assert.equal(Config({ confirmContinue: false }).confirmContinue.get(), false)
  assert.throws(() => Config({ confirmContinue: 'yes' }))
  assert.equal(typeof selected.switchAnimation.get, 'function')
  assert.equal(selected.switchAnimation.get(), true)
  assert.equal(Config({ switchAnimation: false }).switchAnimation.get(), false)
  assert.throws(() => Config({ switchAnimation: 'yes' }))
  assert.equal(typeof selected.streamAnimation.get, 'function')
  assert.equal(selected.streamAnimation.get(), true)
  assert.equal(Config({ streamAnimation: false }).streamAnimation.get(), false)
  assert.throws(() => Config({ streamAnimation: 'yes' }))
  assert.equal(typeof selected.quickButtons.get, 'function')
  assert.deepEqual(Array.from(selected.quickButtons.get()), [
    'editUser', 'editAssistant', 'regenerate', 'continue', 'hide', 'share', 'delete', 'viewInTree',
  ])
  assert.deepEqual(
    Array.from(Config({ quickButtons: ['editUser', 'viewInTree'] }).quickButtons.get()),
    ['editUser', 'viewInTree'],
  )
  assert.throws(() => Config({ quickButtons: 'edit' }))
  assert.throws(() => Config({ quickButtons: [1] }))
  assert.equal(typeof selected.quickButtonGitCommit.get, 'function')
  assert.equal(selected.quickButtonGitCommit.get(), true)
  assert.equal(Config({ quickButtonGitCommit: false }).quickButtonGitCommit.get(), false)
  assert.throws(() => Config({ quickButtonGitCommit: 'yes' }))
  assert.equal(typeof selected.assistantImageInsertionEnabled.get, 'function')
  assert.equal(selected.assistantImageInsertionEnabled.get(), false)
  assert.equal(Config({ assistantImageInsertionEnabled: true }).assistantImageInsertionEnabled.get(), true)
  assert.throws(() => Config({ assistantImageInsertionEnabled: 'yes' }))
  assert.equal(typeof selected.assistantImageTextEnabled.get, 'function')
  assert.equal(selected.assistantImageTextEnabled.get(), true)
  assert.equal(Config({ assistantImageTextEnabled: false }).assistantImageTextEnabled.get(), false)
  assert.throws(() => Config({ assistantImageTextEnabled: 'yes' }))
  assert.equal(selected.assistantImageText, undefined)
})

test('assistant image blocks can be added, restored, reused by reference, validated, and removed', async () => {
  const harness = createHarness()
  const attachments = harness.ctx.get('attachments')
  const admissions = []
  attachments.admitPromptContent = async (parts) => {
    admissions.push(structuredClone(parts))
    return parts.map((part, index) => ({
      type: 'image',
      attachment: {
        attachmentId: `assistant-image-${admissions.length}-${index}`,
        mediaType: part.mediaType,
        bytes: 3,
        width: 1,
        height: 1,
        ...(part.name === undefined ? {} : { name: part.name }),
      },
    }))
  }
  await getState(harness, 's1')
  const assistantIdOf = messages => Object.entries(messages)
    .find(([, message]) => message.role === 'assistant')?.[0]
  const admitted = [{
    type: 'image',
    mediaType: 'image/png',
    data: 'AQID',
    name: 'diagram.png',
  }]
  const added = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a1', text: 'with a picture', images: admitted,
  })
  assert.equal(added.status, 200)
  assert.deepEqual(admissions, [admitted])
  const imageAttachment = {
    attachmentId: 'assistant-image-1-0',
    mediaType: 'image/png',
    bytes: 3,
    width: 1,
    height: 1,
    name: 'diagram.png',
  }
  const withImage = [
    { type: 'reasoning', text: 'think' },
    { type: 'text', text: 'with a picture' },
    { type: 'image', attachment: imageAttachment },
  ]
  assert.deepEqual(added.json.state.messages.a1.content, withImage)
  const stored = [...harness.records.values()]
    .flatMap(record => record.branch1s.flatMap(branch1 => branch1.branch2s))
    .find(branch2 => branch2.text === 'with a picture')
  assert.deepEqual(stored.content, withImage)
  assert.deepEqual(
    harness.sourceSession.deriveMessages().find(message => message.role === 'assistant').content,
    withImage,
  )

  const original = await post(harness, 'branch2', {
    sessionId: 's1', messageId: assistantIdOf(added.json.state.messages), index: 1,
  })
  assert.equal(original.status, 200)
  assert.equal(original.json.state.messages.a1.content.some(block => block.type === 'image'), false)
  const restored = await post(harness, 'branch2', {
    sessionId: 's1', messageId: assistantIdOf(original.json.state.messages), index: 2,
  })
  assert.equal(restored.status, 200)
  assert.deepEqual(restored.json.state.messages.a1.content, withImage)

  const reused = await post(harness, 'edit', {
    sessionId: 's1', messageId: assistantIdOf(restored.json.state.messages), text: 'caption changed',
    images: [{ type: 'image', attachment: imageAttachment }],
  })
  assert.equal(reused.status, 200)
  assert.equal(admissions.length, 1)
  const captionContent = [
    { type: 'reasoning', text: 'think' },
    { type: 'text', text: 'caption changed' },
    { type: 'image', attachment: imageAttachment },
  ]
  assert.deepEqual(reused.json.state.messages.a1.content, captionContent)

  const beforeRejected = harness.sourceSession.events.length
  const forged = await post(harness, 'edit', {
    sessionId: 's1', messageId: assistantIdOf(reused.json.state.messages), text: 'must stay unchanged',
    images: [{ type: 'image', attachment: { ...imageAttachment, attachmentId: 'not-on-this-reply' } }],
  })
  assert.equal(forged.status, 400)
  assert.equal(forged.json.code, 'invalid')
  assert.equal(harness.sourceSession.events.length, beforeRejected)

  const removed = await post(harness, 'edit', {
    sessionId: 's1', messageId: assistantIdOf(reused.json.state.messages), text: 'caption changed', images: [],
  })
  assert.equal(removed.status, 200)
  assert.deepEqual(removed.json.state.messages.a1.content, [
    { type: 'reasoning', text: 'think' },
    { type: 'text', text: 'caption changed' },
  ])
  assert.equal(harness.sourceSession.deriveMessages().find(message => message.role === 'assistant')
    .content.some(block => block.type === 'image'), false)
})

test('ordered assistant blocks can place a new image between text and remain editable', async () => {
  const harness = createHarness()
  const attachments = harness.ctx.get('attachments')
  let admissions = 0
  attachments.admitPromptContent = async (parts) => {
    admissions += 1
    return parts.map((part, index) => ({
      type: 'image',
      attachment: {
        attachmentId: `ordered-image-${admissions}-${index}`, mediaType: part.mediaType,
        bytes: 3, width: 1, height: 1, ...(part.name === undefined ? {} : { name: part.name }),
      },
    }))
  }
  await getState(harness, 's1')
  const assistantIdOf = messages => Object.entries(messages)
    .find(([, message]) => message.role === 'assistant')?.[0]
  const first = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a1', text: 'before\n\nafter',
    blocks: [
      { type: 'text', text: 'before' },
      { type: 'image', mediaType: 'image/png', data: 'AQID', name: 'middle.png' },
      { type: 'text', text: 'after' },
    ],
  })
  assert.equal(first.status, 200)
  assert.equal(admissions, 1)
  const firstContent = first.json.state.messages.a1.content
  assert.deepEqual(firstContent.map(block => block.type), ['reasoning', 'text', 'image', 'text'])
  assert.equal(firstContent[1].text, 'before')
  assert.equal(firstContent[2].attachment.name, 'middle.png')
  assert.equal(firstContent[3].text, 'after')
  assert.equal(first.json.state.messages.a1.canEdit, true)
  assert.equal(first.json.state.messages.a1.canRegenerate, true)

  const id = assistantIdOf(first.json.state.messages)
  const attachment = firstContent[2].attachment
  const moved = await post(harness, 'edit', {
    sessionId: 's1', messageId: id, text: 'after\n\nbefore',
    blocks: [
      { type: 'text', text: 'after' },
      { type: 'image', attachment },
      { type: 'text', text: 'before' },
    ],
  })
  assert.equal(moved.status, 200)
  assert.equal(admissions, 1)
  assert.deepEqual(moved.json.state.messages.a1.content.map(block => block.type),
    ['reasoning', 'text', 'image', 'text'])
  assert.deepEqual(moved.json.state.messages.a1.content[1], { type: 'text', text: 'after' })
  assert.deepEqual(moved.json.state.messages.a1.content[3], { type: 'text', text: 'before' })

  const before = harness.sourceSession.events.length
  const forged = await post(harness, 'edit', {
    sessionId: 's1', messageId: id, text: 'nope',
    blocks: [{ type: 'text', text: 'nope' }, { type: 'image', attachment: { attachmentId: 'missing' } }],
  })
  assert.equal(forged.status, 400)
  assert.equal(forged.json.code, 'invalid')
  assert.equal(harness.sourceSession.events.length, before)
  const both = await post(harness, 'edit', {
    sessionId: 's1', messageId: id, text: 'nope', blocks: [{ type: 'text', text: 'nope' }], images: [],
  })
  assert.equal(both.status, 400)
  assert.equal(harness.sourceSession.events.length, before)
  const imageOnly = await post(harness, 'edit', {
    sessionId: 's1', messageId: id, text: '',
    blocks: [{ type: 'image', attachment }],
  })
  assert.equal(imageOnly.status, 400)
  assert.equal(imageOnly.json.code, 'empty')
  assert.equal(harness.sourceSession.events.length, before)

  const mapped = await post(harness, 'edit', {
    sessionId: 's1', messageId: id, text: 'after\n\nbefore',
    blocks: [
      { type: 'text', text: 'after' },
      { type: 'image', attachment },
      { type: 'text', text: 'before' },
      { type: 'image', attachment },
    ],
    imageTexts: ['  第一张说明  ', ''],
  })
  assert.equal(mapped.status, 200)
  const mappedId = Object.entries(mapped.json.state.messages)
    .find(([, message]) => message.role === 'assistant')[0]
  assert.deepEqual(mapped.json.state.messages[mappedId].imageTexts, ['第一张说明', ''])
  assert.deepEqual(mapped.json.state.messages[mappedId].content.map(block => block.type),
    ['reasoning', 'text', 'image', 'text', 'image'])
  const mappedBranch = [...harness.records.values()]
    .flatMap(record => record.branch1s.flatMap(branch1 => branch1.branch2s))
    .find(branch2 => branch2.messageId === mappedId && branch2.imageTexts !== undefined)
  assert.deepEqual(mappedBranch.imageTexts, ['第一张说明', ''])

  const textOnly = await post(harness, 'edit', {
    sessionId: 's1', messageId: mappedId, text: 'after edited\n\nbefore',
    blocks: [
      { type: 'text', text: 'after edited' },
      { type: 'image', attachment },
      { type: 'text', text: 'before' },
      { type: 'image', attachment },
    ],
  })
  assert.equal(textOnly.status, 200)
  const textOnlyId = Object.entries(textOnly.json.state.messages)
    .find(([, message]) => message.role === 'assistant')[0]
  assert.equal(textOnly.json.state.messages[textOnlyId].text, 'after edited\n\nbefore')
  assert.deepEqual(textOnly.json.state.messages[textOnlyId].imageTexts, ['第一张说明', ''])
  const beforeInvalidImageTexts = harness.sourceSession.events.length
  const invalidImageTexts = await post(harness, 'edit', {
    sessionId: 's1', messageId: textOnlyId, text: 'after\n\nbefore',
    blocks: [
      { type: 'text', text: 'after' },
      { type: 'image', attachment },
      { type: 'text', text: 'before' },
      { type: 'image', attachment },
    ],
    imageTexts: ['too-few'],
  })
  assert.equal(invalidImageTexts.status, 400)
  assert.equal(invalidImageTexts.json.code, 'invalid')
  assert.equal(harness.sourceSession.events.length, beforeInvalidImageTexts)
  const cleared = await post(harness, 'edit', {
    sessionId: 's1', messageId: textOnlyId, text: 'after\n\nbefore',
    blocks: [
      { type: 'text', text: 'after' },
      { type: 'image', attachment },
      { type: 'text', text: 'before' },
      { type: 'image', attachment },
    ],
    imageTexts: ['', '  '],
  })
  assert.equal(cleared.status, 200)
  const clearedId = Object.entries(cleared.json.state.messages)
    .find(([, message]) => message.role === 'assistant')[0]
  assert.equal(cleared.json.state.messages[clearedId].imageTexts, undefined)
  assert.deepEqual(cleared.json.state.messages[clearedId].content.map(block => block.type),
    ['reasoning', 'text', 'image', 'text', 'image'])
})

test('a continued reply with an inserted image remains regenerable', async () => {
  let calls = 0
  const harness = createHarness({
    llm: () => (async function* chunks() {
      calls += 1
      yield { type: 'text-delta', index: 0, text: calls === 1 ? ' continued' : 'regenerated answer' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  const attachments = harness.ctx.get('attachments')
  attachments.admitPromptContent = async (parts) => parts.map((part, index) => ({
    type: 'image',
    attachment: {
      attachmentId: `continued-image-${index}`, mediaType: part.mediaType,
      bytes: 3, width: 1, height: 1, ...(part.name === undefined ? {} : { name: part.name }),
    },
  }))
  await getState(harness, 's1')
  const first = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a1', text: 'before\n\nafter',
    blocks: [
      { type: 'text', text: 'before' },
      { type: 'image', mediaType: 'image/png', data: 'AQID', name: 'middle.png' },
      { type: 'text', text: 'after' },
    ],
  })
  assert.equal(first.status, 200)
  const id = Object.entries(first.json.state.messages)
    .find(([, message]) => message.role === 'assistant')?.[0]
  assert.ok(id)
  assert.equal(first.json.state.messages[id].canRegenerate, true)

  const started = await post(harness, 'continue', { sessionId: 's1', messageId: id })
  assert.equal(started.status, 200)
  assert.equal(started.json.ok, true)
  const continued = await waitForGeneration(harness, 's1')
  assert.equal(continued.json.generation.pending, false)
  assert.equal(continued.json.generation.error, undefined)
  assert.equal(continued.json.messages[id].text, 'before\n\nafter continued')
  assert.deepEqual(continued.json.messages[id].content.map(block => block.type),
    ['reasoning', 'text', 'image', 'text'])
  assert.equal(continued.json.messages[id].canRegenerate, true)

  const regenerated = await post(harness, 'regenerate', { sessionId: 's1', messageId: id })
  assert.equal(regenerated.status, 200)
  assert.equal(regenerated.json.ok, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages[id].text, 'regenerated answer')
  assert.deepEqual(finished.json.messages[id].content.map(block => block.type), ['reasoning', 'text'])
  assert.equal(finished.json.messages[id].canRegenerate, true)
  const record = harness.records.get('s1:3')
  assert.equal(record.branch1s[0].branch2s.at(-1).kind, 'regenerate')
})

test('DeepSeek prefix continuation maps assistant images to their own per-image text', async () => {
  const originalFetch = globalThis.fetch
  const requests = []
  const deepseekAuth = {
    async authorize() {
      return {
        kind: 'account',
        endpoint: 'https://api.deepseek.com/beta/chat/completions',
        headers: { authorization: 'Bearer test-token' },
      }
    },
  }
  const sse = [
    'data: {"choices":[{"index":0,"delta":{"role":"assistant","content":""},"finish_reason":null}]}\r\n\r\n',
    'data: {"choices":[{"index":0,"delta":{"content":"，继续"},"finish_reason":null}]}\r\n\r\n',
    'data: {"choices":[{"index":0,"delta":{"content":""},"finish_reason":"stop"}]}\r\n\r\n',
    'data: [DONE]\r\n\r\n',
  ].join('')
  globalThis.fetch = async (url, init) => {
    requests.push(JSON.parse(init.body))
    return new Response(sse, { status: 200, headers: { 'content-type': 'text/event-stream' } })
  }
  try {
    const harness = createHarness({ deepseekAuth })
    const attachments = harness.ctx.get('attachments')
    attachments.admitPromptContent = async parts => parts.map((part, index) => ({
      type: 'image',
      attachment: {
        attachmentId: `prefix-image-${index}`, mediaType: part.mediaType,
        bytes: 3, width: 1, height: 1, ...(part.name === undefined ? {} : { name: part.name }),
      },
    }))
    await getState(harness, 's1')
    const edited = await post(harness, 'edit', {
      sessionId: 's1', messageId: 'a1', text: 'before\n\nafter',
      blocks: [
        { type: 'text', text: 'before' },
        { type: 'image', mediaType: 'image/png', data: 'AQID', name: 'middle.png' },
        { type: 'text', text: 'after' },
      ],
      imageTexts: ['图里的说明'],
    })
    assert.equal(edited.status, 200)
    const id = Object.entries(edited.json.state.messages)
      .find(([, message]) => message.role === 'assistant')[0]
    harness.sourceSelection.provider = 'deepseek-account'
    harness.sourceSelection.model = 'deepseek-flash'
    harness.sourceSelection.reasoningEffort = 'high'
    const started = await post(harness, 'continue', { sessionId: 's1', messageId: id })
    assert.equal(started.status, 200, JSON.stringify(started.json))
    const finished = await waitForGeneration(harness, 's1')
    assert.equal(finished.json.generation.pending, false)
    assert.equal(finished.json.generation.error, undefined)
    assert.equal(finished.json.messages[id].text, 'before\n\nafter，继续')
    assert.deepEqual(finished.json.messages[id].content.map(block => block.type),
      ['reasoning', 'text', 'image', 'text'])
    assert.deepEqual(finished.json.messages[id].imageTexts, ['图里的说明'])
    assert.equal(requests.length, 1)
    const prefixMessage = requests[0].messages.at(-1)
    assert.equal(prefixMessage.role, 'assistant')
    assert.equal(prefixMessage.prefix, true)
    assert.equal(prefixMessage.content, 'before图里的说明after')
    assert.equal(prefixMessage.reasoning_content, 'think')
    assert.equal(harness.llmCalls.length, 0)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('DeepSeek model requests map assistant image blocks to [image] text without mutating history', () => {
  const harness = createHarness()
  const listeners = harness.operationListeners.get('llm/stream')
  assert.ok(Array.isArray(listeners) && listeners.length === 1)
  const userImage = { type: 'image', attachment: { attachmentId: 'user-image' } }
  const assistantImage = { type: 'image', attachment: { attachmentId: 'assistant-image' } }
  const messages = [
    { role: 'user', content: [{ type: 'text', text: 'question' }, userImage] },
    {
      role: 'assistant',
      content: [{ type: 'text', text: 'before' }, assistantImage, { type: 'text', text: 'after' }],
    },
  ]
  const before = structuredClone(messages)
  let nextCalls = 0
  const next = () => { nextCalls += 1; return (async function* () {})() }
  listeners[0]({ provider: 'deepseek-account', model: 'deepseek-flash', messages }, next)
  assert.equal(nextCalls, 0)
  assert.equal(harness.llmCalls.length, 1)
  const forwarded = harness.llmCalls[0]
  assert.equal(forwarded.provider, 'deepseek-account')
  assert.deepEqual(forwarded.messages[0], messages[0])
  assert.deepEqual(forwarded.messages[1].content, [
    { type: 'text', text: 'before' },
    { type: 'text', text: '[image]' },
    { type: 'text', text: 'after' },
  ])
  assert.deepEqual(messages, before)
  // Sanitized and non-DeepSeek requests pass straight through.
  let sanitizedNext = 0
  listeners[0](forwarded, () => { sanitizedNext += 1; return next() })
  assert.equal(sanitizedNext, 1)
  assert.equal(harness.llmCalls.length, 1)
  let otherNext = 0
  listeners[0]({ provider: 'other-provider', messages }, () => { otherNext += 1; return next() })
  assert.equal(otherNext, 1)
  assert.equal(harness.llmCalls.length, 1)

  // Path-switch bookkeeping is a zero-width user message on DSH's surface.
  // It must not reach any model, including non-DeepSeek providers.
  const carrier = {
    id: 'shadow-carrier',
    role: 'user',
    content: [{ type: 'text', text: '\u200b' }],
    source: { kind: 'plugin:dsh-chatlike/shadow', op: 'switch-path' },
  }
  let carrierNext = 0
  listeners[0]({
    provider: 'other-provider', messages: [messages[0], carrier, messages[1]],
  }, () => { carrierNext += 1; return next() })
  assert.equal(carrierNext, 0)
  assert.equal(harness.llmCalls.length, 2)
  assert.deepEqual(harness.llmCalls[1].messages, messages)

  let combinedNext = 0
  listeners[0]({
    provider: 'deepseek-account', messages: [messages[0], carrier, messages[1]],
  }, () => { combinedNext += 1; return next() })
  assert.equal(combinedNext, 0)
  assert.equal(harness.llmCalls.length, 3)
  assert.equal(harness.llmCalls[2].messages.length, 2)
  assert.deepEqual(harness.llmCalls[2].messages[1].content, forwarded.messages[1].content)
})

test('assistant image mapping uses per-image text for the matching reply and follows the live switch', async () => {
  let enabled = true
  const harness = createHarness({ config: { assistantImageTextEnabled: { get: () => enabled } } })
  const state = await getState(harness, 's1')
  const assistantId = Object.entries(state.json.messages)
    .find(([, message]) => message.role === 'assistant')[0]
  const branch2 = [...harness.records.values()]
    .flatMap(record => record.branch1s.flatMap(branch1 => branch1.branch2s))
    .find(candidate => candidate.messageId === assistantId)
  assert.ok(branch2)
  branch2.content = [
    { type: 'text', text: 'before' },
    { type: 'image', attachment: { attachmentId: 'first-image' } },
    { type: 'text', text: 'middle' },
    { type: 'image', attachment: { attachmentId: 'second-image' } },
    { type: 'image', attachment: { attachmentId: 'third-image' } },
  ]
  branch2.imageTexts = ['第一张', '', '  third  ']
  const messages = [
    { id: assistantId, role: 'assistant', content: structuredClone(branch2.content) },
    {
      id: 'another-assistant',
      role: 'assistant',
      content: [{ type: 'text', text: 'other' }, { type: 'image', attachment: { attachmentId: 'first-image' } }],
    },
  ]
  const before = structuredClone(messages)
  const listener = harness.operationListeners.get('llm/stream')[0]
  let nextCalls = 0
  const next = () => { nextCalls += 1; return (async function* () {})() }
  const consume = async (iterable) => {
    for await (const _chunk of iterable) { /* drain the request stream */ }
  }
  await consume(listener({
    provider: 'deepseek-account', model: 'deepseek-flash', sessionId: 's1', messages,
  }, next))
  assert.equal(harness.llmCalls.length, 1)
  assert.deepEqual(harness.llmCalls[0].messages[0].content.map(block => block.text),
    ['before', '第一张', 'middle', '[image]', 'third'])
  assert.deepEqual(harness.llmCalls[0].messages[1].content.map(block => block.text),
    ['other', '[image]'])
  assert.deepEqual(messages, before)
  enabled = false
  await consume(listener({
    provider: 'deepseek-account', model: 'deepseek-flash', sessionId: 's1', messages,
  }, next))
  assert.equal(nextCalls, 1)
  assert.equal(harness.llmCalls.length, 1)
})

test('state resumes branch-tree extension after compaction hides earlier surface turns', async () => {
  const harness = createHarness()
  const before = await getState(harness, 's1')
  assert.equal(before.status, 200)
  const initial = [...harness.records.values()].sort((left, right) => left.turn - right.turn)
  assert.deepEqual(initial.map(record => record.turn), [1, 2])
  const secondAnswerId = activeBranch2Of(activeBranch1Of(initial[1])).id
  const index = indexEvents(harness.sourceSession.events)
  const oldSurfaceSeqs = new Set(harness.sourceSession.surface.nodes.filter(seq => {
    const type = harness.sourceSession.events[seq]?.type
    return (type === 'user/message' || type === 'assistant/message') && index.turnOf.get(seq) === 1
  }))
  assert.ok(oldSurfaceSeqs.size >= 2)
  harness.sourceSession.surface.nodes = harness.sourceSession.surface.nodes.filter(seq => !oldSurfaceSeqs.has(seq))
  appendConversationTurn(harness.sourceSession, {
    turn: 3, userId: 'u3', assistantId: 'a3', prompt: 'third prompt', answer: 'third answer',
  })
  const after = await getState(harness, 's1')
  assert.equal(after.status, 200)
  const records = [...harness.records.values()].sort((left, right) => left.turn - right.turn)
  assert.deepEqual(records.map(record => record.turn), [1, 2, 3])
  assert.equal(records[2].parentBranch2Id, secondAnswerId)
})

test('state keeps turn ownership when compaction hides its prompt but leaves a steer message', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  await getState(harness, 's1')

  const session = harness.sourceSession
  const turn = 3
  session.append('turn/start', { turn })
  session.append('step/start', { turn, step: 1 })
  const originalPrompt = session.append('user/message', {
    id: 'u-steer-original',
    role: 'user',
    content: [{ type: 'text', text: 'original prompt before interjection' }],
    source: { kind: 'user' },
  }, { surfaceOp: 'append' })
  session.append('assistant/message', {
    turn,
    step: 1,
    message: {
      id: 'a-steer-first',
      role: 'assistant',
      content: [{ type: 'text', text: 'first answer before interjection' }],
      source: { kind: 'model' },
    },
    stream: [],
  }, { surfaceOp: 'append' })
  session.append('step/end', { turn, step: 1 })
  session.append('step/start', { turn, step: 2 })
  session.append('user/message', {
    id: 'u-steer-later',
    role: 'user',
    content: [{ type: 'text', text: 'steer prompt' }],
    source: { kind: 'user' },
  }, { surfaceOp: 'append' })
  session.append('assistant/message', {
    turn,
    step: 2,
    message: {
      id: 'a-steer-final',
      role: 'assistant',
      content: [{ type: 'text', text: 'steer final answer' }],
      source: { kind: 'model' },
    },
    stream: [],
  }, { surfaceOp: 'append' })
  session.append('step/end', { turn, step: 2 })
  const end = session.append('turn/end', { turn, reason: { kind: 'completed' } })
  harness.ctx.emit('session/event', session, end)
  for (let attempt = 0; attempt < 200; attempt += 1) {
    if ([...harness.lineageStores.exchanges.values()].filter(exchange => (
      exchange.sessionId === 's1'
    )).length === 3) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }

  session.append('user/message', {
    id: 'u-compaction-checkpoint',
    role: 'user',
    content: [{ type: 'text', text: 'compacted summary' }],
    source: { kind: 'compact-checkpoint' },
  }, {
    surfaceOp: { op: 'replace', startSeq: originalPrompt.seq, endSeq: originalPrompt.seq },
    sourceEventSeqs: [originalPrompt.seq],
  })
  harness.warnings.length = 0
  const state = await getState(harness, 's1')
  assert.equal(state.status, 200, state.body)
  assert.equal(state.json.busy, false)
  assert.deepEqual(harness.warnings.filter(line => line.includes('could not refresh branch anchors')), [])
  const messages = Object.values(state.json.messages)
  const steer = messages.find(message => message.role === 'user' && message.text === 'steer prompt')
  const answer = messages.find(message => (
    message.role === 'assistant' && message.text === 'steer final answer'
  ))
  assert.ok(steer)
  assert.ok(answer)
  assert.equal(steer.canEdit, false)
  assert.equal(steer.canHide, false)
  assert.equal(steer.canDelete, false)
  assert.equal(steer.canBranch, false)
  assert.equal(answer.canEdit, false)
  assert.equal(answer.canRegenerate, false)
  assert.equal(answer.canContinue, false)
  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200, tree.body)
  const third = tree.json.records.find(record => record.turn === 3)
  assert.ok(third)
  assert.equal(third.compressed, true)
  assert.equal(third.selectable, true)

  const blocked = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a-steer-final',
    text: 'should not create another prompt root',
  })
  assert.equal(blocked.status, 409, blocked.body)
  assert.equal(blocked.json.code, 'not-on-surface')

  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'later surfaces remain editable',
  })
  assert.equal(edited.status, 200, edited.body)
})

test('tree switches a compacted root back to its historical surface', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  await getState(harness, 's1')
  const session = harness.sourceSession
  const firstPrompt = session.events.find(event => (
    event.type === 'user/message' && event.data?.id === 'u1'
  ))
  assert.ok(firstPrompt)
  session.append('user/message', {
    id: 'u-root-compaction-checkpoint',
    role: 'user',
    content: [{ type: 'text', text: 'compacted root summary' }],
    source: { kind: 'compact-checkpoint' },
  }, {
    surfaceOp: { op: 'replace', startSeq: firstPrompt.seq, endSeq: firstPrompt.seq },
    sourceEventSeqs: [firstPrompt.seq],
  })
  harness.warnings.length = 0
  const state = await getState(harness, 's1')
  assert.equal(state.status, 200, state.body)
  assert.deepEqual(harness.warnings.filter(line => line.includes('could not refresh branch anchors')), [])
  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200, tree.body)
  const first = tree.json.records.find(record => record.turn === 1)
  const second = tree.json.records.find(record => record.turn === 2)
  assert.ok(first)
  assert.ok(second)
  assert.equal(first.compressed, true)
  assert.equal(first.selectable, false)
  assert.equal(second.selectable, false)
  const target = first.branch1s[0].branch2s[0]
  assert.ok(target)
  const switched = await post(harness, 'tree-select', { sessionId: 's1', branch2Id: target.id })
  assert.equal(switched.status, 200, switched.body)
  const afterSwitch = await getState(harness, 's1')
  assert.equal(afterSwitch.status, 200, afterSwitch.body)
  const restored = Object.values(afterSwitch.json.messages)
  assert.ok(restored.some(message => message.role === 'user' && message.text === 'first prompt'))
  assert.ok(restored.some(message => message.role === 'user' && message.text === 'second prompt'))
  assert.ok(restored.some(message => message.role === 'assistant' && message.text === 'second answer'))
})

test('tree switches a fully compacted branch to an empty surface', async () => {
  const harness = createHarness({ events: fixtureEventsWithErrorAttempt() })
  await getState(harness, 's1')
  const before = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(before.status, 200, before.body)
  const targetRecord = before.json.records.find(record => (
    record.branch1s.some(branch1 => branch1.text === 'error prompt')
  ))
  assert.ok(targetRecord)
  const target = targetRecord.branch1s
    .flatMap(branch1 => branch1.branch2s)
    .find(branch2 => branch2.unfinished === true)
  assert.ok(target)
  const firstPrompt = harness.sourceSession.events.find(event => (
    event.type === 'user/message' && event.data?.id === 'u1'
  ))
  assert.ok(firstPrompt)
  harness.sourceSession.append('user/message', {
    id: 'u-root-compaction-checkpoint',
    role: 'user',
    content: [{ type: 'text', text: 'compacted branch summary' }],
    source: { kind: 'compact-checkpoint' },
  }, {
    surfaceOp: { op: 'replace', startSeq: firstPrompt.seq, endSeq: firstPrompt.seq },
    sourceEventSeqs: [firstPrompt.seq],
  })
  await getState(harness, 's1')
  const switched = await post(harness, 'tree-select', { sessionId: 's1', branch2Id: target.id })
  assert.equal(switched.status, 200, switched.body)
  const after = await getState(harness, 's1')
  assert.equal(after.status, 200, after.body)
  const messages = Object.values(after.json.messages)
  assert.equal(messages.some(message => message.role === 'user' || message.role === 'assistant'), false)
  const treeAfter = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(treeAfter.status, 200, treeAfter.body)
})

test('a new turn after compaction continues from the visible reply instead of becoming a root', async () => {
  const harness = createHarness({ events: fixtureEventsWithTail() })
  tagBranchV2(harness)
  for (const turn of [1, 2, 3]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 3) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  const startSeq = harness.sourceSession.events.find(item => (
    item.type === 'user/message' && item.data?.id === 'u1'
  )).seq
  const endSeq = harness.sourceSession.events.find(item => (
    item.type === 'user/message' && item.data?.id === 'u3'
  )).seq
  const shadowed = harness.sourceSession.surface.nodes.filter(seq => seq >= startSeq && seq <= endSeq)
  harness.sourceSession.append('user/message', {
    id: 'checkpoint',
    role: 'user',
    content: [{ type: 'text', text: 'compacted checkpoint' }],
    source: { kind: 'compact-checkpoint' },
  }, {
    surfaceOp: { op: 'replace', startSeq, endSeq },
    sourceEventSeqs: shadowed,
  })
  let state = await getState(harness, 's1')
  assert.equal(state.status, 200, state.body)

  harness.sourceSession.append('turn/start', { turn: 4 })
  harness.sourceSession.append('step/start', { turn: 4, step: 1 })
  harness.sourceSession.append('user/message', {
    id: 'u4',
    role: 'user',
    content: [{ type: 'text', text: 'after compact' }],
    source: { kind: 'user' },
  }, { surfaceOp: 'append' })
  harness.sourceSession.append('assistant/message', {
    turn: 4,
    step: 1,
    message: {
      id: 'a4',
      role: 'assistant',
      content: [{ type: 'text', text: 'after compact answer' }],
      source: { kind: 'model', provider: 'p', model: 'm' },
    },
    stream: [],
  }, { surfaceOp: 'append' })
  harness.sourceSession.append('step/end', { turn: 4, step: 1 })
  const end4 = harness.sourceSession.append('turn/end', { turn: 4, reason: { kind: 'completed' } })

  // State maintenance can run before the turn/end capture listener.
  state = await getState(harness, 's1')
  assert.equal(state.status, 200, state.body)
  harness.ctx.emit('session/event', harness.sourceSession, end4)
  await new Promise(resolve => setTimeout(resolve, 10))
  const after = await getState(harness, 's1')
  assert.equal(after.status, 200, after.body)
  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200, tree.body)
  const turn3 = tree.json.records.find(record => record.turn === 3)
  const turn4 = tree.json.records.find(record => record.turn === 4)
  assert.ok(turn3)
  assert.ok(turn4)
  assert.equal(turn4.branch1s.length, 1)
  const turn3Branch2Ids = new Set(turn3.branch1s.flatMap(branch1 => (
    branch1.branch2s.map(branch2 => branch2.id)
  )))
  assert.ok(turn3Branch2Ids.has(turn4.parentBranch2Id))
})

test('tree annotations persist names and notes for prompt and reply versions', async () => {
  const harness = createHarness()
  await getState(harness, 's1')
  let tree = (await post(harness, 'tree', { sessionId: 's1' })).json
  const root = tree.records.find(record => record.parentBranch2Id === null)
  const prompt = root.branch1s[0]
  const reply = prompt.branch2s[0]
  const eventsBefore = harness.sourceSession.events.length
  const namedPrompt = await post(harness, 'tree-annotate', {
    sessionId: 's1', branch1Id: prompt.id, name: '  正式版  ', note: '第一行\n第二行',
  })
  assert.equal(namedPrompt.status, 200)
  assert.equal(namedPrompt.json.changed, true)
  assert.equal(namedPrompt.json.branch2Id, null)
  assert.equal(namedPrompt.json.name, '正式版')
  tree = (await post(harness, 'tree', { sessionId: 's1' })).json
  let annotatedPrompt = tree.records.find(record => record.parentBranch2Id === null).branch1s[0]
  assert.equal(annotatedPrompt.name, '正式版')
  assert.equal(annotatedPrompt.note, '第一行\n第二行')
  let state = await getState(harness, 's1')
  assert.equal(state.json.messages.u1.branch1.name, undefined)
  assert.equal(harness.sourceSession.events.length, eventsBefore)

  const namedReply = await post(harness, 'tree-annotate', {
    sessionId: 's1', branch1Id: prompt.id, branch2Id: reply.id, name: '常用回答', note: 'reply note',
  })
  assert.equal(namedReply.status, 200)
  assert.equal(namedReply.json.changed, true)
  tree = (await post(harness, 'tree', { sessionId: 's1' })).json
  const annotatedReply = tree.records.find(record => record.parentBranch2Id === null)
    .branch1s[0].branch2s.find(branch2 => branch2.id === reply.id)
  assert.equal(annotatedReply.name, '常用回答')
  assert.equal(annotatedReply.note, 'reply note')
  state = await getState(harness, 's1')
  assert.equal(state.json.messages.a1.branch2.name, undefined)
  assert.equal(harness.sourceSession.events.length, eventsBefore)

  const edited = await post(harness, 'edit', { sessionId: 's1', messageId: 'a1', text: 'alternate answer' })
  assert.equal(edited.status, 200)
  tree = (await post(harness, 'tree', { sessionId: 's1' })).json
  const branches = tree.records.find(record => record.parentBranch2Id === null).branch1s[0]
  assert.equal(branches.name, '正式版')
  assert.equal(branches.branch2s.find(branch2 => branch2.id === reply.id).name, '常用回答')
  assert.equal(branches.branch2s.find(branch2 => branch2.id !== reply.id).name, undefined)

  const switched = await post(harness, 'tree-select', { sessionId: 's1', branch2Id: reply.id })
  assert.equal(switched.status, 200)
  assert.equal(Object.values(switched.json.state.messages)
    .find(message => message.role === 'assistant').branch2.name, undefined)
  const unchanged = await post(harness, 'tree-annotate', {
    sessionId: 's1', branch1Id: prompt.id, name: '正式版', note: '第一行\n第二行',
  })
  assert.equal(unchanged.status, 200)
  assert.equal(unchanged.json.changed, false)
  const cleared = await post(harness, 'tree-annotate', {
    sessionId: 's1', branch1Id: prompt.id, name: '', note: '',
  })
  assert.equal(cleared.status, 200)
  assert.equal(cleared.json.changed, true)
  tree = (await post(harness, 'tree', { sessionId: 's1' })).json
  annotatedPrompt = tree.records.find(record => record.parentBranch2Id === null).branch1s[0]
  assert.equal(annotatedPrompt.name, undefined)
  assert.equal(annotatedPrompt.note, undefined)

  const tooLong = await post(harness, 'tree-annotate', {
    sessionId: 's1', branch1Id: prompt.id, name: 'x'.repeat(81), note: '',
  })
  assert.equal(tooLong.status, 400)
  const missing = await post(harness, 'tree-annotate', {
    sessionId: 's1', branch1Id: prompt.id, branch2Id: 'missing-reply', name: 'x', note: '',
  })
  assert.equal(missing.status, 404)
})

test('Git references bind arbitrary repositories and commits to reply versions', { skip: !hasGit }, async (t) => {
  const repoA = await createGitRefRepo(t)
  const repoB = await createGitRefRepo(t)
  await writeFile(join(repoA.repo, 'file.txt'), 'dirty after commit')
  assert.notEqual(gitIn(repoA.repo, ['status', '--porcelain']), '')
  const harness = createHarness()
  await getState(harness, 's1')
  let tree = (await post(harness, 'tree', { sessionId: 's1' })).json
  const root = tree.records.find(record => record.parentBranch2Id === null)
  const prompt = root.branch1s[0]
  const reply = prompt.branch2s[0]
  const eventsBefore = harness.sourceSession.events.length

  const linked = await post(harness, 'git-refs', {
    sessionId: 's1',
    branch2Id: reply.id,
    refs: [
      { repo: repoA.repo, commit: repoA.first, name: '  First  ', note: '  first note  ' },
      { id: 'chosen-ref-id', repo: repoA.repo, commit: repoA.second },
      { repo: repoB.repo, commit: repoB.first, name: 'Other repo' },
    ],
  })
  assert.equal(linked.status, 200)
  assert.equal(linked.json.changed, true)
  assert.equal(linked.json.branch2Id, reply.id)
  assert.equal(linked.json.gitRefs.length, 3)
  const first = linked.json.gitRefs[0]
  assert.equal(first.repo, resolve(repoA.repo))
  assert.equal(first.commit, repoA.first)
  assert.equal(first.subject, 'first commit')
  assert.equal(first.name, 'First')
  assert.equal(first.note, 'first note')
  assert.ok(Number.isFinite(first.committedAt))
  assert.equal(linked.json.gitRefs[1].id, 'chosen-ref-id')
  assert.equal(linked.json.gitRefs[1].commit, repoA.second)
  assert.equal(linked.json.gitRefs[2].repo, resolve(repoB.repo))
  assert.equal(linked.json.gitRefs[2].commit, repoB.first)
  assert.equal(linked.json.gitRefs[2].name, 'Other repo')
  assert.equal(harness.sourceSession.events.length, eventsBefore)

  const state = await getState(harness, 's1')
  assert.equal(state.json.messages.a1.gitRefs.length, 3)
  assert.equal(state.json.messages.a1.gitRefs[0].commit, repoA.first)
  assert.equal(state.json.messages.a1.branch2Id, reply.id)
  assert.equal(state.json.messages.u1.gitRefs, undefined)
  tree = (await post(harness, 'tree', { sessionId: 's1' })).json
  const treeReply = tree.records.find(record => record.parentBranch2Id === null)
    .branch1s[0].branch2s.find(branch2 => branch2.id === reply.id)
  assert.equal(treeReply.gitRefs.length, 3)

  const edited = await post(harness, 'edit', {
    sessionId: 's1', messageId: 'a1', text: 'alternate answer',
  })
  assert.equal(edited.status, 200)
  tree = (await post(harness, 'tree', { sessionId: 's1' })).json
  const afterEdit = tree.records.find(record => record.parentBranch2Id === null).branch1s[0].branch2s
  assert.equal(afterEdit.find(branch2 => branch2.id === reply.id).gitRefs.length, 3)
  assert.equal(afterEdit.find(branch2 => branch2.id !== reply.id).gitRefs, undefined)
  const switched = await post(harness, 'tree-select', { sessionId: 's1', branch2Id: reply.id })
  assert.equal(switched.status, 200)
  const activeReply = Object.values(switched.json.state.messages).find(message => message.role === 'assistant')
  assert.equal(activeReply.gitRefs.length, 3)
  assert.equal(activeReply.gitRefs[0].commit, repoA.first)
  assert.equal(activeReply.branch2Id, reply.id)
})

test('Git references support reply updates, clearing, and reject invalid commits', { skip: !hasGit }, async (t) => {
  const repo = await createGitRefRepo(t)
  const harness = createHarness()
  await getState(harness, 's1')
  let tree = (await post(harness, 'tree', { sessionId: 's1' })).json
  const root = tree.records.find(record => record.parentBranch2Id === null)
  const prompt = root.branch1s[0]
  const reply = prompt.branch2s[0]

  const added = await post(harness, 'git-refs', {
    sessionId: 's1',
    branch2Id: reply.id,
    refs: [{ repo: repo.repo, commit: repo.first.slice(0, 7), name: 'Base', note: 'base note' }],
  })
  assert.equal(added.status, 200)
  assert.equal(added.json.changed, true)
  assert.equal(added.json.branch2Id, reply.id)
  assert.equal(added.json.gitRefs.length, 1)
  const ref = added.json.gitRefs[0]
  assert.equal(ref.commit, repo.first)
  assert.equal(ref.subject, 'first commit')
  assert.equal(ref.repo, resolve(repo.repo))
  let state = await getState(harness, 's1')
  assert.equal(state.json.messages.a1.gitRefs[0].id, ref.id)
  assert.equal(state.json.messages.a1.branch2Id, reply.id)
  assert.equal(state.json.messages.u1.gitRefs, undefined)
  tree = (await post(harness, 'tree', { sessionId: 's1' })).json
  const treeBranch1 = tree.records.find(record => record.parentBranch2Id === null).branch1s[0]
  assert.equal(treeBranch1.gitRefs, undefined)
  assert.equal(treeBranch1.branch2s.find(branch2 => branch2.id === reply.id).gitRefs[0].name, 'Base')

  const updated = await post(harness, 'git-refs', {
    sessionId: 's1',
    branch2Id: reply.id,
    refs: [{ id: ref.id, repo: repo.repo, commit: repo.first.slice(0, 7), name: 'Updated', note: 'updated note' }],
  })
  assert.equal(updated.status, 200)
  assert.equal(updated.json.changed, true)
  assert.equal(updated.json.gitRefs[0].id, ref.id)
  assert.equal(updated.json.gitRefs[0].name, 'Updated')
  assert.equal(updated.json.gitRefs[0].note, 'updated note')

  const unchanged = await post(harness, 'git-refs', {
    sessionId: 's1',
    branch2Id: reply.id,
    refs: [{ id: ref.id, repo: repo.repo, commit: repo.first, name: 'Updated', note: 'updated note' }],
  })
  assert.equal(unchanged.status, 200)
  assert.equal(unchanged.json.changed, false)
  assert.equal(unchanged.json.gitRefs[0].id, ref.id)

  const badCommit = await post(harness, 'git-refs', {
    sessionId: 's1',
    branch2Id: reply.id,
    refs: [{ id: ref.id, repo: repo.repo, commit: 'f'.repeat(40), name: 'bad commit' }],
  })
  assert.equal(badCommit.status, 400)
  assert.equal(badCommit.json.code, 'invalid-git-reference')
  const badRepo = await post(harness, 'git-refs', {
    sessionId: 's1',
    branch2Id: reply.id,
    refs: [{ repo: join(repo.repo, 'missing-repo'), commit: repo.first }],
  })
  assert.equal(badRepo.status, 400)
  const duplicate = await post(harness, 'git-refs', {
    sessionId: 's1',
    branch2Id: reply.id,
    refs: [
      { id: 'duplicate-id', repo: repo.repo, commit: repo.first },
      { id: 'duplicate-id', repo: repo.repo, commit: repo.second },
    ],
  })
  assert.equal(duplicate.status, 400)
  state = await getState(harness, 's1')
  assert.equal(state.json.messages.a1.gitRefs.length, 1)
  assert.equal(state.json.messages.a1.gitRefs[0].name, 'Updated')
  assert.equal(state.json.messages.a1.gitRefs[0].commit, repo.first)

  const cleared = await post(harness, 'git-refs', { sessionId: 's1', branch2Id: reply.id, refs: [] })
  assert.equal(cleared.status, 200)
  assert.equal(cleared.json.changed, true)
  assert.deepEqual(cleared.json.gitRefs, [])
  state = await getState(harness, 's1')
  assert.equal('gitRefs' in state.json.messages.a1, false)
  tree = (await post(harness, 'tree', { sessionId: 's1' })).json
  const clearedBranch1 = tree.records.find(record => record.parentBranch2Id === null).branch1s[0]
  assert.equal('gitRefs' in clearedBranch1, false)
  assert.equal('gitRefs' in clearedBranch1.branch2s.find(branch2 => branch2.id === reply.id), false)

  const missing = await post(harness, 'git-refs', {
    sessionId: 's1', branch2Id: 'missing-reply', refs: [],
  })
  assert.equal(missing.status, 404)
})

test('workspace repository lookup suggests nested repos and tolerates a workspace without Git', { skip: !hasGit }, async (t) => {
  const workspace = await mkdtemp(join(tmpdir(), 'dsh-chatlike-git-workspace-'))
  const empty = await mkdtemp(join(tmpdir(), 'dsh-chatlike-no-git-'))
  t.after(async () => {
    await rm(workspace, { recursive: true, force: true })
    await rm(empty, { recursive: true, force: true })
  })
  const child = await createGitRefRepo(t, workspace)
  const harness = createHarness()
  harness.sourceSession.header.cwd = workspace

  const nested = await post(harness, 'workspace-repos', { sessionId: 's1' })
  assert.equal(nested.status, 200)
  assert.equal(nested.json.workspace, workspace)
  assert.deepEqual(nested.json.repos, [resolve(child.repo)])

  harness.sourceSession.header.cwd = child.repo
  const direct = await post(harness, 'workspace-repos', { sessionId: 's1' })
  assert.equal(direct.status, 200)
  assert.deepEqual(direct.json.repos, [resolve(child.repo)])

  harness.sourceSession.header.cwd = empty
  const none = await post(harness, 'workspace-repos', { sessionId: 's1' })
  assert.equal(none.status, 200)
  assert.deepEqual(none.json.repos, [])
})

test('ordinary turns are captured into the lineage store by raw event reference', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  const end1 = harness.sourceSession.events.find(item => item.type === 'turn/end' && item.data?.turn === 1)
  const end2 = harness.sourceSession.events.find(item => item.type === 'turn/end' && item.data?.turn === 2)
  harness.ctx.emit('session/event', harness.sourceSession, end1)
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1') !== undefined) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  const first = harness.lineageStores.sessions.get('s1')
  assert.ok(first)
  assert.equal(first.headReplyId, 'lineage_s1_turn_1_reply')
  assert.equal(first.nextSequence, 1)
  assert.equal(first.cursorSeq, 7)

  harness.ctx.emit('session/event', harness.sourceSession, end2)
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  const second = harness.lineageStores.sessions.get('s1')
  assert.equal(second.headReplyId, 'lineage_s1_turn_2_reply')
  assert.equal(second.nextSequence, 2)
  assert.equal(second.cursorSeq, 13)

  const firstPrompt = harness.lineageStores.prompts.get('lineage_s1_turn_1_prompt')
  const firstReply = harness.lineageStores.replies.get('lineage_s1_turn_1_reply')
  const secondReply = harness.lineageStores.replies.get('lineage_s1_turn_2_reply')
  assert.deepEqual(firstPrompt.source, { seq: 3, messageId: 'u1', turn: 1 })
  assert.deepEqual(firstReply.source, { seq: 4, messageId: 'a1', turn: 1 })
  assert.equal('text' in firstPrompt, false)
  assert.equal('content' in firstReply, false)
  const firstExchange = harness.lineageStores.exchanges.get('lineage_s1_turn_1_exchange')
  const secondExchange = harness.lineageStores.exchanges.get('lineage_s1_turn_2_exchange')
  assert.equal(firstExchange.parentReplyId, null)
  assert.equal(secondExchange.parentReplyId, 'lineage_s1_turn_1_reply')
  assert.equal(secondExchange.activePromptId, 'lineage_s1_turn_2_prompt')
  assert.deepEqual(secondExchange.activeReplyByPrompt, {
    'lineage_s1_turn_2_prompt': 'lineage_s1_turn_2_reply',
  })
  assert.equal(secondReply.exchangeId, 'lineage_s1_turn_2_exchange')
})

test('lineage captures a new edited reply version without copying content', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  const state = await getState(harness, 's1')
  assert.equal(state.status, 200)
  const { lineageStores } = harness
  const originalPromptId = 'lineage_s1_turn_2_prompt'
  const originalReplyId = 'lineage_s1_turn_2_reply'
  const originalReplies = [...lineageStores.replies.values()].filter(reply => (
    reply.exchangeId === 'lineage_s1_turn_2_exchange'
  ))
  assert.equal(originalReplies.length, 1)
  assert.equal(originalReplies[0].id, originalReplyId)
  assert.equal(
    [...lineageStores.links.values()].some(link => (
      link.kind === 'branch1' && link.promptId === originalPromptId
    )),
    true,
  )

  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'edited second answer',
  })
  assert.equal(edited.status, 200)
  const replies = [...lineageStores.replies.values()].filter(reply => (
    reply.exchangeId === 'lineage_s1_turn_2_exchange'
  ))
  assert.equal(replies.length, 2)
  const editedReply = replies.find(reply => reply.id !== originalReplyId)
  assert.ok(editedReply)
  assert.equal(editedReply.replyKind, 'edit')
  assert.equal(editedReply.promptId, originalPromptId)
  assert.equal('text' in editedReply, false)
  assert.equal('content' in editedReply, false)
  assert.equal(editedReply.source.messageId !== 'a2', true)
  const exchange = lineageStores.exchanges.get('lineage_s1_turn_2_exchange')
  assert.equal(exchange.activeReplyByPrompt[originalPromptId], editedReply.id)
  assert.equal(lineageStores.sessions.get('s1').headReplyId, editedReply.id)
})

test('tree reads lineage content from raw events and keeps legacy branch ids actionable', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  const initial = await getState(harness, 's1')
  assert.equal(initial.status, 200)
  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'edited second answer',
  })
  assert.equal(edited.status, 200)

  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200)
  const second = tree.json.records.find(record => (
    record.branch1s.some(branch1 => branch1.fullText === 'second prompt')
  ))
  assert.ok(second)
  assert.equal(second.active, true)
  const original = second.branch1s[0].branch2s.find(branch2 => branch2.fullText === 'second answer')
  const editedTree = second.branch1s[0].branch2s.find(branch2 => branch2.fullText === 'edited second answer')
  assert.ok(original)
  assert.ok(editedTree)
  assert.equal(original.active, false)
  assert.equal(editedTree.active, true)
  assert.equal(tree.json.records.some(record => record.branch1s.some(branch1 => (
    branch1.fullText === 'first prompt'
  ))), true)

  const switched = await post(harness, 'tree-select', {
    sessionId: 's1',
    branch2Id: original.id,
  })
  assert.equal(switched.status, 200)
  const after = await post(harness, 'tree', { sessionId: 's1' })
  const originalAfter = after.json.records
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .find(branch2 => branch2.id === original.id)
  assert.ok(originalAfter)
  assert.equal(originalAfter.active, true)
})

test('repair-sessions explicitly maps the legacy branch tree into lineage references', async () => {
  const harness = createHarness()
  await getState(harness, 's1')
  assert.equal(harness.lineageStores.sessions.get('s1'), undefined)
  const eventsBefore = harness.sourceSession.events.length
  const repaired = await post(harness, 'repair-sessions', {})
  assert.equal(repaired.status, 200)
  assert.equal(repaired.json.checked, 1)
  assert.equal(repaired.json.repaired, 0)
  assert.equal(repaired.json.lineageMapped, 1)
  assert.equal(harness.sourceSession.events.length, eventsBefore)

  const session = harness.lineageStores.sessions.get('s1')
  assert.ok(session)
  assert.ok(session.headReplyId)
  assert.equal(session.nextSequence, 2)
  const exchanges = [...harness.lineageStores.exchanges.values()]
    .filter(exchange => exchange.sessionId === 's1')
  const prompts = [...harness.lineageStores.prompts.values()]
    .filter(prompt => prompt.sessionId === 's1')
  const replies = [...harness.lineageStores.replies.values()]
    .filter(reply => reply.sessionId === 's1')
  assert.equal(exchanges.length, 2)
  assert.equal(prompts.length, 2)
  assert.equal(replies.length, 2)
  assert.equal(prompts.some(prompt => 'text' in prompt || 'content' in prompt), false)
  assert.equal(replies.some(reply => 'text' in reply || 'content' in reply), false)
  assert.equal([...harness.lineageStores.links.values()].some(link => link.kind === 'branch1'), true)
  assert.equal([...harness.lineageStores.links.values()].some(link => link.kind === 'branch2'), true)
  const headReply = replies.find(reply => reply.id === session.headReplyId)
  assert.ok(headReply)
  assert.equal(headReply.source.messageId, 'a2')
})

test('repair-sessions falls back to content anchors for legacy versions with no raw event', async () => {
  const harness = createHarness()
  await getState(harness, 's1')
  const record = [...harness.records.values()].find(candidate => (
    candidate.sessionId === 's1' && candidate.branch1s.some(branch1 => branch1.messageId === 'u2')
  ))
  assert.ok(record)
  const withOrphan = structuredClone(record)
  withOrphan.branch1s.push({
    id: 'branch1-anchor-fixture',
    text: 'orphan question',
    createdAt: Date.now(),
    messageId: 'u-anchor-fixture',
    activeBranch2Id: 'branch2-anchor-fixture',
    branch2s: [{
      id: 'branch2-anchor-fixture',
      kind: 'edit',
      text: 'orphan answer',
      content: [{ type: 'text', text: 'orphan answer' }],
      createdAt: Date.now(),
      messageId: 'a-anchor-fixture',
    }],
  })
  harness.records.set(record.id, parseExchangeRecord(withOrphan))
  const eventsBefore = harness.sourceSession.events.length
  const repaired = await post(harness, 'repair-sessions', {})
  assert.equal(repaired.status, 200)
  assert.equal(repaired.json.lineageMapped, 1)

  const anchors = harness.sourceSession.events.filter(event => (
    event.type === LINEAGE_CONTENT_RECORD_TYPE
  ))
  assert.equal(anchors.length, 2)
  assert.equal(harness.sourceSession.events.length, eventsBefore + 2)
  const parsedAnchors = anchors.map(event => parseLineageContentAnchor(event.data))
  assert.ok(parsedAnchors.some(anchor => anchor.role === 'user' && anchor.messageId === 'u-anchor-fixture'))
  assert.ok(parsedAnchors.some(anchor => anchor.role === 'assistant' && anchor.messageId === 'a-anchor-fixture'))
  assert.equal(anchors.every(event => event.ignorable === true && event.surfaceOp === undefined), true)

  const prompt = [...harness.lineageStores.prompts.values()].find(item => (
    item.sessionId === 's1' && item.source.messageId === 'u-anchor-fixture'
  ))
  const reply = [...harness.lineageStores.replies.values()].find(item => (
    item.sessionId === 's1' && item.source.messageId === 'a-anchor-fixture'
  ))
  assert.ok(prompt)
  assert.ok(reply)
  assert.equal('text' in prompt, false)
  assert.equal('content' in prompt, false)
  assert.equal('text' in reply, false)
  assert.equal('content' in reply, false)
  const userAnchor = parsedAnchors.find(anchor => anchor.role === 'user' && anchor.messageId === 'u-anchor-fixture')
  const assistantAnchor = parsedAnchors.find(anchor => anchor.role === 'assistant' && anchor.messageId === 'a-anchor-fixture')
  assert.equal(prompt.source.seq, anchors.find(event => event.data.messageId === 'u-anchor-fixture').seq)
  assert.equal(reply.source.seq, anchors.find(event => event.data.messageId === 'a-anchor-fixture').seq)
  assert.equal(userAnchor.content.filter(block => block.type === 'text').map(block => block.text).join(''), 'orphan question')
  assert.equal(assistantAnchor.content.filter(block => block.type === 'text').map(block => block.text).join(''), 'orphan answer')

  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200)
  const orphanPrompt = tree.json.records
    .flatMap(item => item.branch1s)
    .find(branch1 => branch1.fullText === 'orphan question')
  assert.ok(orphanPrompt)
  assert.equal(orphanPrompt.branch2s.some(branch2 => branch2.fullText === 'orphan answer'), true)
})

test('tree annotation and visibility changes are mirrored into lineage metadata', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  await getState(harness, 's1')
  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'edited second answer',
  })
  assert.equal(edited.status, 200)
  const before = await post(harness, 'tree', { sessionId: 's1' })
  const secondRecord = before.json.records.find(record => (
    record.branch1s.some(branch1 => branch1.fullText === 'second prompt')
  ))
  const branch1 = secondRecord.branch1s.find(item => item.fullText === 'second prompt')
  const original = branch1.branch2s.find(item => item.fullText === 'second answer')
  assert.ok(original)

  const hidden = await post(harness, 'tree-visibility', {
    sessionId: 's1',
    branch2Id: original.id,
    hidden: true,
  })
  assert.equal(hidden.status, 200)
  const annotated = await post(harness, 'tree-annotate', {
    sessionId: 's1',
    branch1Id: branch1.id,
    branch2Id: original.id,
    name: 'kept reply',
    note: 'hidden but retained',
  })
  assert.equal(annotated.status, 200)
  const after = await post(harness, 'tree', { sessionId: 's1' })
  const updated = after.json.records
    .flatMap(record => record.branch1s)
    .flatMap(item => item.branch2s)
    .find(item => item.id === original.id)
  assert.ok(updated)
  assert.equal(updated.hidden, true)
  assert.equal(updated.name, 'kept reply')
  assert.equal(updated.note, 'hidden but retained')
  const link = [...harness.lineageStores.links.values()].find(candidate => (
    candidate.kind === 'branch2' && candidate.legacyId === original.id
  ))
  assert.ok(link)
  const reply = harness.lineageStores.replies.get(link.replyId)
  assert.equal(reply.hidden, true)
  assert.equal(reply.name, 'kept reply')
  assert.equal(reply.note, 'hidden but retained')
})

test('deleting a replied version removes its lineage node and keeps the surviving version', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  await getState(harness, 's1')
  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'edited second answer',
  })
  assert.equal(edited.status, 200)
  const before = await post(harness, 'tree', { sessionId: 's1' })
  const secondRecord = before.json.records.find(record => (
    record.branch1s.some(branch1 => branch1.fullText === 'second prompt')
  ))
  const branch1 = secondRecord.branch1s.find(item => item.fullText === 'second prompt')
  const original = branch1.branch2s.find(item => item.fullText === 'second answer')
  const editedReply = branch1.branch2s.find(item => item.fullText === 'edited second answer')
  assert.ok(original)
  assert.ok(editedReply)

  const removed = await post(harness, 'tree-delete', {
    sessionId: 's1',
    branch2Id: original.id,
    mode: 'only',
  })
  assert.equal(removed.status, 200)
  const after = await post(harness, 'tree', { sessionId: 's1' })
  const remaining = after.json.records
    .flatMap(record => record.branch1s)
    .flatMap(item => item.branch2s)
  assert.equal(remaining.some(item => item.id === original.id), false)
  assert.equal(remaining.some(item => item.id === editedReply.id), true)
  const links = [...harness.lineageStores.links.values()]
  assert.equal(links.some(link => link.kind === 'branch2' && link.legacyId === original.id), false)
  assert.equal(links.some(link => link.kind === 'branch2' && link.legacyId === editedReply.id), true)
  const replies = [...harness.lineageStores.replies.values()]
    .filter(reply => reply.sessionId === 's1')
  assert.equal(replies.some(reply => reply.replyKind === 'edit'), true)
  assert.equal(replies.some(reply => reply.source.messageId === 'a2' && reply.replyKind === 'original'), false)
})

test('deleting a turn reattaches its child and removes the deleted lineage exchange', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  await getState(harness, 's1')
  const removed = await post(harness, 'delete', {
    sessionId: 's1',
    turn: 1,
    mode: 'only',
  })
  assert.equal(removed.status, 200)
  const lineageState = harness.lineageStores.sessions.get('s1')
  const exchanges = [...harness.lineageStores.exchanges.values()]
    .filter(exchange => exchange.sessionId === 's1')
  const prompts = [...harness.lineageStores.prompts.values()]
    .filter(prompt => prompt.sessionId === 's1')
  const replies = [...harness.lineageStores.replies.values()]
    .filter(reply => reply.sessionId === 's1')
  assert.equal(exchanges.length, 1)
  assert.equal(prompts.length, 1)
  assert.equal(replies.length, 1)
  assert.equal(prompts[0].source.messageId, 'u2')
  assert.equal(replies[0].source.messageId, 'a2')
  assert.equal(exchanges[0].parentReplyId, null)
  assert.equal(lineageState.headReplyId, replies[0].id)
  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.json.records.length, 1)
  assert.equal(tree.json.records[0].branch1s.some(branch1 => branch1.fullText === 'first prompt'), false)
  assert.equal(tree.json.records[0].branch1s.some(branch1 => branch1.fullText === 'second prompt'), true)
})

test('deleting a turn rehomes surviving prompt versions into the reattached child', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  await getState(harness, 's1')
  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'u1',
    text: 'edited first prompt',
  })
  assert.equal(edited.status, 200)
  const editedPromptId = Object.entries(edited.json.state.messages).find(([, message]) => (
    message.role === 'user' && message.text === 'edited first prompt'
  ))?.[0]
  assert.ok(editedPromptId)
  const switched = await post(harness, 'branch1', {
    sessionId: 's1',
    messageId: editedPromptId,
    index: 1,
  })
  assert.equal(switched.status, 200, switched.body)
  const firstPrompt = Object.values(switched.json.state.messages).find(message => (
    message.role === 'user' && message.text === 'first prompt'
  ))
  assert.ok(firstPrompt)

  const removed = await post(harness, 'delete', {
    sessionId: 's1',
    turn: firstPrompt.turn,
    mode: 'only',
  })
  assert.equal(removed.status, 200)
  assert.equal(removed.json.merged, true)
  assert.equal(removed.json.reparented, true)
  const exchanges = [...harness.lineageStores.exchanges.values()]
    .filter(exchange => exchange.sessionId === 's1')
  const prompts = [...harness.lineageStores.prompts.values()]
    .filter(prompt => prompt.sessionId === 's1')
  assert.equal(exchanges.length, 1)
  assert.equal(prompts.length, 2)
  const survivingLink = [...harness.lineageStores.links.values()].find(link => (
    link.kind === 'branch1'
    && lineageBranchContent(harness, 'branch1', link.legacyId)?.text === 'edited first prompt'
  ))
  assert.ok(survivingLink)
  const editedPrompt = prompts.find(prompt => prompt.id === survivingLink.promptId)
  assert.ok(editedPrompt)
  assert.equal(editedPrompt.exchangeId, exchanges[0].id)
  assert.equal(survivingLink.exchangeId, exchanges[0].id)
  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.json.records.length, 1)
  const texts = tree.json.records[0].branch1s.map(branch1 => branch1.fullText)
  assert.equal(texts.includes('edited first prompt'), true)
  assert.equal(texts.includes('second prompt'), true)
})

test('lineage captures a completed continuation as a new reply version', async () => {
  const harness = createHarness({
    llm: () => (async function* chunks() {
      yield { type: 'text-delta', index: 0, text: ' continued' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  await getState(harness, 's1')
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200, JSON.stringify(started.json))
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages.a2.text, 'second answer continued')
  const replies = [...harness.lineageStores.replies.values()].filter(reply => (
    reply.sessionId === 's1' && reply.exchangeId === 'lineage_s1_turn_2_exchange'
  ))
  assert.equal(replies.length, 2)
  const continued = replies.find(reply => reply.replyKind === 'continue')
  assert.ok(continued)
  assert.equal(continued.source.messageId, 'a2')
  const continuedSource = harness.sourceSession.events.find(event => event.seq === continued.source.seq)
  assert.ok(continuedSource)
  const continuedContent = continuedSource.type === 'assistant/message'
    ? continuedSource.data.message.content
    : parseLineageContentAnchor(continuedSource.data).content
  assert.equal(continuedContent
    .filter(block => block.type === 'text')
    .map(block => block.text)
    .join(''), 'second answer continued')
  const original = replies.find(reply => reply.replyKind === 'original')
  assert.ok(original)
  assert.notEqual(original.source.messageId, 'a2')
  assert.equal(harness.sourceSession.events.some(event => (
    event.type === LINEAGE_CONTENT_RECORD_TYPE
    && event.data?.role === 'assistant'
    && event.data?.messageId === original.source.messageId
  )), true)
  const originalSource = harness.sourceSession.events.find(event => event.seq === original.source.seq)
  assert.ok(originalSource)
  const originalContent = originalSource.type === 'assistant/message'
    ? originalSource.data.message.content
    : parseLineageContentAnchor(originalSource.data).content
  assert.equal(originalContent
    .filter(block => block.type === 'text')
    .map(block => block.text)
    .join(''), 'second answer')
  const exchange = harness.lineageStores.exchanges.get('lineage_s1_turn_2_exchange')
  assert.equal(exchange.activeReplyByPrompt['lineage_s1_turn_2_prompt'], continued.id)
  assert.equal(harness.lineageStores.sessions.get('s1').headReplyId, continued.id)
})

test('a legacy session keeps its branch bodies in the legacy table and creates no lineage', async () => {
  const harness = createHarness()
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  const view = await getState(harness, 's1')
  assert.equal(view.status, 200)
  assert.equal(harness.lineageStores.sessions.get('s1'), undefined)
  assert.deepEqual(
    [...harness.records.values()]
      .filter(record => record.sessionId === 's1')
      .map(record => record.branch1s.map(branch1 => branch1.text)),
    [['first prompt'], ['second prompt']],
  )
  const records = [...harness.records.values()].filter(record => record.sessionId === 's1')
  assert.equal(records.flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .some(branch2 => branch2.text === 'first answer'), true)
  const messages = Object.values(view.json.messages)
  assert.equal(messages.some(message => message.text === 'first prompt'), true)
  assert.equal(messages.some(message => message.text === 'first answer'), true)

  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'edited after compaction',
  })
  assert.equal(edited.status, 200)
  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.json.records
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .some(branch2 => branch2.fullText === 'edited after compaction'), true)
})

test('a v2 session edits through lineage and never writes the legacy exchange table', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  const initial = await getState(harness, 's1')
  assert.equal(initial.status, 200)
  assert.equal(harness.records.has('s1:3'), false)
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
  assert.ok(harness.lineageStores.sessions.get('s1'))

  const before = await post(harness, 'tree', { sessionId: 's1' })
  const originalId = before.json.records
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .find(branch2 => branch2.fullText === 'second answer')?.id
  assert.ok(originalId)
  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'edited through lineage',
  })
  assert.equal(edited.status, 200)
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
  const replies = [...harness.lineageStores.replies.values()].filter(reply => (
    reply.exchangeId === 'lineage_s1_turn_2_exchange'
  ))
  assert.equal(replies.some(reply => reply.replyKind === 'edit'), true)
  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200)
  assert.equal(tree.json.records
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .some(branch2 => branch2.fullText === 'edited through lineage'), true)

  const switched = await post(harness, 'tree-select', {
    sessionId: 's1',
    branch2Id: originalId,
  })
  assert.equal(switched.status, 200)
  assert.equal(switched.json.state.messages.a2.text, 'second answer')
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
})

test('a v2 session hides and switches versions without the legacy exchange row', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'edited before hiding',
  })
  assert.equal(edited.status, 200)
  const hideTurn = Object.values(edited.json.state.messages)
    .find(message => message.role === 'user' && message.text === 'second prompt')?.turn
  assert.ok(Number.isInteger(hideTurn))
  const hidden = await post(harness, 'visibility', {
    sessionId: 's1',
    turn: hideTurn,
    hidden: true,
  })
  assert.equal(hidden.status, 200, hidden.body)
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
  const replies = [...harness.lineageStores.replies.values()].filter(reply => (
    reply.exchangeId === 'lineage_s1_turn_2_exchange'
  ))
  assert.equal(replies.find(reply => reply.replyKind === 'edit')?.hidden, true)

  const tree = await post(harness, 'tree', { sessionId: 's1' })
  const originalId = tree.json.records
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .find(branch2 => branch2.fullText === 'second answer')?.id
  assert.ok(originalId)
  const restored = await post(harness, 'tree-select', {
    sessionId: 's1',
    branch2Id: originalId,
  })
  assert.equal(restored.status, 200)
  assert.equal(restored.json.state.messages.a2.hidden, false)
  assert.equal(restored.json.state.messages.a2.text, 'second answer')
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
})

test('a v2 session stores annotations in lineage without a legacy exchange row', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  const tree = await post(harness, 'tree', { sessionId: 's1' })
  const target = tree.json.records
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s.map(branch2 => ({ branch1, branch2 })))
    .find(entry => entry.branch2.fullText === 'second answer')
  assert.ok(target)
  const annotated = await post(harness, 'tree-annotate', {
    sessionId: 's1',
    branch1Id: target.branch1.id,
    branch2Id: target.branch2.id,
    name: 'second variant',
    note: 'new logic note',
  })
  assert.equal(annotated.status, 200)
  assert.equal(annotated.json.changed, true)
  const linked = harness.lineageStores.links.get(`s1:branch2:${target.branch2.id}`)
    ?? [...harness.lineageStores.links.values()].find(link => (
      link.kind === 'branch2' && link.legacyId === target.branch2.id
    ))
  assert.ok(linked)
  const reply = harness.lineageStores.replies.get(linked.replyId)
  assert.equal(reply.name, 'second variant')
  assert.equal(reply.note, 'new logic note')
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
})

test('a v2 session deletes a reply version without creating a legacy exchange row', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'edited then deleted',
  })
  assert.equal(edited.status, 200)
  const tree = await post(harness, 'tree', { sessionId: 's1' })
  const editedReply = tree.json.records
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .find(branch2 => branch2.fullText === 'edited then deleted')
  assert.ok(editedReply)
  const removed = await post(harness, 'tree-delete', {
    sessionId: 's1',
    branch2Id: editedReply.id,
    mode: 'only',
  })
  assert.equal(removed.status, 200, removed.body)
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
  const replies = [...harness.lineageStores.replies.values()].filter(reply => (
    reply.exchangeId === 'lineage_s1_turn_2_exchange'
  ))
  assert.equal(replies.length, 1)
  assert.equal(replies[0].replyKind, 'original')
  const after = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(after.json.records
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .some(branch2 => branch2.fullText === 'second answer'), true)
})

test('a v2 session continues a reply without creating a legacy exchange row', async () => {
  const harness = createHarness({
    llm: () => (async function* chunks() {
      yield { type: 'text-delta', index: 0, text: ' continued' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  await getState(harness, 's1')
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200, started.body)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages.a2.text, 'second answer continued')
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
  const replies = [...harness.lineageStores.replies.values()].filter(reply => (
    reply.exchangeId === 'lineage_s1_turn_2_exchange'
  ))
  assert.equal(replies.length, 2)
  assert.equal(replies.some(reply => reply.replyKind === 'continue'), true)
  assert.equal(harness.sourceSession.events.some(event => (
    event.type === LINEAGE_CONTENT_RECORD_TYPE
  )), true)
})

test('a v2 session regenerates a reply without creating a legacy exchange row', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  await getState(harness, 's1')
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200, started.body)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  const messages = Object.values(finished.json.messages)
  const prompt = messages.find(message => message.role === 'user' && message.text === 'second prompt')
  assert.ok(prompt)
  const reply = messages.find(message => (
    message.role === 'assistant' && message.turn === prompt.turn
  ))
  assert.equal(reply?.text, 'regenerated answer')
  assert.equal(reply?.branchKind, 'regenerate')
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
  const replies = [...harness.lineageStores.replies.values()].filter(reply => (
    reply.exchangeId === 'lineage_s1_turn_2_exchange'
  ))
  assert.equal(replies.length, 2)
  assert.equal(replies.some(reply => reply.replyKind === 'regenerate'), true)
})

test('a v2 session uses native regeneration without creating a legacy exchange row', async () => {
  const harness = createHarness({ native: true })
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  await getState(harness, 's1')
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200, started.body)
  assert.equal(started.json.native, true)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages['a-native-1'].text, 'native regenerated answer')
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
  const replies = [...harness.lineageStores.replies.values()].filter(reply => (
    reply.sessionId === 's1' && reply.kind === 'reply'
  ))
  assert.equal(replies.some(reply => reply.replyKind === 'regenerate'), true)
  assert.equal([...harness.lineageStores.exchanges.values()].filter(exchange => (
    exchange.sessionId === 's1'
  )).length, 2)
  assert.equal(Object.values(finished.json.messages).some(message => (
    message.role === 'assistant' && message.branch2?.total === 2
  )), true)
  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200, tree.body)
  const regenerated = tree.json.records.find(record => (
    record.branch1s.some(branch1 => branch1.branch2s.some(reply => reply.kind === 'regenerate'))
  ))
  assert.ok(regenerated)
  assert.equal(regenerated.turn, 2)
})

test('tree drops legacy steer roots whose reply precedes their prompt in the same turn', async () => {
  const harness = createHarness({
    native: true,
    nativeSteer: { text: 'interjection text', answer: 'interjected answer' },
  })
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  await getState(harness, 's1')
  const started = await post(harness, 'regenerate', { sessionId: 's1', messageId: 'a2' })
  assert.equal(started.status, 200, started.body)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)

  const events = harness.sourceSession.events
  const index = indexEvents(events)
  const steer = events.find(event => (
    event.type === 'user/message'
    && event.data?.content?.some(block => block?.type === 'text' && block.text === 'interjection text')
  ))
  assert.ok(steer)
  const steerTurn = index.turnOf.get(steer.seq)
  const previousAssistant = events.filter(event => (
    event.type === 'assistant/message'
    && event.seq < steer.seq
    && index.turnOf.get(event.seq) === steerTurn
  )).at(-1)
  assert.ok(previousAssistant)

  const now = Date.now()
  const exchangeId = 'lineage_s1_invalid_steer_root'
  const promptId = `${exchangeId}_prompt`
  const replyId = `${exchangeId}_reply`
  const tables = harness.lineageStores
  tables.exchanges.set(exchangeId, {
    version: 1,
    id: exchangeId,
    sessionId: 's1',
    sequence: 1000,
    parentReplyId: null,
    activePromptId: promptId,
    activeReplyByPrompt: { [promptId]: replyId },
    createdAt: now,
    updatedAt: now,
  })
  tables.prompts.set(promptId, {
    version: 1,
    id: promptId,
    sessionId: 's1',
    kind: 'prompt',
    exchangeId,
    order: 0,
    createdAt: now,
    source: { seq: steer.seq, messageId: steer.data.id, turn: steerTurn },
  })
  tables.replies.set(replyId, {
    version: 1,
    id: replyId,
    sessionId: 's1',
    kind: 'reply',
    exchangeId,
    promptId,
    order: 0,
    replyKind: 'unfinished',
    createdAt: now,
    source: {
      seq: previousAssistant.seq,
      messageId: previousAssistant.data.message.id,
      turn: steerTurn,
    },
    unfinished: true,
  })

  const tree = await post(harness, 'tree', { sessionId: 's1', share: true })
  assert.equal(tree.status, 200, tree.body)
  assert.equal(tree.json.records.some(record => record.id === exchangeId), false)
  assert.equal(tree.json.roots.includes(exchangeId), false)
  assert.equal(JSON.stringify(tree.json.historicalShareMessages ?? []).includes('interjection text'), false)
  assert.equal(tree.json.records.some(record => record.branch1s.some(branch1 => (
    branch1.branch2s.some(reply => reply.fullText?.includes('interjected answer'))
  ))), true)
  const exported = await post(harness, 'export-versions', {})
  assert.equal(exported.status, 200, exported.body)
  assert.equal(exported.json.exported.length, 2)
  assert.equal(harness.createdSessions.length, 2)
  for (const request of harness.createdSessions) {
    const session = harness.sessions.get(request.sessionId)
    const firstUser = session.events.find(event => event.type === 'user/message')
    const firstUserText = Array.isArray(firstUser?.data?.content)
      ? firstUser.data.content.filter(block => block?.type === 'text').map(block => block.text).join('')
      : ''
    assert.notEqual(firstUserText, 'interjection text')
  }
  assert.equal(tables.exchanges.has(exchangeId), true)
})

test('a v2 session keeps a native prompt edit as a branch version', async () => {
  const harness = createHarness({ native: true })
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  await getState(harness, 's1')
  const started = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'u2',
    text: 'edited native prompt',
    regenerate: true,
  })
  assert.equal(started.status, 200, started.body)
  assert.equal(started.json.kind, 'branch1')
  assert.equal(started.json.total, 2)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.pending, false)
  assert.equal(finished.json.generation.error, undefined)
  const editedUser = Object.values(finished.json.messages).find(message => (
    message.role === 'user' && message.text === 'edited native prompt'
  ))
  assert.ok(editedUser)
  assert.equal(editedUser.branch1?.total, 2)
  assert.equal([...harness.lineageStores.exchanges.values()].filter(exchange => (
    exchange.sessionId === 's1'
  )).length, 2)
  assert.equal([...harness.lineageStores.prompts.values()].filter(prompt => (
    prompt.sessionId === 's1'
  )).length, 3)
  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200, tree.body)
  const edited = tree.json.records.find(record => (
    record.branch1s.some(branch1 => branch1.fullText === 'edited native prompt')
  ))
  assert.ok(edited)
  assert.equal(edited.turn, 2)
})

test('a v2 continuation without overwrite puts the new version after the original', async () => {
  const harness = createHarness({
    productionBackend: true,
    llm: () => (async function* chunks() {
      yield { type: 'text-delta', index: 0, text: ' continued' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })(),
  })
  const before = await getState(harness, 's1')
  assert.deepEqual(before.json.messages.a1.branch2, { index: 1, total: 1 })
  const started = await post(harness, 'continue', { sessionId: 's1', messageId: 'a1' })
  assert.equal(started.status, 200, started.body)
  const finished = await waitForGeneration(harness, 's1')
  assert.equal(finished.json.generation.error, undefined)
  assert.equal(finished.json.messages.a1.text, 'first answer continued')
  assert.deepEqual(finished.json.messages.a1.branch2, { index: 2, total: 2 })

  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200, tree.body)
  const turn = tree.json.records.find(record => record.turn === 1)
  assert.ok(turn)
  assert.deepEqual(
    turn.branch1s[0].branch2s.map(reply => reply.kind),
    ['original', 'continue'],
  )

  const back = await post(harness, 'branch2', { sessionId: 's1', messageId: 'a1', index: 1 })
  assert.equal(back.status, 200, back.body)
  assert.equal(Object.values(back.json.state.messages).some(message => (
    message.role === 'assistant' && message.text === 'first answer'
  )), true)
})

test('a v2 model edit without overwrite inserts the new version after the edited one', async () => {
  const harness = createHarness({ productionBackend: true })
  await getState(harness, 's1')
  const firstEdit = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a1',
    text: 'first rewrite',
  })
  assert.equal(firstEdit.status, 200, firstEdit.body)
  const firstMessageId = Object.entries(firstEdit.json.state.messages)
    .find(([, message]) => message.role === 'assistant' && message.text === 'first rewrite')?.[0]
  assert.ok(firstMessageId)
  const back = await post(harness, 'branch2', {
    sessionId: 's1',
    messageId: firstMessageId,
    index: 1,
  })
  assert.equal(back.status, 200, back.body)
  const originalMessageId = Object.entries(back.json.state.messages)
    .find(([, message]) => message.role === 'assistant' && message.text === 'first answer')?.[0]
  assert.ok(originalMessageId)

  const secondEdit = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: originalMessageId,
    text: 'second rewrite',
  })
  assert.equal(secondEdit.status, 200, secondEdit.body)
  assert.equal(secondEdit.json.index, 2)
  assert.equal(secondEdit.json.total, 3)
  const secondMessage = Object.values(secondEdit.json.state.messages)
    .find(message => message.role === 'assistant' && message.text === 'second rewrite')
  assert.ok(secondMessage)
  assert.deepEqual(secondMessage.branch2, { index: 2, total: 3 })

  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200, tree.body)
  const turn = tree.json.records.find(record => record.turn === 1)
  assert.ok(turn)
  assert.deepEqual(
    turn.branch1s[0].branch2s.map(reply => reply.kind),
    ['original', 'edit', 'edit'],
  )
  assert.equal(turn.branch1s[0].branch2s[1].fullText, 'second rewrite')
  assert.equal(turn.branch1s[0].branch2s[2].fullText, 'first rewrite')
})

test('host-emitted prompt-version replays do not create extra lineage exchanges', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  await getState(harness, 's1')
  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'u2',
    text: 'host-emitted edited prompt',
  })
  assert.equal(edited.status, 200, edited.body)
  const replayEnds = harness.sourceSession.events.filter(item => (
    item.type === 'turn/end' && Number.isInteger(item.data?.turn) && item.data.turn > 2
  ))
  assert.equal(replayEnds.length > 0, true)
  for (const end of replayEnds) {
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  await new Promise(resolve => setTimeout(resolve, 80))
  assert.equal([...harness.lineageStores.exchanges.values()].filter(exchange => (
    exchange.sessionId === 's1'
  )).length, 2)
  assert.equal([...harness.lineageStores.prompts.values()].filter(prompt => (
    prompt.sessionId === 's1'
  )).length, 3)
  const state = await getState(harness, 's1')
  assert.equal(Object.values(state.json.messages).some(message => (
    message.role === 'user'
    && message.text === 'host-emitted edited prompt'
    && message.branch1?.total === 2
  )), true)
  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200, tree.body)
  const turn = tree.json.records.find(record => record.branch1s?.some(branch1 => (
    branch1.fullText === 'host-emitted edited prompt'
  )))
  assert.ok(turn)
  assert.equal(turn.branch1s.length, 2)
})

test('a new session is tagged v2 and initializes its lineage from the surface', async () => {
  const harness = createHarness({ productionBackend: true })
  const view = await getState(harness, 's1')
  assert.equal(view.status, 200)
  assert.equal(harness.lineageStores.modes.get('s1')?.mode, 'v2')
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
  assert.ok(harness.lineageStores.sessions.get('s1'))
  assert.equal(Object.values(view.json.messages).some(message => message.text === 'first prompt'), true)
})

test('a new session is tagged v2 and captured from completed raw turns', async () => {
  const harness = createHarness({ productionBackend: true })
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  assert.equal(harness.lineageStores.modes.get('s1')?.mode, 'v2')
  assert.equal(harness.lineageStores.sessions.get('s1')?.nextSequence, 2)
  assert.equal(harness.lineageStores.replies.get('lineage_s1_turn_2_reply')?.source.messageId, 'a2')
})

test('a production session ignores an old legacy tag and uses v2', async () => {
  const harness = createHarness({ productionBackend: true })
  harness.lineageStores.modes.set('s1', {
    version: 1,
    sessionId: 's1',
    mode: 'legacy',
    taggedAt: Date.now(),
  })
  const view = await getState(harness, 's1')
  assert.equal(view.status, 200)
  assert.equal(harness.lineageStores.modes.get('s1')?.mode, 'v2')
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
  assert.ok(harness.lineageStores.sessions.get('s1'))
})

test('explicit repair migrates an old branch tree into a production v2 session', async () => {
  const legacy = createHarness()
  await getState(legacy, 's1')
  const edited = await post(legacy, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'migrated extra answer',
  })
  assert.equal(edited.status, 200)
  const oldRows = [...legacy.records.entries()].map(([key, record]) => [
    key,
    structuredClone(record),
  ])

  const harness = createHarness({
    productionBackend: true,
    events: structuredClone(legacy.sourceSession.events),
  })
  for (const [key, record] of oldRows) harness.records.set(key, record)
  const repaired = await post(harness, 'repair-sessions', {})
  assert.equal(repaired.status, 200, repaired.body)
  assert.equal(repaired.json.lineageMapped, 1)
  assert.equal(harness.lineageStores.modes.get('s1')?.mode, 'v2')
  assert.ok(harness.lineageStores.modes.get('s1')?.legacyMigratedAt)
  const compacted = [...harness.records.values()].filter(record => record.sessionId === 's1')
  assert.equal(compacted.length > 0, true)
  assert.equal(compacted.flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .some(branch2 => branch2.text !== '' || branch2.content !== undefined), false)

  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200, tree.body)
  assert.equal(tree.json.records
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .some(branch2 => branch2.fullText === 'migrated extra answer'), true)

  const again = await post(harness, 'repair-sessions', {})
  assert.equal(again.status, 200, again.body)
  assert.equal(again.json.checked, 0)
})

test('explicit repair migrates production v4 branch records', async () => {
  const legacy = createHarness()
  await getState(legacy, 's1')
  const edited = await post(legacy, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'v4 migrated extra answer',
  })
  assert.equal(edited.status, 200)
  const oldRows = [...legacy.records.entries()].map(([key, record]) => {
    const downgraded = structuredClone(record)
    downgraded.version = 4
    delete downgraded.hiddenPairs
    return [key, downgraded]
  })

  const harness = createHarness({
    productionBackend: true,
    events: structuredClone(legacy.sourceSession.events),
  })
  for (const [key, record] of oldRows) harness.records.set(key, record)
  const repaired = await post(harness, 'repair-sessions', {})
  assert.equal(repaired.status, 200, repaired.body)
  assert.equal(repaired.json.lineageMapped, 1)
  assert.equal(harness.lineageStores.modes.get('s1')?.mode, 'v2')
  assert.ok(harness.lineageStores.modes.get('s1')?.legacyMigratedAt)

  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200, tree.body)
  assert.equal(tree.json.records
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .some(branch2 => branch2.fullText === 'v4 migrated extra answer'), true)
})

test('explicit repair migrates a production v1 exchange', async () => {
  const harness = createHarness({ productionBackend: true })
  const legacy = {
    version: 1,
    id: 's1:9',
    sessionId: 's1',
    turn: 2,
    createdAt: 10,
    updatedAt: 10,
    userSeq: 9,
    userMessageId: 'u2',
    assistantSeq: 10,
    assistantMessageId: 'a2',
    activeBranch1Id: 'legacy-b1',
    branch1s: [{
      id: 'legacy-b1',
      text: 'v1 second prompt',
      createdAt: 10,
      activeBranch2Id: 'legacy-b2',
      branch2s: [{ id: 'legacy-b2', kind: 'original', text: 'v1 second answer', createdAt: 10 }],
    }],
  }
  harness.records.set(legacy.id, legacy)

  const repaired = await post(harness, 'repair-sessions', {})
  assert.equal(repaired.status, 200, repaired.body)
  assert.equal(repaired.json.lineageMapped, 1)
  assert.equal(harness.lineageStores.modes.get('s1')?.mode, 'v2')
  assert.ok(harness.lineageStores.modes.get('s1')?.legacyMigratedAt)
  assert.ok(harness.lineageStores.sessions.get('s1'))
  assert.equal([...harness.lineageStores.links.values()].some(link => (
    link.kind === 'branch1' && link.legacyId === 'legacy-b1'
  )), true)

  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200, tree.body)
  const branches = tree.json.records
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
  assert.equal(branches.some(branch2 => branch2.fullText === 'second answer'), true)
})

test('explicit repair keeps legacy prompt versions that share one reply', async () => {
  const legacy = createHarness()
  await getState(legacy, 's1')
  const oldRows = [...legacy.records.entries()].map(([key, record]) => [
    key,
    structuredClone(record),
  ])
  const original = oldRows.find(([, record]) => record.userSeq === 9)?.[1]
  assert.ok(original)
  assert.notEqual(original.parentBranch2Id, null)
  const duplicate = structuredClone(original)
  duplicate.id = 's1:109'
  duplicate.userSeq = 109
  duplicate.userMessageId = 'u-dup'
  duplicate.createdAt = original.createdAt + 1000
  duplicate.updatedAt = duplicate.createdAt
  duplicate.parentBranch2Id = null
  duplicate.activeBranch1Id = 'dup-branch1'
  duplicate.branch1s = [{
    id: 'dup-branch1',
    text: 'duplicate second prompt',
    createdAt: duplicate.createdAt,
    messageId: 'u-dup',
    activeBranch2Id: 'dup-branch2',
    branch2s: [{
      id: 'dup-branch2',
      kind: 'copy',
      text: 'second answer',
      content: [{ type: 'text', text: 'second answer' }],
      createdAt: duplicate.createdAt,
      messageId: 'a2',
    }],
  }]
  duplicate.hiddenPairs = []

  const harness = createHarness({
    productionBackend: true,
    events: structuredClone(legacy.sourceSession.events),
  })
  for (const [key, record] of oldRows) {
    if (record.userSeq !== 9) harness.records.set(key, record)
  }
  harness.records.set(duplicate.id, parseExchangeRecord(duplicate))
  for (const [key, record] of oldRows) {
    if (record.userSeq === 9) harness.records.set(key, record)
  }
  const repaired = await post(harness, 'repair-sessions', {})
  assert.equal(repaired.status, 200, repaired.body)
  assert.equal(repaired.json.lineageMapped, 1)
  assert.equal(repaired.json.skipped, 0)

  const exchanges = [...harness.lineageStores.exchanges.values()].filter(exchange => (
    exchange.sessionId === 's1'
  ))
  const prompts = [...harness.lineageStores.prompts.values()].filter(prompt => (
    prompt.sessionId === 's1'
  ))
  const replies = [...harness.lineageStores.replies.values()].filter(reply => (
    reply.sessionId === 's1'
  ))
  assert.equal(exchanges.length, 2)
  assert.equal(prompts.length, 3)
  assert.equal(replies.length, 3)

  const tree = await post(harness, 'tree', { sessionId: 's1' })
  assert.equal(tree.status, 200, tree.body)
  const second = tree.json.records.find(record => (
    record.branch1s.some(branch1 => branch1.fullText === 'duplicate second prompt')
  ))
  assert.ok(second)
  assert.equal(second.branch1s.length, 2)
  assert.equal(second.branch1s.some(branch1 => branch1.fullText === 'second prompt'), true)
  assert.notEqual(second.parentBranch2Id, null)
})

test('repair-sessions ignores deleted legacy sessions without stored logs', async () => {
  const harness = createHarness({
    productionBackend: true,
    sessionPersistence: {
      async stat(id) {
        return id === 's1' ? { header: makeHeader('s1') } : undefined
      },
    },
  })
  harness.records.set('ghost:1', { id: 'ghost:1', sessionId: 'ghost' })
  const repaired = await post(harness, 'repair-sessions', {})
  assert.equal(repaired.status, 200, repaired.body)
  assert.equal(repaired.json.checked, 0)
  assert.equal(repaired.json.skipped, 0)
  assert.equal(repaired.json.lineageMapped, 0)
})

test('explicit repair hands an old tree to v2 without later legacy-table writes', async () => {
  const harness = createHarness()
  await getState(harness, 's1')
  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'old-tree edited answer',
  })
  assert.equal(edited.status, 200)
  const repaired = await post(harness, 'repair-sessions', {})
  assert.equal(repaired.status, 200, repaired.body)
  assert.equal(repaired.json.lineageMapped, 1)
  assert.equal(harness.lineageStores.modes.get('s1')?.mode, 'v2')
  const legacyRecords = [...harness.records.values()].filter(record => record.sessionId === 's1')
  assert.equal(legacyRecords.length, 2)
  assert.equal(legacyRecords.flatMap(record => record.branch1s).some(branch1 => branch1.text !== ''), false)
  assert.equal(legacyRecords.flatMap(record => record.branch1s).some(branch1 => (
    Array.isArray(branch1.attachments)
  )), false)
  assert.equal(legacyRecords
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .some(branch2 => branch2.text !== '' || branch2.content !== undefined), false)
  const legacySnapshot = JSON.stringify([...harness.records.entries()])

  const tree = await post(harness, 'tree', { sessionId: 's1' })
  const target = tree.json.records
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .find(branch2 => branch2.fullText === 'second answer')
  assert.ok(target)
  const switched = await post(harness, 'tree-select', {
    sessionId: 's1',
    branch2Id: target.id,
  })
  assert.equal(switched.status, 200, switched.body)
  assert.equal(JSON.stringify([...harness.records.entries()]), legacySnapshot)
})

test('a v2 session edits a user prompt without creating a legacy exchange row', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  await getState(harness, 's1')
  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'u2',
    text: 'edited second prompt through lineage',
  })
  assert.equal(edited.status, 200, edited.body)
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
  assert.equal(Object.values(edited.json.state.messages).some(message => (
    message.role === 'user' && message.text === 'edited second prompt through lineage'
  )), true)
  const prompts = [...harness.lineageStores.prompts.values()].filter(prompt => (
    prompt.exchangeId === 'lineage_s1_turn_2_exchange'
  ))
  assert.equal(prompts.length, 2)
})

test('a v2 session switches reply versions through the branch2 action', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  await getState(harness, 's1')
  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'edited for the branch2 action',
  })
  assert.equal(edited.status, 200, edited.body)
  const editedMessages = Object.values(edited.json.state.messages)
  const prompt = editedMessages.find(message => (
    message.role === 'user' && message.text === 'second prompt'
  ))
  assert.ok(prompt)
  const assistantId = Object.entries(edited.json.state.messages).find(([, message]) => (
    message.role === 'assistant' && message.turn === prompt.turn
  ))?.[0]
  assert.ok(assistantId)
  const original = await post(harness, 'branch2', {
    sessionId: 's1',
    messageId: assistantId,
    index: 1,
  })
  assert.equal(original.status, 200, original.body)
  assert.equal(Object.values(original.json.state.messages).some(message => (
    message.role === 'assistant' && message.text === 'second answer'
  )), true)
  const originalAssistantId = Object.entries(original.json.state.messages).find(([, message]) => (
    message.role === 'assistant' && message.text === 'second answer'
  ))?.[0]
  assert.ok(originalAssistantId)
  const editedBack = await post(harness, 'branch2', {
    sessionId: 's1',
    messageId: originalAssistantId,
    index: 2,
  })
  assert.equal(editedBack.status, 200, editedBack.body)
  assert.equal(Object.values(editedBack.json.state.messages).some(message => (
    message.role === 'assistant' && message.text === 'edited for the branch2 action'
  )), true)
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
})

test('manual export includes versions stored only in the v2 lineage', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  await getState(harness, 's1')
  const edited = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a2',
    text: 'v2 exported answer',
  })
  assert.equal(edited.status, 200, edited.body)
  const answer = await post(harness, 'export-versions', {})
  assert.equal(answer.status, 200, answer.body)
  assert.equal(answer.json.exported.length, 2)
  assert.equal(answer.json.skipped, 0)
  assert.equal(harness.createdSessions.length, 2)
  for (const request of harness.createdSessions) {
    const session = harness.sessions.get(request.sessionId)
    assert.equal(session.events.some(event => event.type.startsWith('plugin:dsh-chatlike/')), false)
  }
})

test('a v2 session hides a tree version without a legacy exchange row', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  for (const turn of [1, 2]) {
    const end = harness.sourceSession.events.find(item => (
      item.type === 'turn/end' && item.data?.turn === turn
    ))
    harness.ctx.emit('session/event', harness.sourceSession, end)
  }
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (harness.lineageStores.sessions.get('s1')?.nextSequence === 2) break
    await new Promise(resolve => setTimeout(resolve, 1))
  }
  const tree = await post(harness, 'tree', { sessionId: 's1' })
  const target = tree.json.records
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .find(branch2 => branch2.fullText === 'second answer')
  assert.ok(target)
  const hidden = await post(harness, 'tree-visibility', {
    sessionId: 's1',
    branch2Id: target.id,
    hidden: true,
  })
  assert.equal(hidden.status, 200, hidden.body)
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
  const linked = [...harness.lineageStores.links.values()].find(link => (
    link.kind === 'branch2' && link.legacyId === target.id
  ))
  assert.ok(linked)
  assert.equal(harness.lineageStores.replies.get(linked.replyId)?.hidden, true)
})

test('a v2 session stores Git references without a legacy exchange row', { skip: !hasGit }, async (t) => {
  const repo = await createGitRefRepo(t)
  const harness = createHarness()
  tagBranchV2(harness)
  await getState(harness, 's1')
  const tree = await post(harness, 'tree', { sessionId: 's1' })
  const target = tree.json.records
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .find(branch2 => branch2.fullText === 'first answer')
  assert.ok(target)
  const linked = await post(harness, 'git-refs', {
    sessionId: 's1',
    branch2Id: target.id,
    refs: [{ repo: repo.repo, commit: repo.first, name: 'v2 ref' }],
  })
  assert.equal(linked.status, 200, linked.body)
  assert.equal(linked.json.changed, true)
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
  const link = [...harness.lineageStores.links.values()].find(item => (
    item.kind === 'branch2' && item.legacyId === target.id
  ))
  assert.ok(link)
  const reply = harness.lineageStores.replies.get(link.replyId)
  assert.equal(reply.gitRefs.length, 1)
  assert.equal(reply.gitRefs[0].commit, repo.first)
})

test('a v2 session edits an assistant image version without a legacy exchange row', async () => {
  const harness = createHarness()
  tagBranchV2(harness)
  const attachments = harness.ctx.get('attachments')
  let admissions = 0
  attachments.admitPromptContent = async (parts) => {
    admissions += 1
    return parts.map((part, index) => ({
      type: 'image',
      attachment: {
        attachmentId: `v2-image-${admissions}-${index}`,
        mediaType: part.mediaType,
        bytes: 3,
        width: 1,
        height: 1,
        ...(part.name === undefined ? {} : { name: part.name }),
      },
    }))
  }
  await getState(harness, 's1')
  const admitted = [{
    type: 'image',
    mediaType: 'image/png',
    data: 'AQID',
    name: 'v2-diagram.png',
  }]
  const added = await post(harness, 'edit', {
    sessionId: 's1',
    messageId: 'a1',
    text: 'v2 with a picture',
    images: admitted,
  })
  assert.equal(added.status, 200, added.body)
  const assistantIdOf = messages => Object.entries(messages)
    .find(([, message]) => message.role === 'assistant')?.[0]
  const addedAssistant = added.json.state.messages[assistantIdOf(added.json.state.messages)]
  assert.deepEqual(addedAssistant.content, [
    { type: 'reasoning', text: 'think' },
    { type: 'text', text: 'v2 with a picture' },
    {
      type: 'image',
      attachment: {
        attachmentId: 'v2-image-1-0',
        mediaType: 'image/png',
        bytes: 3,
        width: 1,
        height: 1,
        name: 'v2-diagram.png',
      },
    },
  ])
  assert.equal([...harness.records.values()].some(record => record.sessionId === 's1'), false)
  const lineage = lineageBranchContent(harness, 'branch2', addedAssistant.branch2Id)
  assert.deepEqual(lineage.content, addedAssistant.content)
  const original = await post(harness, 'branch2', {
    sessionId: 's1',
    messageId: assistantIdOf(added.json.state.messages),
    index: 1,
  })
  assert.equal(original.status, 200, original.body)
  assert.equal(Object.values(original.json.state.messages)
    .find(message => message.role === 'assistant')?.content
    .some(block => block.type === 'image'), false)
  const restored = await post(harness, 'branch2', {
    sessionId: 's1',
    messageId: assistantIdOf(original.json.state.messages),
    index: 2,
  })
  assert.equal(restored.status, 200, restored.body)
  assert.deepEqual(Object.values(restored.json.state.messages)
    .find(message => message.role === 'assistant')?.content, addedAssistant.content)
})

test('DeepSeek ZIP import stores every branch and the imported tree can switch back to a hidden branch', async () => {
  const harness = createHarness({ deepseekImport: true })
  const conversation = {
    id: 'conv-import',
    title: 'Imported branches',
    current_message_id: 5,
    inserted_at: '2026-01-01T00:00:00Z',
    messages: [
      deepseekMessage(1, null, 'USER', 'root Q1', 1),
      deepseekMessage(2, 1, 'ASSISTANT', 'answer 2', 2),
      deepseekMessage(3, 1, 'ASSISTANT', 'alt root answer', 3),
      deepseekMessage(4, 2, 'USER', 'follow-up Q1', 4),
      deepseekMessage(5, 4, 'ASSISTANT', 'answer 5', 5),
      deepseekMessage(6, 3, 'USER', 'branch Q', 6),
      deepseekMessage(7, 6, 'ASSISTANT', 'answer 7', 7),
      deepseekMessage(8, 6, 'ASSISTANT', 'answer 8', 8),
      deepseekMessage(9, null, 'USER', 'other root', 9),
    ],
  }
  const zip = createStoredZip([
    { name: 'manifest.json', data: JSON.stringify({ export_format_version: 3 }) },
    {
      name: 'chat_session_index.json',
      data: JSON.stringify([{
        id: 'conv-import',
        inserted_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:09Z',
      }]),
    },
    { name: 'chat_sessions/conv-import.json', data: JSON.stringify(conversation) },
  ])
  const response = await deepseekImportRoute(harness, zip)
  assert.equal(response.status, 200)
  const lines = response.lines
  assert.equal(lines[0].type, 'progress')
  assert.deepEqual(lines[0], { type: 'progress', done: 0, total: 1 })
  const outcome = lines.at(-1)
  assert.equal(outcome.type, 'outcome')
  assert.equal(outcome.outcome.ok, true, JSON.stringify(outcome))
  assert.equal(outcome.outcome.value.workspaceId, 'ws-import')
  assert.equal(outcome.outcome.value.workspacePath, 'C:/work')
  assert.equal(outcome.outcome.value.sessionIds.length, 1)
  const sessionId = outcome.outcome.value.sessionIds[0]
  assert.equal(harness.attachedSessions.has(sessionId), true)
  assert.ok(harness.sessions.has(sessionId))

  const limits = await callRoute(harness, 'deepseek-import-limits', {
    method: 'GET',
    url: '/dsh-chatlike/deepseek-import-limits',
  })
  assert.equal(limits.status, 200)
  assert.equal(limits.json.maxUploadBytes, 5 * 1024 * 1024 * 1024)
  assert.equal(limits.json.maxSessions, 1000)

  const initialState = await getState(harness, sessionId)
  assert.equal(initialState.status, 200, initialState.body)
  const initialMessages = Object.values(initialState.json.messages)
  assert.deepEqual(
    initialMessages.filter(message => message.role === 'user' || message.role === 'assistant')
      .map(message => message.text),
    ['root Q1', 'answer 2', 'follow-up Q1', 'answer 5'],
  )

  const tree = await post(harness, 'tree', { sessionId })
  assert.equal(tree.status, 200, tree.body)
  assert.equal(tree.json.totals.exchanges, 3)
  assert.equal(tree.json.totals.branch1s, 4)
  assert.equal(tree.json.totals.branch2s, 6)
  assert.equal(tree.json.records.every(record => record.selectable === true), true)
  assert.equal(tree.json.records.some(record => record.active === false), true)
  const target = tree.json.records
    .flatMap(record => record.branch1s)
    .flatMap(branch1 => branch1.branch2s)
    .find(branch2 => branch2.text === 'answer 8')
  assert.ok(target)

  const switched = await post(harness, 'tree-select', { sessionId, branch2Id: target.id })
  assert.equal(switched.status, 200, switched.body)
  assert.equal(switched.json.ok, true)
  const switchedMessages = Object.values(switched.json.state.messages)
  assert.deepEqual(
    switchedMessages.filter(message => message.role === 'user' || message.role === 'assistant')
      .map(message => message.text),
    ['root Q1', 'alt root answer', 'branch Q', 'answer 8'],
  )
})

test('DeepSeek ZIP import failures use the upload-route NDJSON failure shape', async () => {
  const harness = createHarness({ deepseekImport: true })
  const zip = createStoredZip([
    { name: 'manifest.json', data: JSON.stringify({ export_format_version: 3 }) },
  ])
  const response = await deepseekImportRoute(harness, zip)
  assert.equal(response.status, 200)
  const outcome = response.lines.at(-1)
  assert.equal(outcome.type, 'outcome')
  assert.equal(outcome.outcome.ok, false)
  assert.equal(outcome.outcome.error.reason, 'missing-index')
  assert.equal(harness.attachedSessions.size, 0)
})

test('DeepSeek ZIP import keeps an unanswered prompt as an unfinished synthetic branch', async () => {
  const harness = createHarness({ deepseekImport: true })
  const conversation = {
    id: 'conv-unfinished',
    title: 'Unanswered prompt',
    current_message_id: 1,
    inserted_at: '2026-01-01T00:00:00Z',
    messages: [deepseekMessage(1, null, 'USER', 'only prompt', 1)],
  }
  const zip = createStoredZip([
    { name: 'manifest.json', data: JSON.stringify({ export_format_version: 3 }) },
    {
      name: 'chat_session_index.json',
      data: JSON.stringify([{
        id: 'conv-unfinished',
        inserted_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:01Z',
      }]),
    },
    { name: 'chat_sessions/conv-unfinished.json', data: JSON.stringify(conversation) },
  ])
  const response = await deepseekImportRoute(harness, zip)
  const outcome = response.lines.at(-1)
  assert.equal(outcome.outcome.ok, true, JSON.stringify(outcome))
  const sessionId = outcome.outcome.value.sessionIds[0]
  const state = await getState(harness, sessionId)
  assert.equal(state.status, 200, state.body)
  const messages = Object.values(state.json.messages)
  assert.equal(messages.some(message => message.role === 'user' && message.text === 'only prompt'), true)
  const tree = await post(harness, 'tree', { sessionId })
  assert.equal(tree.status, 200, tree.body)
  assert.equal(tree.json.totals.exchanges, 1)
  assert.equal(tree.json.totals.branch2s, 1)
  const reply = tree.json.records[0].branch1s[0].branch2s[0]
  assert.equal(reply.kind, 'unfinished')
  assert.equal(reply.unfinished, true)
})

test('DeepSeek inspection failures use the JSON failure shape', async () => {
  const harness = createHarness({ deepseekImport: true })
  const zip = createStoredZip([
    { name: 'manifest.json', data: JSON.stringify({ export_format_version: 3 }) },
  ])
  const response = await deepseekInspectRoute(harness, zip)
  assert.equal(response.status, 200)
  assert.equal(response.json.ok, false)
  assert.equal(response.json.error.reason, 'missing-index')
  assert.equal(harness.attachedSessions.size, 0)
})

test('DeepSeek inspection lists titles and selected import writes only the chosen conversations', async () => {
  const harness = createHarness({ deepseekImport: true })
  const conversation = (id, title, prompt, answer) => ({
    id,
    title,
    current_message_id: 2,
    inserted_at: '2026-01-01T00:00:00Z',
    messages: [
      deepseekMessage(1, null, 'USER', prompt, 1),
      deepseekMessage(2, 1, 'ASSISTANT', answer, 2),
    ],
  })
  const zip = createStoredZip([
    { name: 'manifest.json', data: JSON.stringify({ export_format_version: 3 }) },
    {
      name: 'chat_session_index.json',
      data: JSON.stringify([
        {
          id: 'conv-old',
          title: 'Old index title',
          inserted_at: '2026-01-01T00:00:00Z',
          updated_at: '2026-01-01T00:00:01Z',
        },
        {
          id: 'conv-new',
          title: 'New index title',
          inserted_at: '2026-01-01T00:00:00Z',
          updated_at: '2026-01-01T00:00:09Z',
        },
      ]),
    },
    {
      name: 'chat_sessions/conv-old.json',
      data: JSON.stringify(conversation('conv-old', 'Old file title', 'old prompt', 'old answer')),
    },
    {
      name: 'chat_sessions/conv-new.json',
      data: JSON.stringify(conversation('conv-new', 'New file title', 'new prompt', 'new answer')),
    },
  ])

  const inspected = await deepseekInspectRoute(harness, zip)
  assert.equal(inspected.status, 200)
  assert.equal(inspected.json.ok, true, inspected.raw)
  assert.equal(inspected.json.maxSessions, 1000)
  assert.deepEqual(inspected.json.sessions.map(session => session.id), ['conv-new', 'conv-old'])
  assert.deepEqual(inspected.json.sessions.map(session => session.title), ['New index title', 'Old index title'])
  assert.equal(inspected.json.total, 2)
  assert.equal(harness.attachedSessions.size, 0)

  const response = await deepseekImportRoute(harness, zip, [1])
  const outcome = response.lines.at(-1)
  assert.equal(outcome.outcome.ok, true, JSON.stringify(outcome))
  assert.equal(outcome.outcome.value.sessionIds.length, 1)
  assert.equal(outcome.outcome.value.conversationCount, 1)
  assert.equal(outcome.outcome.value.omittedByLimit, 0)
  const sessionId = outcome.outcome.value.sessionIds[0]
  assert.equal(harness.attachedSessions.has(sessionId), true)
  const imported = harness.sessions.get(sessionId)
  assert.ok(imported)
  assert.equal(imported.events.find(event => event.type === 'session/title').data.title, 'Old index title')
  const state = await getState(harness, sessionId)
  assert.equal(state.status, 200, state.body)
  const messages = Object.values(state.json.messages)
  assert.equal(messages.some(message => message.role === 'user' && message.text === 'old prompt'), true)
  assert.equal(messages.some(message => message.role === 'user' && message.text === 'new prompt'), false)
})

function deepseekMessage(id, parentId, role, content, index) {
  return {
    id,
    parent_id: parentId,
    role,
    status: 'FINISHED',
    inserted_at: `2026-01-01T00:00:${String(index).padStart(2, '0')}Z`,
    fragments: [{ type: role === 'USER' ? 'REQUEST' : 'RESPONSE', content }],
  }
}

function deepseekImportResponse() {
  const chunks = []
  const res = new Writable({
    write(chunk, _encoding, done) {
      chunks.push(Buffer.from(chunk))
      done()
    },
  })
  res.statusCode = 0
  res.headers = {}
  res.headersSent = false
  res.writeHead = function writeHead(status, headers) {
    this.statusCode = status
    this.headers = headers
    this.headersSent = true
  }
  res.flushHeaders = function flushHeaders() {}
  res.text = () => Buffer.concat(chunks).toString('utf8')
  return res
}

async function deepseekBinaryRoute(harness, kind, zip, query = '') {
  const bytes = Buffer.from(zip)
  const req = Readable.from([bytes])
  req.method = 'POST'
  req.url = `/dsh-chatlike/${kind}${query}`
  req.headers = {
    host: '127.0.0.1:8883',
    'content-type': 'application/octet-stream',
    'content-length': String(bytes.length),
  }
  req.socket = { remoteAddress: '127.0.0.1' }
  const res = deepseekImportResponse()
  const finished = new Promise((resolve) => {
    res.once('finish', resolve)
    res.once('close', resolve)
  })
  const handler = harness.routes.get(`/dsh-chatlike/${kind}`)
  assert.ok(handler !== undefined, `deepseek ${kind} route is registered`)
  const handlerPromise = handler(req, res)
  await finished
  await handlerPromise
  return {
    status: res.statusCode,
    headers: res.headers,
    raw: res.text(),
  }
}

async function deepseekImportRoute(harness, zip, selectedIndexes) {
  const params = new URLSearchParams({ workspaceId: harness.importWorkspace.id })
  if (selectedIndexes !== undefined) params.set('selected', selectedIndexes.join(','))
  const response = await deepseekBinaryRoute(harness, 'deepseek-import', zip, `?${params.toString()}`)
  return {
    ...response,
    lines: response.raw.split('\n').filter(line => line.length > 0).map(line => JSON.parse(line)),
  }
}

async function deepseekInspectRoute(harness, zip) {
  const response = await deepseekBinaryRoute(harness, 'deepseek-import-inspect', zip)
  return { ...response, json: JSON.parse(response.raw) }
}
