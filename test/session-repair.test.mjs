import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { constants as zlibConstants, zstdCompressSync, zstdDecompressSync } from 'node:zlib'
import {
  HEALED_REPLAY_RECORD_TYPE,
  parseSessionLog,
  repairBranchReplayEvents,
  repairSessionLogFile,
} from '../session-repair.js'

function event(seq, type, data, extra = {}) {
  return { seq, time: seq, type, data, ...extra }
}

function corruptEvents() {
  const healthyResult = {
    turn: 1,
    step: 1,
    message: {
      id: 'tr-healthy',
      role: 'tool',
      toolCallId: 'call-1',
      source: {
        kind: 'tool',
        callId: 'call-1',
        branchReplayBy: 'dsh-chatlike',
        branchReplayOriginalSeq: 5,
      },
      content: [{ type: 'text', text: 'healthy result' }],
    },
  }
  const orphanResult = {
    turn: 1,
    step: 1,
    message: {
      id: 'tr-orphan',
      role: 'tool',
      toolCallId: 'call-1',
      source: {
        kind: 'tool',
        callId: 'call-1',
        branchReplayBy: 'dsh-chatlike',
        branchReplayOriginalSeq: 5,
      },
      content: [{ type: 'text', text: 'orphan result' }],
    },
  }
  return [
    event(0, 'turn/start', { turn: 1 }),
    event(1, 'step/start', { turn: 1, step: 1 }),
    event(2, 'user/message', {
      id: 'u1',
      role: 'user',
      content: [{ type: 'text', text: 'prompt' }],
      source: { kind: 'user' },
    }, { surfaceOp: 'append' }),
    event(3, 'assistant/message', {
      turn: 1,
      step: 1,
      message: {
        id: 'a1',
        role: 'assistant',
        content: [{ type: 'tool-call', id: 'call-1', name: 'lookup', arguments: '{}' }],
        source: { kind: 'model', provider: 'p', model: 'm' },
      },
      stream: [],
    }, { surfaceOp: 'append' }),
    event(4, 'tool/call', { turn: 1, step: 1, callId: 'call-1', name: 'lookup', arguments: '{}' }),
    event(5, 'tool/result', healthyResult, { surfaceOp: 'append', sourceEventSeqs: [3] }),
    event(6, 'step/end', { turn: 1, step: 1 }),
    event(7, 'turn/end', { turn: 1, reason: { kind: 'completed' } }),
    event(8, 'turn/start', { turn: 2 }),
    event(9, 'step/start', { turn: 2, step: 1 }),
    event(10, 'tool/result', orphanResult, { surfaceOp: 'append', sourceEventSeqs: [3] }),
    event(11, 'step/end', { turn: 2, step: 1 }),
    event(12, 'turn/end', { turn: 2, reason: { kind: 'completed' } }),
    event(13, 'compaction/prune', {
      shadowedRange: { start: 2, end: 10 },
      shadowedSeqs: [2, 3, 5, 10],
      shadowedTokenCount: 100,
    }),
    event(14, 'user/message', {
      id: 'carrier',
      role: 'user',
      content: [{ type: 'text', text: '\u200b' }],
      source: { kind: 'plugin:dsh-chatlike/shadow' },
    }, {
      surfaceOp: { op: 'replace', startSeq: 2, endSeq: 10 },
      sourceEventSeqs: [2, 3, 5, 10],
    }),
  ]
}

const HEADER = {
  type: 'session',
  version: 4,
  id: 's1',
  createdAt: 1,
  cwd: 'C:/work',
  isSeeded: false,
  delegationDepth: 0,
  agentPreset: 'standard',
}

function encodeZstdLog(headerLine, events) {
  const options = { params: { [zlibConstants.ZSTD_c_checksumFlag]: 1 } }
  const header = zstdCompressSync(Buffer.from(`${headerLine}\n`), options)
  const body = events.length === 0
    ? Buffer.alloc(0)
    : zstdCompressSync(Buffer.from(`${events.map(item => JSON.stringify(item)).join('\n')}\n`), options)
  return Buffer.concat([header, body])
}

test('repairBranchReplayEvents neutralizes the orphan result and keeps references exact', () => {
  const events = corruptEvents()
  const result = repairBranchReplayEvents(events, { estimateMessage: () => 7 })
  assert.equal(result.repaired, true)
  assert.deepEqual(result.repairedSeqs, [10])
  assert.equal(events.length, 15)
  assert.equal(events[10].type, HEALED_REPLAY_RECORD_TYPE)
  assert.equal(events[10].ignorable, true)
  assert.equal(events[10].seq, 10)
  assert.equal(Object.hasOwn(events[10], 'surfaceOp'), false)
  assert.equal(Object.hasOwn(events[10], 'sourceEventSeqs'), false)
  assert.equal(events[10].data.originalSeq, 10)
  assert.equal(events[10].data.originalTurn, 1)
  assert.equal(events[5].type, 'tool/result')
  assert.equal(events[5].data.message.content[0].text, 'healthy result')
  assert.deepEqual(events[13].data.shadowedRange, { start: 2, end: 5 })
  assert.deepEqual(events[13].data.shadowedSeqs, [2, 3, 5])
  assert.equal(events[13].data.shadowedTokenCount, 93)
  assert.deepEqual(events[14].surfaceOp, { op: 'replace', startSeq: 2, endSeq: 5 })
  assert.deepEqual(events[14].sourceEventSeqs, [2, 3, 5])
})

test('repairBranchReplayEvents is a no-op for a settled replay result', () => {
  const events = corruptEvents()
  events[10].data.turn = 2
  const result = repairBranchReplayEvents(events)
  assert.equal(result.repaired, false)
  assert.equal(result.events, events)
  assert.deepEqual(result.repairedSeqs, [])
  assert.equal(events[10].type, 'tool/result')
})

test('parseSessionLog expands physical sourceEventSeqs ranges', () => {
  const h = JSON.stringify(HEADER)
  const events = [
    event(0, 'turn/start', { turn: 1 }),
    event(1, 'user/message', {
      id: 'u1',
      role: 'user',
      content: [{ type: 'text', text: 'x' }],
      source: { kind: 'user' },
    }, { surfaceOp: 'append', sourceEventSeqs: [[2, 4], 6] }),
  ]
  const parsed = parseSessionLog(`${h}\n${events.map(item => JSON.stringify(item)).join('\n')}\n`, 's1')
  assert.deepEqual(parsed.events[1].sourceEventSeqs, [2, 3, 4, 6])
})

test('repairSessionLogFile rewrites a zstd log, validates it, and keeps a backup', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-chatlike-repair-'))
  try {
    const path = join(directory, 'session.v4.jsonl.zstd')
    const original = encodeZstdLog(JSON.stringify(HEADER), corruptEvents())
    await writeFile(path, original)
    let validations = 0
    const validate = (header, events, inherited) => {
      validations += 1
      assert.equal(header.id, 's1')
      assert.equal(inherited, 0)
      assert.equal(events[10].type, HEALED_REPLAY_RECORD_TYPE)
      assert.equal(events[10].ignorable, true)
    }
    const result = await repairSessionLogFile({
      path,
      sessionId: 's1',
      validate,
      estimateMessage: () => 7,
    })
    assert.equal(result.repaired, true)
    assert.deepEqual(result.repairedSeqs, [10])
    assert.equal(validations, 1)
    assert.ok(result.backupPath)
    assert.deepEqual(await readFile(result.backupPath), original)
    const repaired = await readFile(path)
    assert.notDeepEqual(repaired, original)
    const parsed = parseSessionLog(zstdDecompressSync(repaired).toString('utf8'), 's1')
    assert.equal(parsed.events[10].type, HEALED_REPLAY_RECORD_TYPE)
    assert.equal(parsed.events[10].ignorable, true)
    assert.deepEqual(parsed.events[13].data.shadowedSeqs, [2, 3, 5])
    assert.equal(parsed.events[13].data.shadowedTokenCount, 93)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('repairSessionLogFile refuses to write when async validation rejects', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-chatlike-repair-'))
  try {
    const path = join(directory, 'session.v4.jsonl.zstd')
    const original = encodeZstdLog(JSON.stringify(HEADER), corruptEvents())
    await writeFile(path, original)
    await assert.rejects(
      repairSessionLogFile({
        path,
        sessionId: 's1',
        validate: async () => {
          throw new Error('format rejected')
        },
      }),
      /format rejected/,
    )
    assert.deepEqual(await readFile(path), original)
    assert.deepEqual(await readdir(directory), ['session.v4.jsonl.zstd'])
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('repairSessionLogFile leaves a healthy log untouched', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-chatlike-repair-'))
  try {
    const path = join(directory, 'session.v4.jsonl.zstd')
    const events = corruptEvents()
    events[10].data.turn = 2
    const original = encodeZstdLog(JSON.stringify(HEADER), events)
    await writeFile(path, original)
    const result = await repairSessionLogFile({
      path,
      sessionId: 's1',
      validate: () => {},
    })
    assert.deepEqual(result, { repaired: false, repairedSeqs: [] })
    assert.deepEqual(await readFile(path), original)
    assert.deepEqual(await readdir(directory), ['session.v4.jsonl.zstd'])
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})
