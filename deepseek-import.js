// DeepSeek chat export import for dsh-chatlike.
//
// The official DeepSeek importer keeps only the branch named by
// `current_message_id`. Chatlike keeps every message-tree branch: the selected
// path becomes the live surface, every other version becomes a real hidden DSH
// turn that Chatlike can switch back to, and the relation store records the
// complete version tree. A branch version is never synthesized from a content
// anchor when a real turn can carry its reasoning, tool steps, attachments and
// stable message id.

import { createHash, randomUUID } from 'node:crypto'
import { open as openFile } from 'node:fs/promises'
import { fromFdPromise } from 'yauzl'
import { LINEAGE_VERSION } from './lineage.js'
import { pathSwitchCarrier } from './logic.js'

/** The only DeepSeek export manifest format this importer reads. */
export const DEEPSEEK_EXPORT_FORMAT_VERSION = 3

/** Defaults matching the official DeepSeek importer. */
export const DEEPSEEK_IMPORT_DEFAULTS = Object.freeze({
  maxSessions: 1000,
  maxEntryBytes: 256 * 1024 * 1024,
  maxTitleBytes: 80,
})

const MANIFEST_ENTRY = 'manifest.json'
const INDEX_ENTRY = 'chat_session_index.json'
const CONVERSATION_ENTRY = id => `chat_sessions/${id}.json`
const IMPORTED_MODEL_SOURCE = Object.freeze({ provider: 'deepseek-chat-export', model: 'deepseek-chat-export' })
const SYNTHETIC_FILE_ID_PREFIX = 'deepseek-chat-export:'

/**
 * An archive-level failure. The browser maps `reason` to a localized message;
 * a conversation-level failure is recorded as a skipped row instead.
 */
export class DeepseekImportError extends Error {
  constructor(reason, message, options = {}) {
    super(message, options)
    this.name = 'DeepseekImportError'
    this.reason = reason
    if (options.limit !== undefined) this.limit = options.limit
  }
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function parseExportTime(value) {
  if (typeof value !== 'string') return undefined
  const time = Date.parse(value)
  return Number.isSafeInteger(time) && time >= 0 ? time : undefined
}

function nonEmpty(value) {
  return typeof value === 'string' && value.trim().length > 0 ? value : undefined
}

function fileDisplayName(name) {
  if (typeof name !== 'string') return 'file'
  const leaf = name.slice(Math.max(name.lastIndexOf('/'), name.lastIndexOf('\\')) + 1)
  const clean = leaf.replace(/[\u0000-\u001f\u007f]/gu, '').trim()
  return clean.length === 0 ? 'file' : clean
}

function imageMediaTypeOf(name) {
  if (typeof name !== 'string') return undefined
  const match = /\.([a-z0-9]+)$/iu.exec(name)
  switch (match?.[1]?.toLowerCase()) {
    case 'png': return 'image/png'
    case 'jpg':
    case 'jpeg': return 'image/jpeg'
    case 'gif': return 'image/gif'
    case 'webp': return 'image/webp'
    default: return undefined
  }
}

function normalizeTitle(value, maxBytes) {
  if (typeof value !== 'string') return null
  const text = value.replace(/\s+/gu, ' ').trim()
  if (text.length === 0) return null
  let out = ''
  let bytes = 0
  for (const char of text) {
    const size = Buffer.byteLength(char)
    if (bytes + size > maxBytes) break
    out += char
    bytes += size
  }
  return out.length === 0 ? null : out
}

function syntheticFileRef(file) {
  const digest = createHash('sha256').update(`${SYNTHETIC_FILE_ID_PREFIX}${file.id}`).digest('hex')
  return {
    attachmentId: `sha256:${digest}`,
    name: fileDisplayName(file.file_name),
    bytes: Number.isSafeInteger(file.file_size) && file.file_size >= 0 ? file.file_size : 0,
  }
}

function textContentOf(content) {
  let text = ''
  for (const block of content ?? []) {
    if (block?.type !== 'text' || typeof block.text !== 'string') continue
    if (text.length > 0 && block.text.length > 0) text += '\n'
    text += block.text
  }
  return text
}

function formatSearchResult(results) {
  const lines = []
  for (const result of results) {
    if (!isRecord(result)) continue
    const url = nonEmpty(result.url)
    const title = nonEmpty(result.title)
    const snippet = nonEmpty(result.snippet)
    const publishedAt = nonEmpty(result.published_at)
    if (url === undefined && title === undefined && snippet === undefined) continue
    if (url !== undefined) lines.push(title === undefined ? url : `[${title}](${url})`)
    else lines.push(title)
    if (snippet !== undefined) lines.push(snippet)
    if (publishedAt !== undefined) lines.push(publishedAt)
  }
  return lines.length === 0 ? 'The search returned no results.' : lines.join('\n')
}

function linkLines(results) {
  const lines = []
  for (const result of results) {
    if (!isRecord(result)) continue
    const url = nonEmpty(result.url)
    const title = nonEmpty(result.title)
    if (url !== undefined) lines.push(`[${title ?? url}](${url})`)
    else if (title !== undefined) lines.push(title)
  }
  return lines.length === 0 ? undefined : lines.join('\n')
}

/**
 * Open a DeepSeek export archive through a file descriptor. Only the central
 * directory is read eagerly; a conversation or image is decompressed on demand.
 */
export async function openDeepseekArchive(fd, maxEntryBytes, signal) {
  signal?.throwIfAborted?.()
  const entries = new Map()
  let zip
  let duplicate
  try {
    zip = await fromFdPromise(fd, { lazyEntries: true, autoClose: false })
    for await (const entry of zip.eachEntry()) {
      if (entries.has(entry.fileName)) duplicate ??= entry.fileName
      entries.set(entry.fileName, entry)
    }
  } catch (error) {
    throw new DeepseekImportError('unreadable-archive', 'the uploaded file is not a readable ZIP archive', { cause: error })
  }
  if (duplicate !== undefined) {
    throw new DeepseekImportError('unreadable-archive', `the archive has more than one entry named ${duplicate}`)
  }
  signal?.throwIfAborted?.()

  async function readEntry(entry, readSignal) {
    readSignal?.throwIfAborted?.()
    if (entry.uncompressedSize > maxEntryBytes) {
      throw new DeepseekImportError(
        'too-large',
        `${entry.fileName} declares ${entry.uncompressedSize} uncompressed bytes, more than the ${maxEntryBytes}-byte entry limit`,
        { limit: maxEntryBytes },
      )
    }
    let stream
    try {
      stream = await zip.openReadStreamPromise(entry)
      const data = new Uint8Array(entry.uncompressedSize)
      let received = 0
      for await (const chunk of stream) {
        readSignal?.throwIfAborted?.()
        if (received + chunk.length > data.length) throw new Error(`${entry.fileName} yielded more bytes than declared`)
        data.set(chunk, received)
        received += chunk.length
      }
      if (received !== data.length) throw new Error(`${entry.fileName} yielded fewer bytes than declared`)
      return data
    } catch (error) {
      readSignal?.throwIfAborted?.()
      throw error
    } finally {
      stream?.destroy?.()
    }
  }

  return {
    has(name) {
      return entries.has(name)
    },
    async read(name, readSignal) {
      readSignal?.throwIfAborted?.()
      const entry = entries.get(name)
      if (entry === undefined) return undefined
      try {
        return await readEntry(entry, readSignal)
      } catch (error) {
        if (error instanceof DeepseekImportError) throw error
        throw new DeepseekImportError('unreadable-archive', `${name} cannot be decompressed`, { cause: error })
      }
    },
  }
}

function decodeJson(bytes) {
  return JSON.parse(new TextDecoder().decode(bytes))
}

export function parseDeepseekManifest(bytes) {
  let manifest
  try {
    manifest = decodeJson(bytes)
  } catch (error) {
    throw new DeepseekImportError('missing-manifest', 'manifest.json is not valid JSON', { cause: error })
  }
  if (!isRecord(manifest)) throw new DeepseekImportError('missing-manifest', 'manifest.json must be an object')
  if (manifest.export_format_version !== DEEPSEEK_EXPORT_FORMAT_VERSION) {
    throw new DeepseekImportError(
      'unsupported-version',
      `unsupported DeepSeek export format version: ${String(manifest.export_format_version)}`,
    )
  }
  return manifest
}

export function parseDeepseekSessionIndex(bytes) {
  let rows
  try {
    rows = decodeJson(bytes)
  } catch (error) {
    throw new DeepseekImportError('missing-index', 'chat_session_index.json is not valid JSON', { cause: error })
  }
  if (!Array.isArray(rows)) throw new DeepseekImportError('missing-index', 'chat_session_index.json must be an array')
  const parsed = []
  for (const row of rows) {
    if (!isRecord(row) || typeof row.id !== 'string' || row.id.length === 0) {
      throw new DeepseekImportError('missing-index', 'chat_session_index.json has an invalid row')
    }
    const updatedAt = parseExportTime(row.updated_at)
    const insertedAt = parseExportTime(row.inserted_at)
    if (updatedAt === undefined || insertedAt === undefined) {
      throw new DeepseekImportError('missing-index', `chat_session_index.json row ${row.id} has an invalid timestamp`)
    }
    parsed.push({
      id: row.id,
      insertedAt,
      updatedAt,
      title: typeof row.title === 'string' ? row.title : null,
    })
  }
  return parsed
}

function parseConversationFile(bytes) {
  let data
  try {
    data = decodeJson(bytes)
  } catch (error) {
    throw new Error('conversation file is not valid JSON', { cause: error })
  }
  if (!isRecord(data)) throw new Error('conversation file must be an object')
  if (typeof data.id !== 'string' || data.id.length === 0) throw new Error('conversation id is missing')
  if (data.title !== null && data.title !== undefined && typeof data.title !== 'string') {
    throw new Error('conversation title is invalid')
  }
  if (!Array.isArray(data.messages)) throw new Error('conversation messages must be an array')
  return data
}

function validateMessage(raw) {
  if (!isRecord(raw)) throw new Error('conversation message is not an object')
  if (!Number.isSafeInteger(raw.id) || raw.id < 0) throw new Error(`message id is invalid: ${String(raw.id)}`)
  if (raw.parent_id !== null && raw.parent_id !== undefined
    && (!Number.isSafeInteger(raw.parent_id) || raw.parent_id < 0)) {
    throw new Error(`message ${raw.id} has an invalid parent id`)
  }
  if (raw.role !== 'USER' && raw.role !== 'ASSISTANT') throw new Error(`message ${raw.id} has an invalid role`)
  if (typeof raw.status !== 'string') throw new Error(`message ${raw.id} has an invalid status`)
  if (!Array.isArray(raw.fragments)) throw new Error(`message ${raw.id} has invalid fragments`)
  const time = parseExportTime(raw.inserted_at)
  if (time === undefined) throw new Error(`message ${raw.id} has an invalid inserted_at`)
  return {
    id: raw.id,
    parent_id: raw.parent_id ?? null,
    role: raw.role,
    status: raw.status,
    time,
    fragments: raw.fragments,
  }
}

function validateFragments(node) {
  for (const fragment of node.fragments) {
    if (!isRecord(fragment) || typeof fragment.type !== 'string') {
      throw new Error(`message ${node.id} has an invalid fragment`)
    }
  }
}

function emptyReplyStep() {
  return { content: [], calls: [], stage: null }
}

function makeSearchCall(fragment, createId) {
  const queries = Array.isArray(fragment.queries)
    ? fragment.queries.filter(query => typeof query === 'string' && query.trim().length > 0)
    : []
  if (!Array.isArray(fragment.queries)) throw new Error('TOOL_SEARCH queries must be an array')
  const block = {
    type: 'tool-call',
    id: createId(),
    name: 'web_search',
    arguments: JSON.stringify({ queries }),
  }
  if (fragment.status === 'FAILED') {
    return {
      block,
      result: [{ type: 'text', text: 'Error: the export records this search as failed.' }],
      isError: true,
    }
  }
  if (queries.length === 0) return undefined
  if (!Array.isArray(fragment.results)) throw new Error('TOOL_SEARCH results must be an array')
  return {
    block,
    result: [{ type: 'text', text: formatSearchResult(fragment.results) }],
    isError: false,
  }
}

function makeOpenCall(fragment, createId) {
  const url = nonEmpty(fragment.url)
  if (fragment.status === 'WIP' || url === undefined) return undefined
  const block = {
    type: 'tool-call',
    id: createId(),
    name: 'web_fetch',
    arguments: JSON.stringify({ url }),
  }
  if (fragment.status !== 'FINISHED') {
    return {
      block,
      result: [{ type: 'text', text: 'Error: the page could not be opened.' }],
      isError: true,
    }
  }
  const title = nonEmpty(fragment.title)
  const notice = 'The page content is not included in the DeepSeek chat export.'
  return {
    block,
    result: [{ type: 'text', text: title === undefined ? notice : `${title}\n\n${notice}` }],
    isError: false,
  }
}

function replyStepsOf(node, createId) {
  validateFragments(node)
  const steps = []
  const current = { content: [], calls: [], stage: null }
  let template = false
  const pushStep = () => {
    if (current.content.length === 0 && current.calls.length === 0) return
    steps.push({ content: current.content, calls: current.calls, stage: current.stage })
    current.content = []
    current.calls = []
    current.stage = null
  }
  const appendContent = block => {
    if (current.calls.length > 0) pushStep()
    current.content.push(block)
  }
  const appendCall = (call, stage) => {
    if (stage !== null) {
      if (current.stage !== null && stage !== current.stage) pushStep()
      current.stage = stage
    }
    current.calls.push(call)
  }
  for (const fragment of node.fragments) {
    switch (fragment.type) {
      case 'THINK':
        if (typeof fragment.content !== 'string') throw new Error(`message ${node.id} THINK content is invalid`)
        if (fragment.content.length > 0) appendContent({ type: 'reasoning', text: fragment.content })
        break
      case 'RESPONSE':
        if (typeof fragment.content !== 'string') throw new Error(`message ${node.id} RESPONSE content is invalid`)
        if (fragment.content.length > 0) appendContent({ type: 'text', text: fragment.content })
        break
      case 'TOOL_SEARCH': {
        if (fragment.status === 'WIP') break
        const call = makeSearchCall(fragment, createId)
        if (call !== undefined) appendCall(call, fragment.stage_id ?? null)
        break
      }
      case 'TOOL_OPEN': {
        if (typeof fragment.url !== 'string' && fragment.url !== null && fragment.url !== undefined) {
          throw new Error(`message ${node.id} TOOL_OPEN url is invalid`)
        }
        const call = makeOpenCall(fragment, createId)
        if (call !== undefined) appendCall(call, fragment.stage_id ?? null)
        break
      }
      case 'READ_LINK': {
        if (!Array.isArray(fragment.results)) throw new Error(`message ${node.id} READ_LINK results are invalid`)
        const text = linkLines(fragment.results)
        if (text !== undefined) appendContent({ type: 'text', text })
        break
      }
      case 'TEMPLATE_RESPONSE':
        if (typeof fragment.content !== 'string') throw new Error(`message ${node.id} TEMPLATE_RESPONSE content is invalid`)
        template = true
        break
      case 'TOOL_FIND':
      case 'TOOL_IMAGE_SEARCH':
      case 'PARTIAL_FILE_READ':
      case 'TIP':
      case 'REQUEST':
      case 'FILE':
        break
      default:
        break
    }
  }
  pushStep()
  if (steps.length === 0) steps.push({ content: [], calls: [], stage: null })
  const last = steps[steps.length - 1]
  const hasText = last.content.some(block => block.type === 'text' && block.text.trim().length > 0)
  const kind = !template && node.status === 'FINISHED' && hasText ? 'original' : 'unfinished'
  return { steps, kind }
}

function userContentOf(node, images, createId) {
  validateFragments(node)
  const attachments = []
  const lines = []
  for (const fragment of node.fragments) {
    if (fragment.type === 'REQUEST') {
      if (typeof fragment.content !== 'string') throw new Error(`message ${node.id} REQUEST content is invalid`)
      lines.push(fragment.content)
    } else if (fragment.type === 'FILE') {
      if (!Array.isArray(fragment.files)) throw new Error(`message ${node.id} FILE list is invalid`)
      for (const file of fragment.files) {
        if (!isRecord(file) || typeof file.id !== 'string' || typeof file.file_name !== 'string'
          || typeof file.is_image !== 'boolean') {
          throw new Error(`message ${node.id} FILE entry is invalid`)
        }
        if (file.export_path !== null && file.export_path !== undefined && typeof file.export_path !== 'string') {
          throw new Error(`message ${node.id} FILE export_path is invalid`)
        }
        const image = file.is_image ? images.get(file.id) : undefined
        attachments.push(image === undefined
          ? { type: 'file', attachment: syntheticFileRef(file) }
          : { type: 'image', attachment: image })
      }
    }
  }
  const text = lines.join('\n')
  if (text.trim().length > 0) return [...attachments, { type: 'text', text }]
  return attachments.length > 0 ? attachments : [{ type: 'text', text: '' }]
}

/**
 * Validate one conversation tree and build its relation-tree descriptors.
 * Every USER node is one prompt version; every ASSISTANT child is one reply
 * version; USER siblings under one reply form one exchange. A prompt without a
 * reply gets a synthetic unfinished reply version so it remains switchable.
 */
export function prepareConversation(file, { sessionId }) {
  if (typeof sessionId !== 'string' || sessionId.length === 0) throw new Error('sessionId is required')
  const nodes = file.messages.map(validateMessage)
  const byId = new Map()
  for (const node of nodes) {
    if (byId.has(node.id)) throw new Error(`duplicate message id ${node.id}`)
    byId.set(node.id, node)
  }
  for (const node of nodes) {
    if (node.parent_id !== null && !byId.has(node.parent_id)) {
      throw new Error(`message ${node.id} parent ${node.parent_id} does not exist`)
    }
  }
  // A child always has a greater id than its parent in a DeepSeek export; the
  // explicit color walk still rejects a malformed cycle before building a tree.
  const color = new Map()
  for (const start of nodes) {
    if (color.get(start.id) === 2) continue
    const trail = []
    let current = start
    while (current !== undefined) {
      if (color.get(current.id) === 1) throw new Error('message tree contains a cycle')
      if (color.get(current.id) === 2) break
      color.set(current.id, 1)
      trail.push(current)
      current = current.parent_id === null ? undefined : byId.get(current.parent_id)
    }
    for (const node of trail) color.set(node.id, 2)
  }
  const roots = []
  const children = new Map()
  for (const node of nodes) {
    if (node.parent_id === null) {
      roots.push(node)
      continue
    }
    const list = children.get(node.parent_id)
    if (list === undefined) children.set(node.parent_id, [node])
    else list.push(node)
  }
  roots.sort((left, right) => left.id - right.id)
  for (const list of children.values()) list.sort((left, right) => left.id - right.id)
  const rootUsers = roots.filter(node => node.role === 'USER')
  if (rootUsers.length === 0) throw new Error('conversation has no user prompt root')

  const reachable = new Set()
  const stack = [...rootUsers]
  while (stack.length > 0) {
    const node = stack.pop()
    if (reachable.has(node.id)) continue
    reachable.add(node.id)
    for (const child of children.get(node.id) ?? []) {
      if (child.role === node.role) {
        throw new Error(`message ${child.id} has the same role as its parent ${node.id}`)
      }
      stack.push(child)
    }
  }
  const currentId = Number.isSafeInteger(file.current_message_id) ? file.current_message_id : undefined
  const current = currentId === undefined ? undefined : byId.get(currentId)
  let newestReachable
  for (const id of reachable) {
    const node = byId.get(id)
    if (newestReachable === undefined || node.id > newestReachable.id) newestReachable = node
  }
  const target = current !== undefined && reachable.has(current.id) ? current : newestReachable
  if (target === undefined) throw new Error('conversation has no importable branch')
  const selectedPath = []
  for (let node = target; node !== undefined; node = node.parent_id === null ? undefined : byId.get(node.parent_id)) {
    selectedPath.push(node)
  }
  selectedPath.reverse()
  if (selectedPath[0]?.role !== 'USER') throw new Error('selected branch root is not a user prompt')
  for (let index = 1; index < selectedPath.length; index += 1) {
    if (selectedPath[index].role === selectedPath[index - 1].role) {
      throw new Error('selected branch roles do not alternate')
    }
  }
  const selectedUserIds = new Set()
  const selectedReplyNodeByUser = new Map()
  for (let index = 0; index < selectedPath.length; index += 1) {
    const node = selectedPath[index]
    if (node.role !== 'USER') continue
    selectedUserIds.add(node.id)
    const next = selectedPath[index + 1]
    if (next?.role === 'ASSISTANT' && next.parent_id === node.id) selectedReplyNodeByUser.set(node.id, next.id)
  }

  const exchanges = []
  const prompts = []
  const replies = []
  const promptByUserNodeId = new Map()
  let exchangeCounter = 0
  const buildExchange = (parentReplyId, userNodes) => {
    const sequence = exchangeCounter
    exchangeCounter += 1
    const exchange = {
      id: `lineage_${sessionId}_exchange_${sequence}`,
      sequence,
      parentReplyId,
      prompts: [],
    }
    exchanges.push(exchange)
    for (const [promptIndex, userNode] of userNodes.entries()) {
      const prompt = {
        id: `lineage_${sessionId}_prompt_${userNode.id}`,
        node: userNode,
        exchange,
        order: promptIndex,
        replies: [],
      }
      prompts.push(prompt)
      promptByUserNodeId.set(userNode.id, prompt)
      exchange.prompts.push(prompt)
      const assistants = (children.get(userNode.id) ?? []).filter(node => node.role === 'ASSISTANT')
      const selectedNodeId = selectedReplyNodeByUser.get(userNode.id)
      for (const [replyIndex, assistant] of assistants.entries()) {
        const reply = {
          id: `lineage_${sessionId}_reply_${assistant.id}`,
          node: assistant,
          prompt,
          order: replyIndex,
          synthetic: false,
          selected: assistant.id === selectedNodeId,
        }
        prompt.replies.push(reply)
        replies.push(reply)
      }
      if (assistants.length === 0 || (selectedUserIds.has(userNode.id) && selectedNodeId === undefined)) {
        const selected = selectedUserIds.has(userNode.id) && selectedNodeId === undefined
        const reply = {
          id: `lineage_${sessionId}_reply_s${userNode.id}`,
          node: null,
          prompt,
          order: assistants.length,
          synthetic: true,
          selected,
        }
        prompt.replies.push(reply)
        replies.push(reply)
      }
      for (const reply of prompt.replies) {
        if (reply.node === null) continue
        const userChildren = (children.get(reply.node.id) ?? []).filter(node => node.role === 'USER')
        if (userChildren.length > 0) reply.childExchange = buildExchange(reply.id, userChildren)
      }
    }
    return exchange
  }
  const rootExchange = buildExchange(null, rootUsers)
  const activeTurns = []
  for (const node of selectedPath) {
    if (node.role !== 'USER') continue
    const prompt = promptByUserNodeId.get(node.id)
    const selectedReply = prompt?.replies.find(reply => reply.selected)
    if (prompt === undefined || selectedReply === undefined) {
      throw new Error('selected branch is missing a reply version')
    }
    activeTurns.push({ prompt, reply: selectedReply })
  }
  if (activeTurns.length === 0) throw new Error('selected branch has no user turns')
  for (const exchange of exchanges) {
    const selectedPrompt = exchange.prompts.find(prompt => prompt.replies.some(reply => reply.selected))
    exchange.activePromptId = selectedPrompt?.id ?? exchange.prompts[0]?.id ?? null
    exchange.activeReplyByPrompt = {}
    for (const prompt of exchange.prompts) {
      const reply = prompt.replies.find(item => item.selected) ?? prompt.replies[0]
      if (reply !== undefined) exchange.activeReplyByPrompt[prompt.id] = reply.id
    }
  }
  let earliestTime
  for (const id of reachable) {
    const time = byId.get(id).time
    if (earliestTime === undefined || time < earliestTime) earliestTime = time
  }
  return {
    sessionId,
    file,
    nodesById: byId,
    children,
    rootExchange,
    exchanges,
    prompts,
    replies,
    promptByUserNodeId,
    activeTurns,
    selectedPath,
    earliestTime,
  }
}

/** Collect the image files referenced by any reachable user message. */
export function collectImagePlan(prepared) {
  const plan = new Map()
  for (const prompt of prepared.prompts) {
    for (const fragment of prompt.node.fragments) {
      if (!isRecord(fragment) || fragment.type !== 'FILE' || !Array.isArray(fragment.files)) continue
      for (const file of fragment.files) {
        if (!isRecord(file) || file.is_image !== true || typeof file.export_path !== 'string') continue
        const path = file.export_path
        const current = plan.get(path)
        if (current === undefined) {
          plan.set(path, {
            fileIds: new Set([file.id].filter(value => typeof value === 'string')),
            name: typeof file.file_name === 'string' ? file.file_name : undefined,
          })
        } else if (typeof file.id === 'string') {
          current.fileIds.add(file.id)
        }
      }
    }
  }
  return plan
}

async function loadImages(prepared, archive, saveImage, signal, warn) {
  const images = new Map()
  if (typeof saveImage !== 'function') return images
  for (const [path, info] of collectImagePlan(prepared)) {
    signal?.throwIfAborted?.()
    const mediaType = imageMediaTypeOf(path) ?? imageMediaTypeOf(info.name)
    if (mediaType === undefined) continue
    try {
      const bytes = await archive.read(path, signal)
      if (bytes === undefined) {
        warn?.(`deepseek-import: image ${path} is not in the archive`)
        continue
      }
      const ref = await saveImage({
        data: bytes,
        mediaType,
        name: fileDisplayName(info.name ?? path),
      })
      for (const id of info.fileIds) images.set(id, ref)
    } catch (error) {
      if (signal?.aborted) throw error
      warn?.(`deepseek-import: image ${path} could not be stored: ${error instanceof Error ? error.message : String(error)}`)
    }
  }
  return images
}

/**
 * Convert the prepared message tree into a DSH seed log and the Chatlike
 * relation rows. Every non-selected reply version gets its own real hidden
 * turn. The first hidden turn carries the protected system head; after the
 * hidden turns a Chatlike path-switch carrier masks them, and the selected
 * path is appended as the live surface. The carrier keeps the hidden turns
 * available for branch switching without leaving an invalid system/message
 * replacement in the stored log.
 */
export function convertPreparedConversation(prepared, { createId, images = new Map(), maxTitleBytes = 80, row }) {
  if (typeof createId !== 'function') throw new Error('createId is required')
  const userContent = new Map()
  for (const prompt of prepared.prompts) {
    userContent.set(prompt.node.id, userContentOf(prompt.node, images, createId))
  }
  const replyData = new Map()
  for (const reply of prepared.replies) {
    replyData.set(reply.id, reply.node === null
      ? { steps: [{ content: [], calls: [], stage: null }], kind: 'unfinished' }
      : replyStepsOf(reply.node, createId))
  }
  const events = []
  const hiddenSurfaceSeqs = []
  const hiddenReplyRefs = new Map()
  const activeReplyRefs = new Map()
  let nextTurn = 0

  const add = (type, data, time, options = {}) => {
    const seq = events.length
    const event = { seq, time, type, data }
    if (options.surfaceOp !== undefined) event.surfaceOp = options.surfaceOp
    if (options.sourceEventSeqs !== undefined) event.sourceEventSeqs = options.sourceEventSeqs
    events.push(event)
    if (options.surfaceOp === 'append' && options.hiddenSurface === true) hiddenSurfaceSeqs.push(seq)
    return seq
  }

  const emitTurn = ({ turn, prompt, reply, active, systemEffect, protectHead = false }) => {
    const userNode = prompt.node
    const replyNode = reply.node
    const userTime = userNode.time
    const replyTime = replyNode === null ? userTime : replyNode.time
    const steps = replyData.get(reply.id).steps
    const kind = replyData.get(reply.id).kind
    add('turn/start', { turn }, userTime)
    let stepNumber = 1
    add('step/start', { turn, step: stepNumber }, userTime)
    if (systemEffect !== undefined) {
      const message = { id: createId(), role: 'system', content: [], source: { kind: 'system-prompt' } }
      add('system/message', { turn, step: stepNumber, message }, userTime, {
        surfaceOp: 'append',
        hiddenSurface: !active && !protectHead,
      })
    }
    const userMessageId = createId()
    const userSeq = add('user/message', {
      id: userMessageId,
      role: 'user',
      content: structuredClone(userContent.get(userNode.id)),
      source: { kind: 'user' },
    }, userTime, { surfaceOp: 'append', hiddenSurface: !active })
    let closingAssistantSeq
    let closingAssistantMessageId
    for (let index = 0; index < steps.length; index += 1) {
      const step = steps[index]
      if (index > 0) {
        stepNumber += 1
        add('step/start', { turn, step: stepNumber }, replyTime)
      }
      const assistantMessageId = createId()
      const content = [
        ...structuredClone(step.content),
        ...step.calls.map(call => structuredClone(call.block)),
      ]
      const assistantSeq = add('assistant/message', {
        turn,
        step: stepNumber,
        message: {
          id: assistantMessageId,
          role: 'assistant',
          content,
          source: { kind: 'model', ...IMPORTED_MODEL_SOURCE },
        },
        stream: [],
      }, replyTime, { surfaceOp: 'append', hiddenSurface: !active })
      closingAssistantSeq = assistantSeq
      closingAssistantMessageId = assistantMessageId
      for (const call of step.calls) {
        const callSeq = add('tool/call', {
          turn,
          step: stepNumber,
          callId: call.block.id,
          name: call.block.name,
          arguments: call.block.arguments,
        }, replyTime)
        add('tool/result', {
          turn,
          step: stepNumber,
          message: {
            id: createId(),
            role: 'tool',
            content: structuredClone(call.result),
            isError: call.isError === true,
            source: { kind: 'tool', callId: call.block.id },
            toolCallId: call.block.id,
          },
        }, replyTime, {
          surfaceOp: 'append',
          sourceEventSeqs: [callSeq],
          hiddenSurface: !active,
        })
      }
      if (index < steps.length - 1) add('step/end', { turn, step: stepNumber }, replyTime)
    }
    add('step/end', { turn, step: stepNumber }, replyTime)
    add('turn/end', {
      turn,
      reason: kind === 'original' ? { kind: 'completed' } : { kind: 'interrupted' },
    }, replyTime)
    if (kind !== 'original') {
      events[closingAssistantSeq].data = { ...events[closingAssistantSeq].data, interrupted: true }
    }
    return {
      turn,
      userSeq,
      userMessageId,
      assistantSeq: closingAssistantSeq,
      assistantMessageId: closingAssistantMessageId,
    }
  }

  const hiddenReplies = prepared.replies.filter(reply => !reply.selected)
  const hiddenTurnNumbers = []
  let headPlaced = false
  for (const reply of hiddenReplies) {
    nextTurn += 1
    const protectHead = !headPlaced
    if (protectHead) headPlaced = true
    hiddenTurnNumbers.push(nextTurn)
    hiddenReplyRefs.set(reply.id, emitTurn({
      turn: nextTurn,
      prompt: reply.prompt,
      reply,
      active: false,
      systemEffect: protectHead ? 'append' : undefined,
      protectHead,
    }))
  }

  let carrierSeq
  if (hiddenSurfaceSeqs.length > 0) {
    const carrier = pathSwitchCarrier({
      id: createId(),
      operationId: createId(),
      targetPromptSeq: 0,
      targetAssistantSeq: 0,
      targetTurn: 0,
      maskedTurns: hiddenTurnNumbers,
    })
    carrierSeq = add('user/message', carrier, events[events.length - 1].time, {
      surfaceOp: {
        op: 'replace',
        startSeq: hiddenSurfaceSeqs[0],
        endSeq: hiddenSurfaceSeqs[hiddenSurfaceSeqs.length - 1],
      },
      sourceEventSeqs: [...hiddenSurfaceSeqs],
    })
  }

  for (const [index, turnData] of prepared.activeTurns.entries()) {
    nextTurn += 1
    const systemEffect = hiddenReplies.length === 0 && index === 0 ? 'append' : undefined
    activeReplyRefs.set(turnData.reply.id, emitTurn({
      turn: nextTurn,
      prompt: turnData.prompt,
      reply: turnData.reply,
      active: true,
      systemEffect,
    }))
  }

  if (carrierSeq !== undefined) {
    const firstActive = prepared.activeTurns[0]
    const firstActiveRef = firstActive === undefined ? undefined : activeReplyRefs.get(firstActive.reply.id)
    if (firstActiveRef !== undefined) {
      const source = events[carrierSeq].data.source
      source.targetPromptSeq = firstActiveRef.userSeq
      source.targetAssistantSeq = firstActiveRef.assistantSeq
      source.targetTurn = firstActiveRef.turn
    }
  }

  const maxEventTime = events.reduce((max, event) => Math.max(max, event.time), 0)
  const directTitle = normalizeTitle(row?.title, maxTitleBytes) ?? normalizeTitle(prepared.file.title, maxTitleBytes)
  let title = directTitle
  if (title === null) {
    for (const turnData of prepared.activeTurns) {
      const text = textContentOf(userContent.get(turnData.prompt.node.id))
      if (text.trim().length === 0) continue
      title = normalizeTitle(text, maxTitleBytes)
      if (title !== null) break
    }
  }
  if (title === null) title = 'DeepSeek chat'
  const titleTime = Math.max(maxEventTime, Number.isSafeInteger(row?.updatedAt) ? row.updatedAt : 0)
  add('session/title', { title, messageSeqs: [], source: { kind: 'user' } }, titleTime)

  const promptSource = new Map()
  for (const prompt of prepared.prompts) {
    const selectedReply = prompt.replies.find(reply => reply.selected)
    const ref = selectedReply === undefined
      ? hiddenReplyRefs.get(prompt.replies[0].id)
      : activeReplyRefs.get(selectedReply.id)
    if (ref === undefined) throw new Error('prompt has no source turn')
    promptSource.set(prompt.id, ref)
  }

  const promptRows = prepared.prompts.map(prompt => {
    const ref = promptSource.get(prompt.id)
    return {
      version: LINEAGE_VERSION,
      id: prompt.id,
      sessionId: prepared.sessionId,
      kind: 'prompt',
      exchangeId: prompt.exchange.id,
      order: prompt.order,
      createdAt: prompt.node.time,
      source: { seq: ref.userSeq, messageId: ref.userMessageId, turn: ref.turn },
    }
  })
  const replyRows = prepared.replies.map(reply => {
    const ref = reply.selected ? activeReplyRefs.get(reply.id) : hiddenReplyRefs.get(reply.id)
    if (ref === undefined) throw new Error('reply has no source turn')
    const kind = replyData.get(reply.id).kind
    return {
      version: LINEAGE_VERSION,
      id: reply.id,
      sessionId: prepared.sessionId,
      kind: 'reply',
      exchangeId: reply.prompt.exchange.id,
      promptId: reply.prompt.id,
      order: reply.order,
      replyKind: kind,
      createdAt: reply.node === null ? reply.prompt.node.time : reply.node.time,
      source: { seq: ref.assistantSeq, messageId: ref.assistantMessageId, turn: ref.turn },
      ...(kind === 'unfinished' ? { unfinished: true } : {}),
    }
  })
  const exchangeRows = prepared.exchanges.map(exchange => {
    let minTime = Number.POSITIVE_INFINITY
    let maxTime = 0
    for (const prompt of exchange.prompts) {
      minTime = Math.min(minTime, prompt.node.time)
      maxTime = Math.max(maxTime, prompt.node.time)
      for (const reply of prompt.replies) {
        const time = reply.node === null ? prompt.node.time : reply.node.time
        minTime = Math.min(minTime, time)
        maxTime = Math.max(maxTime, time)
      }
    }
    if (!Number.isFinite(minTime)) minTime = prepared.earliestTime
    return {
      version: LINEAGE_VERSION,
      id: exchange.id,
      sessionId: prepared.sessionId,
      sequence: exchange.sequence,
      parentReplyId: exchange.parentReplyId,
      activePromptId: exchange.activePromptId,
      activeReplyByPrompt: exchange.activeReplyByPrompt,
      createdAt: minTime,
      updatedAt: maxTime,
    }
  })
  const headReplyId = prepared.activeTurns[prepared.activeTurns.length - 1].reply.id
  const createdAt = Number.isSafeInteger(row?.insertedAt) ? row.insertedAt : prepared.earliestTime
  const lineage = {
    session: {
      version: LINEAGE_VERSION,
      sessionId: prepared.sessionId,
      headReplyId,
      cursorSeq: events.length,
      nextSequence: prepared.exchanges.length,
      createdAt,
      updatedAt: titleTime,
    },
    exchanges: exchangeRows,
    prompts: promptRows,
    replies: replyRows,
  }
  return { title, createdAt, events, lineage }
}

function rankIndexRows(rows) {
  const byId = new Map()
  for (const row of rows) {
    const current = byId.get(row.id)
    if (current === undefined || row.updatedAt > current.updatedAt
      || (row.updatedAt === current.updatedAt && row.insertedAt > current.insertedAt)) {
      byId.set(row.id, row)
    }
  }
  return [...byId.values()].sort((left, right) => (
    right.updatedAt - left.updatedAt
    || right.insertedAt - left.insertedAt
    || left.id.localeCompare(right.id)
  ))
}

async function readDeepseekExportIndex(archive, signal) {
  let manifestBytes
  try {
    manifestBytes = await archive.read(MANIFEST_ENTRY, signal)
  } catch (error) {
    if (isAbortError(error) || signal?.aborted) throw error
    throw new DeepseekImportError('unreadable-archive', 'manifest.json could not be read', { cause: error })
  }
  if (manifestBytes === undefined) throw new DeepseekImportError('missing-manifest', 'the archive has no manifest.json')
  parseDeepseekManifest(manifestBytes)

  let indexBytes
  try {
    indexBytes = await archive.read(INDEX_ENTRY, signal)
  } catch (error) {
    if (isAbortError(error) || signal?.aborted) throw error
    throw new DeepseekImportError('unreadable-archive', 'chat_session_index.json could not be read', { cause: error })
  }
  if (indexBytes === undefined) {
    throw new DeepseekImportError('missing-index', 'the archive has no chat_session_index.json')
  }
  const rows = parseDeepseekSessionIndex(indexBytes)
  if (rows.length === 0) throw new DeepseekImportError('no-conversations', 'the export contains no conversations')
  return { rows, ranked: rankIndexRows(rows) }
}

function previewTitleOf(value) {
  if (typeof value !== 'string') return null
  const text = value.replace(/\s+/gu, ' ').trim()
  return text.length === 0 ? null : text
}

async function previewTitleOfRow(row, archive, signal) {
  const indexTitle = previewTitleOf(row.title)
  if (indexTitle !== null) return indexTitle
  try {
    if (!archive.has(CONVERSATION_ENTRY(row.id))) return null
    const bytes = await archive.read(CONVERSATION_ENTRY(row.id), signal)
    const file = parseConversationFile(bytes)
    return previewTitleOf(file.title)
  } catch (error) {
    if (signal?.aborted || isAbortError(error)) throw error
    return null
  }
}

/**
 * Read the conversation titles and update order of a DeepSeek export without
 * writing any Session. The returned rows are the same ranked order the import
 * route accepts selected indexes into.
 */
export async function inspectDeepseekExport({
  archivePath,
  maxEntryBytes = DEEPSEEK_IMPORT_DEFAULTS.maxEntryBytes,
  signal,
}) {
  if (typeof archivePath !== 'string' || archivePath.length === 0) throw new Error('archivePath is required')
  signal?.throwIfAborted?.()
  const handle = await openFile(archivePath, 'r')
  let archive
  try {
    archive = await openDeepseekArchive(handle.fd, maxEntryBytes, signal)
    const { ranked } = await readDeepseekExportIndex(archive, signal)
    const sessions = []
    for (const row of ranked) {
      signal?.throwIfAborted?.()
      sessions.push({
        id: row.id,
        title: await previewTitleOfRow(row, archive, signal),
        updatedAt: row.updatedAt,
      })
    }
    return { sessions, total: ranked.length }
  } finally {
    await handle.close().catch(() => {})
  }
}

function isAbortError(error) {
  return error?.name === 'AbortError' || error?.code === 'ABORT_ERR'
}

/**
 * Import a DeepSeek export archive. One conversation becomes one DSH Session
 * in the chosen Workspace; every message-tree branch is retained in Chatlike's
 * relation store.
 */
export async function importDeepseekExport({
  archivePath,
  workspaceId,
  maxSessions = DEEPSEEK_IMPORT_DEFAULTS.maxSessions,
  maxEntryBytes = DEEPSEEK_IMPORT_DEFAULTS.maxEntryBytes,
  maxTitleBytes = DEEPSEEK_IMPORT_DEFAULTS.maxTitleBytes,
  createId = randomUUID,
  saveImage,
  persistConversation,
  workspaceRegistered,
  selectedIndexes,
  onProgress,
  warn,
  signal,
}) {
  if (typeof archivePath !== 'string' || archivePath.length === 0) throw new Error('archivePath is required')
  if (typeof persistConversation !== 'function') throw new Error('persistConversation is required')
  signal?.throwIfAborted?.()
  const handle = await openFile(archivePath, 'r')
  let archive
  try {
    archive = await openDeepseekArchive(handle.fd, maxEntryBytes, signal)
    const { ranked } = await readDeepseekExportIndex(archive, signal)
    const limit = Math.max(1, Math.floor(maxSessions))
    let selected
    let omittedByLimit
    if (selectedIndexes === undefined) {
      selected = ranked.slice(0, limit)
      omittedByLimit = Math.max(0, ranked.length - selected.length)
    } else {
      if (!Array.isArray(selectedIndexes)) {
        throw new DeepseekImportError('request-failed', 'the selected conversation list is invalid')
      }
      const unique = [...new Set(selectedIndexes)].sort((left, right) => left - right)
      if (unique.length === 0) {
        throw new DeepseekImportError('request-failed', 'no conversations were selected')
      }
      if (unique.length > limit) {
        throw new DeepseekImportError('request-failed', `at most ${limit} conversations can be imported at once`)
      }
      for (const index of unique) {
        if (!Number.isSafeInteger(index) || index < 0 || index >= ranked.length) {
          throw new DeepseekImportError('request-failed', `selected conversation ${String(index)} does not exist`)
        }
      }
      selected = unique.map(index => ranked[index])
      omittedByLimit = 0
    }
    const sessionIds = []
    const skipped = []
    onProgress?.(0, selected.length)
    for (const [index, row] of selected.entries()) {
      signal?.throwIfAborted?.()
      if (typeof workspaceRegistered === 'function' && !workspaceRegistered(workspaceId)) {
        throw new DeepseekImportError('workspace-not-found', 'the chosen workspace no longer exists')
      }
      let skipTitle = row.title
      try {
        if (!archive.has(CONVERSATION_ENTRY(row.id))) {
          throw new Error(`conversation ${row.id} is missing from the archive`)
        }
        const bytes = await archive.read(CONVERSATION_ENTRY(row.id), signal)
        const file = parseConversationFile(bytes)
        if (typeof file.title === 'string' && file.title.trim().length > 0) skipTitle = file.title
        const sessionId = `session-${createId()}`
        const prepared = prepareConversation(file, { sessionId })
        const images = await loadImages(prepared, archive, saveImage, signal, warn)
        const converted = convertPreparedConversation(prepared, {
          createId, images, maxTitleBytes, row,
        })
        await persistConversation({
          sessionId,
          workspaceId,
          title: converted.title,
          createdAt: converted.createdAt,
          events: converted.events,
          lineage: converted.lineage,
        })
        sessionIds.push(sessionId)
      } catch (error) {
        if (signal?.aborted || isAbortError(error)) throw error
        if (error instanceof DeepseekImportError && error.reason === 'workspace-not-found') throw error
        if (error?.reason === 'workspace-not-found') throw error
        skipped.push({
          conversationId: row.id,
          title: skipTitle,
          reason: error instanceof Error ? error.message : String(error),
        })
        warn?.(`deepseek-import: skipped conversation ${row.id}: ${error instanceof Error ? error.message : String(error)}`)
      }
      onProgress?.(index + 1, selected.length)
    }
    return { sessionIds, skipped, conversationCount: selected.length, omittedByLimit }
  } finally {
    await handle.close().catch(() => {})
  }
}
