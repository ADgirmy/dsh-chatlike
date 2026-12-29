import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { foldSurfaceNodes } from '../logic.js'
import {
  parseLineageExchange,
  parseLineagePrompt,
  parseLineageReply,
  parseLineageSession,
} from '../lineage.js'
import {
  DeepseekImportError,
  collectImagePlan,
  convertPreparedConversation,
  importDeepseekExport,
  inspectDeepseekExport,
  prepareConversation,
} from '../deepseek-import.js'
import { createStoredZip } from './zip-fixture.mjs'

const TIME = index => `2026-01-01T00:00:${String(index).padStart(2, '0')}Z`

function message(id, parentId, role, content, index, fragments) {
  return {
    id,
    parent_id: parentId,
    role,
    status: 'FINISHED',
    inserted_at: TIME(index),
    fragments: fragments ?? [{ type: role === 'USER' ? 'REQUEST' : 'RESPONSE', content }],
  }
}

function branchConversation() {
  return {
    id: 'conv-branch',
    title: 'Root conversation',
    current_message_id: 5,
    inserted_at: TIME(0),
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

function eventAt(events, seq) {
  const event = events.find(item => item.seq === seq)
  assert.ok(event, `event ${seq} exists`)
  return event
}

function messageContentOfEvent(event) {
  if (event.type === 'user/message') return event.data.content
  if (event.type === 'assistant/message' || event.type === 'tool/result'
    || event.type === 'system/message') return event.data.message.content
  return []
}

function textOf(content) {
  return (content ?? []).filter(block => block.type === 'text').map(block => block.text).join('\n')
}

test('conversion keeps every DeepSeek message-tree branch as real hidden turns and relation rows', () => {
  const prepared = prepareConversation(branchConversation(), { sessionId: 'session-test' })
  let id = 0
  const converted = convertPreparedConversation(prepared, {
    createId: () => `id${++id}`,
    row: {
      insertedAt: Date.parse(TIME(0)),
      updatedAt: Date.parse(TIME(9)),
    },
    maxTitleBytes: 80,
  })

  const events = converted.events
  const surface = foldSurfaceNodes(events)
  assert.deepEqual(surface.nodes.map(seq => {
    const event = eventAt(events, seq)
    return {
      type: event.type,
      role: event.data.message?.role ?? event.data.role,
      text: textOf(messageContentOfEvent(event)),
    }
  }), [
    { type: 'system/message', role: 'system', text: '' },
    { type: 'user/message', role: 'user', text: '\u200b' },
    { type: 'user/message', role: 'user', text: 'root Q1' },
    { type: 'assistant/message', role: 'assistant', text: 'answer 2' },
    { type: 'user/message', role: 'user', text: 'follow-up Q1' },
    { type: 'assistant/message', role: 'assistant', text: 'answer 5' },
  ])
  assert.equal(events.filter(event => event.type === 'turn/start').length, 6)
  const systemHeads = events.filter(event => event.type === 'system/message')
  assert.equal(systemHeads.length, 1)
  assert.equal(systemHeads[0].surfaceOp, 'append')
  const masked = events.find(event => event.type === 'user/message' && event.surfaceOp?.op === 'replace')
  assert.ok(masked)
  assert.equal(masked.data.source.kind, 'plugin:dsh-chatlike/shadow')
  assert.equal(masked.data.source.op, 'switch-path')
  assert.equal(masked.surfaceOp.startSeq, Math.min(...masked.sourceEventSeqs))
  assert.equal(masked.surfaceOp.endSeq, Math.max(...masked.sourceEventSeqs))
  assert.equal(masked.sourceEventSeqs.includes(systemHeads[0].seq), false)
  assert.equal(masked.sourceEventSeqs.every(seq => {
    const event = eventAt(events, seq)
    return event.surfaceOp === 'append'
  }), true)
  const targetPrompt = eventAt(events, masked.data.source.targetPromptSeq)
  assert.equal(targetPrompt.type, 'user/message')
  assert.equal(textOf(targetPrompt.data.content), 'root Q1')
  const targetAssistant = eventAt(events, masked.data.source.targetAssistantSeq)
  assert.equal(targetAssistant.type, 'assistant/message')
  assert.equal(textOf(targetAssistant.data.message.content), 'answer 2')

  const { lineage } = converted
  assert.equal(lineage.session.headReplyId, 'lineage_session-test_reply_5')
  assert.equal(lineage.session.cursorSeq, events.length)
  assert.equal(lineage.session.nextSequence, lineage.exchanges.length)
  assert.equal(lineage.exchanges.length, 3)
  assert.equal(lineage.prompts.length, 4)
  assert.equal(lineage.replies.length, 6)
  parseLineageSession(lineage.session)
  for (const exchange of lineage.exchanges) parseLineageExchange(exchange)
  for (const prompt of lineage.prompts) parseLineagePrompt(prompt)
  for (const reply of lineage.replies) parseLineageReply(reply)
  const root = lineage.exchanges.find(exchange => exchange.parentReplyId === null)
  assert.ok(root)
  assert.equal(root.activePromptId, 'lineage_session-test_prompt_1')
  assert.equal(root.activeReplyByPrompt['lineage_session-test_prompt_1'], 'lineage_session-test_reply_2')
  assert.equal(root.activeReplyByPrompt['lineage_session-test_prompt_9'], 'lineage_session-test_reply_s9')
  const branchExchange = lineage.exchanges.find(exchange => exchange.parentReplyId === 'lineage_session-test_reply_3')
  assert.ok(branchExchange)
  assert.equal(branchExchange.activePromptId, 'lineage_session-test_prompt_6')
  assert.equal(branchExchange.activeReplyByPrompt['lineage_session-test_prompt_6'], 'lineage_session-test_reply_7')
  const synthetic = lineage.replies.find(reply => reply.id === 'lineage_session-test_reply_s9')
  assert.equal(synthetic.replyKind, 'unfinished')
  assert.equal(synthetic.unfinished, true)
  assert.equal(synthetic.source.messageId, eventAt(events, synthetic.source.seq).data.message.id)

  for (const prompt of lineage.prompts) {
    const source = eventAt(events, prompt.source.seq)
    assert.equal(source.type, 'user/message')
    assert.equal(source.data.id, prompt.source.messageId)
  }
  for (const reply of lineage.replies) {
    const source = eventAt(events, reply.source.seq)
    assert.equal(source.type, 'assistant/message')
    assert.equal(source.data.message.id, reply.source.messageId)
  }
})

test('conversion keeps reasoning, tool steps, links, and both image and file attachments', () => {
  const userContent = (text) => [
    {
      type: 'FILE',
      files: [
        {
          id: 'img1', file_name: 'pic.png', file_size: 3, is_image: true,
          export_path: 'chat_sessions/conv/b_files/pic.png',
        },
        {
          id: 'file1', file_name: 'notes.txt', file_size: 10, is_image: false,
          export_path: null,
        },
      ],
    },
    { type: 'REQUEST', content: text },
  ]
  const file = {
    id: 'conv-tools',
    title: 'Tool conversation',
    current_message_id: 2,
    inserted_at: TIME(0),
    messages: [
      message(1, null, 'USER', '', 1, userContent('read this')),
      message(2, 1, 'ASSISTANT', '', 2, [
        { type: 'THINK', content: 'think', elapsed_secs: 0.2 },
        { type: 'RESPONSE', content: 'Let me look.' },
        {
          type: 'TOOL_SEARCH',
          status: 'FINISHED',
          stage_id: 7,
          queries: ['deepseek export'],
          results: [{ url: 'https://example.com', title: 'Example', snippet: 'Snippet' }],
        },
        { type: 'TOOL_OPEN', status: 'FINISHED', stage_id: 7, url: 'https://example.com/page', title: 'Page' },
        { type: 'READ_LINK', results: [{ url: 'https://example.com/more', title: 'More' }] },
        { type: 'RESPONSE', content: 'Final answer.' },
      ]),
    ],
  }
  const prepared = prepareConversation(file, { sessionId: 'session-tools' })
  assert.deepEqual([...collectImagePlan(prepared).keys()], ['chat_sessions/conv/b_files/pic.png'])
  const image = { attachmentId: 'saved-image-1', mediaType: 'image/png', bytes: 3, width: 1, height: 1, name: 'pic.png' }
  let id = 0
  const converted = convertPreparedConversation(prepared, {
    createId: () => `id${++id}`,
    images: new Map([['img1', image]]),
    row: { insertedAt: Date.parse(TIME(0)), updatedAt: Date.parse(TIME(2)) },
  })
  const events = converted.events
  const user = events.find(event => event.type === 'user/message')
  assert.deepEqual(user.data.content, [
    { type: 'image', attachment: image },
    {
      type: 'file',
      attachment: {
        attachmentId: `sha256:${createHash('sha256').update('deepseek-chat-export:file1').digest('hex')}`,
        name: 'notes.txt',
        bytes: 10,
      },
    },
    { type: 'text', text: 'read this' },
  ])
  const calls = events.filter(event => event.type === 'tool/call')
  const results = events.filter(event => event.type === 'tool/result')
  assert.equal(calls.length, 2)
  assert.equal(results.length, 2)
  assert.deepEqual(calls.map(event => event.data.name), ['web_search', 'web_fetch'])
  assert.equal(results.every((event, index) => event.sourceEventSeqs?.[0] === calls[index].seq), true)
  assert.equal(results.every(event => event.surfaceOp === 'append'), true)
  assert.equal(events.filter(event => event.type === 'assistant/message').length, 2)
  assert.equal(
    textOf(events.filter(event => event.type === 'assistant/message').at(-1).data.message.content),
    '[More](https://example.com/more)\nFinal answer.',
  )
  assert.equal(converted.lineage.replies[0].replyKind, 'original')
})

test('the import selects the newest conversations, stores images, and reports the limit', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-chatlike-import-test-'))
  t.after(async () => {
    await rm(directory, { recursive: true, force: true })
  })
  const imageBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47])
  const newest = branchConversation()
  newest.id = 'conv-newest'
  newest.title = 'Newest conversation'
  const middle = {
    id: 'conv-middle',
    title: 'Middle conversation',
    current_message_id: 2,
    inserted_at: TIME(0),
    messages: [
      message(1, null, 'USER', 'middle prompt', 1, [
        {
          type: 'FILE',
          files: [{
            id: 'img1', file_name: 'pic.png', file_size: imageBytes.length, is_image: true,
            export_path: 'chat_sessions/conv-middle_files/pic.png',
          }],
        },
        { type: 'REQUEST', content: 'middle prompt' },
      ]),
      message(2, 1, 'ASSISTANT', 'middle answer', 2),
    ],
  }
  const oldest = {
    id: 'conv-oldest',
    title: 'Oldest conversation',
    current_message_id: 2,
    inserted_at: TIME(0),
    messages: [
      message(1, null, 'USER', 'old prompt', 1),
      message(2, 1, 'ASSISTANT', 'old answer', 2),
    ],
  }
  const archive = createStoredZip([
    { name: 'manifest.json', data: JSON.stringify({ export_format_version: 3 }) },
    {
      name: 'chat_session_index.json',
      data: JSON.stringify([
        { id: 'conv-oldest', inserted_at: TIME(0), updated_at: '2026-01-01T00:00:01Z' },
        { id: 'conv-middle', inserted_at: TIME(0), updated_at: '2026-01-01T00:00:05Z' },
        { id: 'conv-newest', inserted_at: TIME(0), updated_at: '2026-01-01T00:00:09Z' },
      ]),
    },
    { name: 'chat_sessions/conv-oldest.json', data: JSON.stringify(oldest) },
    { name: 'chat_sessions/conv-middle.json', data: JSON.stringify(middle) },
    { name: 'chat_sessions/conv-newest.json', data: JSON.stringify(newest) },
    { name: 'chat_sessions/conv-middle_files/pic.png', data: imageBytes },
  ])
  const archivePath = join(directory, 'deepseek.zip')
  await writeFile(archivePath, archive)
  const persisted = []
  const savedImages = []
  const progress = []
  let id = 0
  const result = await importDeepseekExport({
    archivePath,
    workspaceId: 'ws-test',
    maxSessions: 2,
    createId: () => `id${++id}`,
    saveImage: async (input) => {
      savedImages.push({ ...input, data: Buffer.from(input.data) })
      return { attachmentId: 'saved-image-1', mediaType: input.mediaType, bytes: input.data.length, width: 1, height: 1 }
    },
    persistConversation: async (conversation) => {
      persisted.push(conversation)
    },
    workspaceRegistered: () => true,
    onProgress: (done, total) => progress.push([done, total]),
  })
  assert.equal(result.sessionIds.length, 2)
  assert.equal(result.sessionIds.every(id => /^session-/u.test(id)), true)
  assert.equal(result.skipped.length, 0)
  assert.equal(result.conversationCount, 2)
  assert.equal(result.omittedByLimit, 1)
  assert.deepEqual(persisted.map(item => item.title), ['Newest conversation', 'Middle conversation'])
  assert.equal(savedImages.length, 1)
  assert.equal(savedImages[0].mediaType, 'image/png')
  assert.deepEqual(savedImages[0].data, imageBytes)
  assert.equal(persisted[1].events.some(event => {
    if (event.type !== 'user/message') return false
    return event.data.content.some(block => block.type === 'image')
  }), true)
  assert.deepEqual(progress, [[0, 2], [1, 2], [2, 2]])
  assert.equal(persisted[0].lineage.replies.length, 6)
})

test('inspection exposes indexed titles and selected indexes bound the import', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-chatlike-import-inspect-'))
  t.after(async () => {
    await rm(directory, { recursive: true, force: true })
  })
  const conversation = (id, title) => ({
    id,
    title,
    current_message_id: 2,
    inserted_at: TIME(0),
    messages: [
      message(1, null, 'USER', `prompt ${id}`, 1),
      message(2, 1, 'ASSISTANT', `answer ${id}`, 2),
    ],
  })
  const archivePath = join(directory, 'deepseek.zip')
  await writeFile(archivePath, createStoredZip([
    { name: 'manifest.json', data: JSON.stringify({ export_format_version: 3 }) },
    {
      name: 'chat_session_index.json',
      data: JSON.stringify([
        { id: 'oldest', inserted_at: TIME(0), updated_at: '2026-01-01T00:00:01Z' },
        { id: 'middle', title: 'Index middle', inserted_at: TIME(0), updated_at: '2026-01-01T00:00:05Z' },
        { id: 'newest', title: 'Index newest', inserted_at: TIME(0), updated_at: '2026-01-01T00:00:09Z' },
      ]),
    },
    { name: 'chat_sessions/oldest.json', data: JSON.stringify(conversation('oldest', 'File oldest')) },
    { name: 'chat_sessions/middle.json', data: JSON.stringify(conversation('middle', 'File middle')) },
    { name: 'chat_sessions/newest.json', data: JSON.stringify(conversation('newest', 'File newest')) },
  ]))

  const inspected = await inspectDeepseekExport({ archivePath })
  assert.equal(inspected.total, 3)
  assert.deepEqual(inspected.sessions, [
    { id: 'newest', title: 'Index newest', updatedAt: Date.parse('2026-01-01T00:00:09Z') },
    { id: 'middle', title: 'Index middle', updatedAt: Date.parse('2026-01-01T00:00:05Z') },
    { id: 'oldest', title: 'File oldest', updatedAt: Date.parse('2026-01-01T00:00:01Z') },
  ])

  const persisted = []
  const progress = []
  let id = 0
  const imported = await importDeepseekExport({
    archivePath,
    workspaceId: 'ws-test',
    maxSessions: 2,
    selectedIndexes: [2, 0],
    createId: () => `id${++id}`,
    persistConversation: async (item) => { persisted.push(item) },
    workspaceRegistered: () => true,
    onProgress: (done, total) => progress.push([done, total]),
  })
  assert.equal(imported.sessionIds.length, 2)
  assert.equal(imported.conversationCount, 2)
  assert.equal(imported.omittedByLimit, 0)
  assert.deepEqual(persisted.map(item => item.title), ['Index newest', 'File oldest'])
  assert.deepEqual(progress, [[0, 2], [1, 2], [2, 2]])

  await assert.rejects(
    importDeepseekExport({
      archivePath,
      workspaceId: 'ws-test',
      maxSessions: 2,
      selectedIndexes: [0, 1, 2],
      createId: () => 'id',
      persistConversation: async () => {},
    }),
    error => error instanceof DeepseekImportError && error.reason === 'request-failed',
  )
})

test('archive failures keep the official failure reasons', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-chatlike-import-failure-'))
  t.after(async () => {
    await rm(directory, { recursive: true, force: true })
  })
  const cases = [
    {
      name: 'missing manifest',
      entries: [{ name: 'chat_session_index.json', data: '[]' }],
      reason: 'missing-manifest',
    },
    {
      name: 'missing index',
      entries: [{ name: 'manifest.json', data: JSON.stringify({ export_format_version: 3 }) }],
      reason: 'missing-index',
    },
    {
      name: 'unsupported version',
      entries: [
        { name: 'manifest.json', data: JSON.stringify({ export_format_version: 4 }) },
        { name: 'chat_session_index.json', data: '[]' },
      ],
      reason: 'unsupported-version',
    },
    {
      name: 'no conversations',
      entries: [
        { name: 'manifest.json', data: JSON.stringify({ export_format_version: 3 }) },
        { name: 'chat_session_index.json', data: '[]' },
      ],
      reason: 'no-conversations',
    },
  ]
  for (const [index, item] of cases.entries()) {
    const archivePath = join(directory, `failure-${index}.zip`)
    await writeFile(archivePath, createStoredZip(item.entries))
    await assert.rejects(
      importDeepseekExport({
        archivePath,
        workspaceId: 'ws-test',
        createId: () => 'id',
        persistConversation: async () => {},
      }),
      error => error instanceof DeepseekImportError && error.reason === item.reason,
    )
  }
})
