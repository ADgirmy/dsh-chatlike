// Manual repair for Session logs damaged by the old branch-replay writer.
//
// DSH's tool-result pruner may replace an old tool result during a later turn.
// Older Chatlike replay code treated that replacement as part of the original
// turn and emitted an extra replay turn containing only the replacement tool
// result.  The event's turn/step then disagrees with the new open turn, and DSH
// refuses to load the Session.  This module only runs from the explicit repair
// button; it never watches or repairs logs automatically.

import { randomUUID } from 'node:crypto'
import { open, readFile, rename, rm, stat } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { basename, dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { constants as zlibConstants, zstdCompress, zstdDecompress } from 'node:zlib'
import { promisify } from 'node:util'
import { findLeafSnapshot } from './exporting.js'
import {
  PLUGIN_ID,
  activeBranch1Of,
  activeBranch2Of,
  branch2MessageId,
  indexEvents,
  isBusyEvents,
  isPluginCarrier,
  isVirtualAnswerMessageId,
  surfaceMessages,
} from './logic.js'

const zstdCompressAsync = promisify(zstdCompress)
const zstdDecompressAsync = promisify(zstdDecompress)
const ZSTD_CHECKSUM_OPTIONS = {
  params: { [zlibConstants.ZSTD_c_checksumFlag]: 1 },
}

export const HEALED_REPLAY_RECORD_TYPE = 'plugin:dsh-chatlike/healed-replay'

/** A corruption shape this repair does not know how to rewrite safely. */
export class SessionRepairUnsupportedError extends Error {
  constructor(message) {
    super(message)
    this.name = 'SessionRepairUnsupportedError'
  }
}

function isSeq(value) {
  return Number.isInteger(value) && value >= 0
}

function expandSeqRanges(value) {
  if (!Array.isArray(value)) return value
  const output = []
  for (const entry of value) {
    if (Array.isArray(entry) && entry.length === 2
      && isSeq(entry[0]) && isSeq(entry[1]) && entry[0] <= entry[1]) {
      for (let seq = entry[0]; seq <= entry[1]; seq += 1) output.push(seq)
    } else if (isSeq(entry)) {
      output.push(entry)
    } else {
      throw new SessionRepairUnsupportedError('sourceEventSeqs has an unsupported member')
    }
  }
  return output
}

function sortedUnique(values) {
  return [...new Set(values)].sort((left, right) => left - right)
}

/**
 * Decode physical JSONL rows enough to pass them to the host validator.  The
 * physical codec may encode sourceEventSeqs as [start, end] ranges; the
 * logical validator expects the expanded sequence list.
 */
export function parseSessionLog(text, expectedId) {
  const lines = text.split('\n')
  if (lines.at(-1) === '') lines.pop()
  if (lines.length === 0) throw new SessionRepairUnsupportedError('session log is empty')
  let header
  try {
    header = JSON.parse(lines[0])
  } catch {
    throw new SessionRepairUnsupportedError('session header is not JSON')
  }
  if (header?.type !== 'session' || header?.version !== 4) {
    throw new SessionRepairUnsupportedError('only current format v4 session logs are supported')
  }
  if (expectedId !== undefined && header.id !== expectedId) {
    throw new SessionRepairUnsupportedError('session log belongs to a different session')
  }
  const events = []
  for (let index = 1; index < lines.length; index += 1) {
    let event
    try {
      event = JSON.parse(lines[index])
    } catch {
      throw new SessionRepairUnsupportedError(`session event line ${index + 1} is not JSON`)
    }
    if (event?.seq !== index - 1) {
      throw new SessionRepairUnsupportedError(`session event line ${index + 1} has a non-dense seq`)
    }
    if (Object.hasOwn(event, 'sourceEventSeqs')) {
      event.sourceEventSeqs = expandSeqRanges(event.sourceEventSeqs)
    }
    events.push(event)
  }
  return { header, headerLine: lines[0], events }
}

function inheritedEventCountOf(header, events) {
  if (header.isSeeded !== true) return 0
  let cut
  for (const event of events) {
    if (event.type === 'session/end-seed' && event.data?.inherited === true) cut = event.seq
  }
  if (cut === undefined) {
    throw new SessionRepairUnsupportedError('seeded session log has no inherited end-seed marker')
  }
  return cut
}

function surfaceReferences(events) {
  const surface = []
  const references = []
  for (const event of events) {
    const operation = event.surfaceOp
    if (event.type === 'compaction/prune') {
      const range = event.data?.shadowedRange
      if (isSeq(range?.start) && isSeq(range?.end)) {
        const startIndex = surface.indexOf(range.start)
        const endIndex = surface.indexOf(range.end)
        if (startIndex >= 0 && endIndex >= startIndex) {
          references.push({ event, kind: 'prune', nodes: surface.slice(startIndex, endIndex + 1) })
        }
      }
      continue
    }
    if (operation !== null && typeof operation === 'object' && operation.op === 'replace') {
      const startIndex = surface.indexOf(operation.startSeq)
      const endIndex = surface.indexOf(operation.endSeq)
      if (startIndex >= 0 && endIndex >= startIndex) {
        references.push({ event, kind: 'replace', nodes: surface.slice(startIndex, endIndex + 1) })
        surface.splice(startIndex, endIndex - startIndex + 1, event.seq)
      }
      continue
    }
    if (operation === 'append') surface.push(event.seq)
  }
  return references
}

function findOrphanReplayResults(events) {
  let openTurn = null
  let openStep = null
  const healthyResults = new Set()
  const orphans = []
  for (const event of events) {
    const data = event.data
    if (event.type === 'turn/start') {
      openTurn = typeof data?.turn === 'number' ? data.turn : null
      openStep = null
      continue
    }
    if (event.type === 'turn/end') {
      openTurn = null
      openStep = null
      continue
    }
    if (event.type === 'step/start') {
      openStep = typeof data?.step === 'number' ? data.step : null
      continue
    }
    if (event.type === 'step/end') {
      openStep = null
      continue
    }
    if (event.type !== 'tool/result' || event.surfaceOp !== 'append') continue
    const message = data?.message
    const callId = message?.source?.callId ?? data?.callId
    const key = typeof callId === 'string'
      ? JSON.stringify([callId, data?.turn ?? null, data?.step ?? null])
      : undefined
    if (openTurn !== null && openStep !== null
      && data?.turn === openTurn && data?.step === openStep) {
      if (key !== undefined) healthyResults.add(key)
      continue
    }
    if (message?.source?.branchReplayBy !== PLUGIN_ID) continue
    if (key === undefined || !healthyResults.has(key)) {
      throw new SessionRepairUnsupportedError(
        `tool/result at seq ${event.seq} has no earlier matching result to recover from`,
      )
    }
    orphans.push({ event, callId })
  }
  return orphans
}

/**
 * Remove or neutralize only the orphan replay tool results that the old
 * Chatlike writer appended into an unrelated later turn.  The latest healthy
 * result for the same call stays untouched, and sequence numbers never move.
 * @param {readonly object[]} events - decoded current-format events.
 * @param {{ estimateMessage?: (message: object) => number }} [options]
 * @returns {{ repaired: boolean, events: object[], repairedSeqs: number[] }}
 */
export function repairBranchReplayEvents(events, options = {}) {
  const orphans = findOrphanReplayResults(events)
  if (orphans.length === 0) return { repaired: false, events, repairedSeqs: [] }
  const orphanBySeq = new Map(orphans.map(orphan => [orphan.event.seq, orphan]))
  const orphanSet = new Set(orphanBySeq.keys())
  const references = surfaceReferences(events)

  for (const reference of references) {
    if (!reference.nodes.some(seq => orphanSet.has(seq))) continue
    const remaining = reference.nodes.filter(seq => !orphanSet.has(seq))
    if (remaining.length === 0) {
      throw new SessionRepairUnsupportedError(
        `event ${reference.event.seq} only replaced orphan replay results`,
      )
    }
    if (reference.kind === 'prune') {
      const previous = reference.event.data
      let tokenCount = previous.shadowedTokenCount
      if (typeof tokenCount === 'number' && typeof options.estimateMessage === 'function') {
        let removedTokens = 0
        let estimated = true
        for (const seq of reference.nodes) {
          if (!orphanSet.has(seq)) continue
          try {
            const value = options.estimateMessage(orphanBySeq.get(seq).event.data.message)
            if (typeof value === 'number' && Number.isFinite(value)) removedTokens += value
            else estimated = false
          } catch {
            estimated = false
          }
        }
        if (estimated) tokenCount = Math.max(0, tokenCount - removedTokens)
      }
      reference.event.data = {
        ...previous,
        shadowedRange: { start: remaining[0], end: remaining[remaining.length - 1] },
        shadowedSeqs: remaining,
        ...(typeof tokenCount === 'number' ? { shadowedTokenCount: tokenCount } : {}),
      }
    } else {
      const operation = reference.event.surfaceOp
      reference.event.surfaceOp = {
        ...operation,
        startSeq: remaining[0],
        endSeq: remaining[remaining.length - 1],
      }
      if (Array.isArray(reference.event.sourceEventSeqs)) {
        const sources = new Set(reference.event.sourceEventSeqs.filter(seq => !orphanSet.has(seq)))
        for (const seq of remaining) sources.add(seq)
        reference.event.sourceEventSeqs = sortedUnique([...sources])
      }
    }
  }

  for (const orphan of orphans) {
    const event = orphan.event
    const original = event.data
    delete event.surfaceOp
    delete event.sourceEventSeqs
    event.type = HEALED_REPLAY_RECORD_TYPE
    event.ignorable = true
    event.data = {
      version: 1,
      originalType: 'tool/result',
      originalSeq: event.seq,
      originalTurn: original?.turn ?? null,
      originalStep: original?.step ?? null,
      ...(typeof orphan.callId === 'string' ? { callId: orphan.callId } : {}),
      repair: 'orphan-branch-replay-result',
    }
  }

  for (const event of events) {
    if (orphanSet.has(event.seq)) continue
    if (event.type === 'compaction/prune') continue
    if (event.surfaceOp !== null && typeof event.surfaceOp === 'object') continue
    if (Array.isArray(event.sourceEventSeqs)
      && event.sourceEventSeqs.some(seq => orphanSet.has(seq))) {
      throw new SessionRepairUnsupportedError(
        `event ${event.seq} still cites an orphan replay result`,
      )
    }
  }

  return { repaired: true, events, repairedSeqs: sortedUnique([...orphanSet]) }
}

async function encodeLog(headerLine, events, compression) {
  const header = Buffer.from(`${headerLine}\n`, 'utf8')
  const body = events.length === 0
    ? undefined
    : Buffer.from(`${events.map(event => JSON.stringify(event)).join('\n')}\n`, 'utf8')
  if (compression === 'none') {
    return body === undefined ? header : Buffer.concat([header, body])
  }
  const headerFrame = await zstdCompressAsync(header, ZSTD_CHECKSUM_OPTIONS)
  if (body === undefined) return headerFrame
  const bodyFrame = await zstdCompressAsync(body, ZSTD_CHECKSUM_OPTIONS)
  return Buffer.concat([headerFrame, bodyFrame])
}

async function decodeLog(bytes, compression) {
  if (compression === 'none') return bytes.toString('utf8')
  const decoded = await zstdDecompressAsync(bytes)
  return decoded.toString('utf8')
}

function compressionOf(path) {
  if (path.endsWith('.jsonl.zstd')) return 'zstd'
  if (path.endsWith('.jsonl')) return 'none'
  throw new SessionRepairUnsupportedError('session log is not a JSONL artifact')
}

async function writeExclusive(path, bytes) {
  const handle = await open(path, 'wx', 0o600)
  try {
    await handle.writeFile(bytes)
    await handle.sync()
  } finally {
    await handle.close()
  }
}

async function renameWithRetries(from, to) {
  const transient = new Set(['EACCES', 'EBUSY', 'EPERM'])
  for (let attempt = 0; ; attempt += 1) {
    try {
      await rename(from, to)
      return
    } catch (error) {
      if (!transient.has(error?.code) || attempt >= 7) throw error
      await new Promise(resolve => setTimeout(resolve, 20 * (attempt + 1)))
    }
  }
}

/**
 * Repair one stored Session artifact only when the caller explicitly asks.
 * Returns `{ repaired: false }` for an unaffected log.  A changed artifact is
 * first validated, backed up beside the original, and then atomically replaced.
 * @param {{
 *   path: string,
 *   sessionId?: string,
 *   validate: (header: object, events: object[], inheritedEventCount: number) => void,
 *   estimateMessage?: (message: object) => number,
 * }} input
 */
export async function repairSessionLogFile(input) {
  const { path, sessionId, validate, estimateMessage } = input
  if (typeof validate !== 'function') {
    throw new SessionRepairUnsupportedError('a Session log validator is required')
  }
  const compression = compressionOf(path)
  const originalBytes = await readFile(path)
  const originalText = await decodeLog(originalBytes, compression)
  const parsed = parseSessionLog(originalText, sessionId)
  const inheritedEventCount = inheritedEventCountOf(parsed.header, parsed.events)
  const repair = repairBranchReplayEvents(parsed.events, { estimateMessage })
  if (!repair.repaired) return { repaired: false, repairedSeqs: [] }

  const repairedBytes = await encodeLog(parsed.headerLine, repair.events, compression)
  const decoded = parseSessionLog(await decodeLog(repairedBytes, compression), sessionId)
  await validate(parsed.header, decoded.events, inheritedEventCount)

  const directory = dirname(path)
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backupPath = join(directory, `${basename(path)}.chatlike-backup-${stamp}-${randomUUID().slice(0, 8)}`)
  await writeExclusive(backupPath, originalBytes)
  const tempPath = join(directory, `.${basename(path)}.chatlike-repair-${randomUUID()}.tmp`)
  try {
    await writeExclusive(tempPath, repairedBytes)
    const current = await stat(path)
    if (current.size !== originalBytes.length) {
      throw new SessionRepairUnsupportedError('session log changed while the repair was being prepared')
    }
    await renameWithRetries(tempPath, path)
  } catch (error) {
    await rm(tempPath, { force: true }).catch(() => {})
    throw error
  }
  return { repaired: true, repairedSeqs: repair.repairedSeqs, backupPath }
}

function errorText(error) {
  if (error instanceof Error) return error.message
  if (error !== null && typeof error === 'object' && typeof error.message === 'string') return error.message
  return String(error)
}

function exchangeKey(sessionId, userSeq) {
  return `${sessionId}:${userSeq}`
}

/**
 * A reply version's own original turn is the template for every later replay
 * of that version. Its stable assistant message id can occur in several
 * replay copies; the earliest occurrence is the original turn with that
 * version's reasoning, tool calls and prompt blocks.
 */
export function originalBranchTemplate(events, index, branch2) {
  const messageId = branch2MessageId(branch2)
  if (isVirtualAnswerMessageId(messageId)) return undefined
  const snapshot = findLeafSnapshot(events, messageId, index)
  if (snapshot === undefined) return undefined
  const messages = surfaceMessages(snapshot.nodes, index)
  const prompt = messages.find(item => item.role === 'user' && item.turn === snapshot.turn)
  const answer = messages.find(item => (
    item.role === 'assistant' && item.turn === snapshot.turn && item.messageId === messageId
  ))
  if (prompt === undefined || answer === undefined) return undefined
  return { sourceTurn: snapshot.turn, userSeq: prompt.seq, assistantSeq: answer.seq }
}

function signatureContent(event) {
  if (event.type === 'user/message') return event.data?.content
  if (event.type === 'assistant/message' || event.type === 'tool/result') return event.data?.message?.content
  return undefined
}

function turnContentSignature(events, index, turn, ignoredTextSeqs, ignoredPromptSeqs = new Set()) {
  const parts = []
  for (const event of events) {
    if (index.turnOf.get(event.seq) !== turn || isPluginCarrier(event)) continue
    if (event.type !== 'user/message' && event.type !== 'assistant/message' && event.type !== 'tool/result') continue
    const content = signatureContent(event)
    if (!Array.isArray(content)) continue
    let blocks = ignoredTextSeqs.has(event.seq)
      ? content.filter(block => block?.type !== 'text')
      : content
    if (event.type === 'user/message' && ignoredPromptSeqs.has(event.seq)) {
      blocks = blocks.filter(block => block?.type !== 'image' && block?.type !== 'file')
    }
    parts.push([event.type, blocks])
  }
  return JSON.stringify(parts)
}

function isStaleBranchTemplate(events, index, record, branch2) {
  const template = originalBranchTemplate(events, index, branch2)
  if (template === undefined) return false
  const currentTurn = index.turnOf.get(record.userSeq)
  if (typeof currentTurn !== 'number' || currentTurn === template.sourceTurn) return false
  const originalSignature = turnContentSignature(
    events,
    index,
    template.sourceTurn,
    new Set([template.userSeq, template.assistantSeq]),
    new Set([template.userSeq]),
  )
  const currentSignature = turnContentSignature(
    events,
    index,
    currentTurn,
    new Set([record.userSeq, record.assistantSeq]),
    new Set([record.userSeq]),
  )
  return currentSignature !== originalSignature
}

/**
 * Build the validator used by the manual repair path from the running DSH
 * packages.  Both the Session-store surface replay and the current v4 format
 * relationship pass must accept the rewritten bytes.
 */
export function createSessionLogValidator({ ctx, loadHostSessionStore }) {
  let sessionModulePromise
  let formatV4Promise

  async function loadHostSessionModule() {
    if (sessionModulePromise !== undefined) return sessionModulePromise
    sessionModulePromise = (async () => {
      const attempts = [
        ['bare', () => import('@deepseek-ai/dsh-session')],
        ['host-entry', async () => {
          const require = createRequire(process.argv[1] ?? import.meta.url)
          const resolved = require.resolve('@deepseek-ai/dsh-session')
          return import(pathToFileURL(resolved).href)
        }],
        ['resources', async () => {
          const resources = process.resourcesPath ?? join(process.execPath, '..', 'resources')
          const resolved = join(
            resources, 'app.asar', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-session', 'lib', 'index.js',
          )
          return import(pathToFileURL(resolved).href)
        }],
      ]
      const failures = []
      for (const [name, load] of attempts) {
        try {
          const module = await load()
          if (typeof module?.KNOWN_SESSION_EVENT_TYPES?.has === 'function') return module
          failures.push(`${name}: module has no KNOWN_SESSION_EVENT_TYPES`)
        } catch (error) {
          failures.push(`${name}: ${errorText(error)}`)
        }
      }
      throw new Error(`Cannot resolve the host Session vocabulary (${failures.join('; ')})`)
    })()
    sessionModulePromise.catch(() => {
      sessionModulePromise = undefined
    })
    return sessionModulePromise
  }

  async function loadHostSessionFormatV4() {
    if (formatV4Promise !== undefined) return formatV4Promise
    formatV4Promise = (async () => {
      const attempts = [
        ['bare', () => import('@deepseek-ai/dsh-session-format-v3-to-v4')],
        ['host-entry', async () => {
          const require = createRequire(process.argv[1] ?? import.meta.url)
          const resolved = require.resolve('@deepseek-ai/dsh-session-format-v3-to-v4')
          return import(pathToFileURL(resolved).href)
        }],
        ['resources', async () => {
          const resources = process.resourcesPath ?? join(process.execPath, '..', 'resources')
          const resolved = join(
            resources, 'app.asar', 'dsh', 'node_modules', '@deepseek-ai',
            'dsh-session-format-v3-to-v4', 'lib', 'index.js',
          )
          return import(pathToFileURL(resolved).href)
        }],
      ]
      const failures = []
      for (const [name, load] of attempts) {
        try {
          const module = await load()
          if (typeof module?.restoreReleasedV4Artifact === 'function') return module
          failures.push(`${name}: module has no restoreReleasedV4Artifact`)
        } catch (error) {
          failures.push(`${name}: ${errorText(error)}`)
        }
      }
      throw new Error(`Cannot resolve the host Session format validator (${failures.join('; ')})`)
    })()
    formatV4Promise.catch(() => {
      formatV4Promise = undefined
    })
    return formatV4Promise
  }

  return async function validateSessionLog(header, events, inheritedEventCount) {
    const store = await loadHostSessionStore()
    if (typeof store.validateSessionLog !== 'function') {
      throw new Error('The host session store exposes no log validator.')
    }
    const projections = ctx.get('sessions')?.messageProjections ?? []
    store.validateSessionLog(header, events, inheritedEventCount, undefined, projections)
    const [session, format] = await Promise.all([loadHostSessionModule(), loadHostSessionFormatV4()])
    const { type: _physicalType, ...logicalHeader } = header
    format.restoreReleasedV4Artifact({
      header: logicalHeader,
      inheritedEventCount,
      events,
    }, session.KNOWN_SESSION_EVENT_TYPES)
  }
}

/**
 * Build the repair-button workflow with the service-owned helpers injected by
 * index.js.  All button-triggered repair work lives here; nothing in this
 * factory is scheduled or started unless repairSessions() is called.
 */
export function createSessionRepair({
  ctx,
  runtime,
  getExchangeTable,
  getLegacyRepairTable,
  withSessionLock,
  liveAgentFor,
  generations,
  ensureTreeLocked,
  syncDescendantsLocked,
  exchangeEntriesForSession,
  surfaceNodesFor: readSurfaceNodes,
  pendingNativeOperations,
  hasPendingInput,
  importLegacyTree,
  isLegacyTreeMigrated,
  legacyRepairSteps = false,
  tagSessionV2,
  logWarn,
}) {
  let repairInFlight = null

  /**
   * The explicit repair button may also encounter a Session whose stored log
   * cannot be opened at all. Only the known old branch-replay corruption is
   * rewritten here; unaffected or unreadable histories stay untouched.
   */
  async function repairStoredSessionLog(sessionId) {
    if (ctx.get('sessions')?.get?.(sessionId) !== undefined) return { repaired: false }
    if (generations.get(sessionId)?.pending === true) return { repaired: false }
    if (typeof runtime.validateSessionLog !== 'function') return { repaired: false }
    const persistence = ctx.get('sessionPersistence')
    if (typeof persistence?.stat !== 'function') return { repaired: false }
    const snapshot = await persistence.stat(sessionId)
    const location = snapshot?.location
    if (location?.kind !== 'jsonl' || typeof location.path !== 'string') return { repaired: false }
    if (snapshot.header?.origin !== undefined) return { repaired: false }
    const tokenMeter = ctx.get('tokenMeter')
    const estimateMessage = typeof tokenMeter?.estimateMessage === 'function'
      ? message => tokenMeter.estimateMessage(message)
      : undefined
    const result = await repairSessionLogFile({
      path: location.path,
      sessionId,
      validate: (header, events, inheritedEventCount) => (
        runtime.validateSessionLog(header, events, inheritedEventCount)
      ),
      estimateMessage,
    })
    if (result.repaired) {
      logWarn(ctx, `[${PLUGIN_ID}] repaired corrupt Session log "${sessionId}" (backup: ${result.backupPath})`)
    }
    return result
  }

  async function repairSessionLocked(sessionId) {
    let agent
    let repairedStoredLog = false
    try {
      agent = await liveAgentFor(sessionId)
    } catch (error) {
      let stored
      try {
        stored = await repairStoredSessionLog(sessionId)
      } catch (repairError) {
        logWarn(ctx, `[${PLUGIN_ID}] could not rewrite the stored log for "${sessionId}": ${errorText(repairError)}`)
        throw error
      }
      if (!stored.repaired) throw error
      repairedStoredLog = true
      agent = await liveAgentFor(sessionId)
    }
    let events = [...(await agent.session.readEvents())]
    const skipReason = agent.session.header.origin !== undefined ? 'origin'
      : generations.get(sessionId)?.pending === true ? 'pending-generation'
        : agent.status === 'running' ? 'agent-running'
          : hasPendingInput(agent) ? 'pending-input'
            : isBusyEvents(events) ? 'busy-events'
              : pendingNativeOperations(events, sessionId).length > 0 ? 'pending-native-operation'
                : undefined
    if (skipReason !== undefined) {
      return { repaired: repairedStoredLog, skipped: true }
    }
    const table = typeof getLegacyRepairTable === 'function'
      ? await getLegacyRepairTable({ sessionId, events })
      : await getExchangeTable()
    let repaired = false
    if (legacyRepairSteps) {
    for (let pass = 0; pass < 16; pass += 1) {
      events = [...(await agent.session.readEvents())]
      const nodes = readSurfaceNodes(sessionId, events)
      const index = indexEvents(events)
      const messages = surfaceMessages(nodes, index)
      const ensured = await ensureTreeLocked({ sessionId, table, index, messages, repair: true })
      if (ensured.changed === true) repaired = true

      const promptUseCounts = new Map()
      for (const event of events) {
        if (event.type !== 'user/message' || event.surfaceOp !== 'append') continue
        const id = event.data?.id
        if (typeof id !== 'string') continue
        promptUseCounts.set(id, (promptUseCounts.get(id) ?? 0) + 1)
      }
      const duplicatedPrompt = messages.find(message => (
        message.role === 'user' && (promptUseCounts.get(message.messageId) ?? 0) > 1
      ))
      if (duplicatedPrompt !== undefined) {
        const target = await table.get(exchangeKey(sessionId, duplicatedPrompt.seq))
        if (target?.sessionId === sessionId) {
          const sync = await syncDescendantsLocked({ sessionId, agent, table, target })
          if (sync.warnings.length > 0) {
            logWarn(ctx, `[${PLUGIN_ID}] duplicated prompt id repair reported: ${sync.warnings.join(', ')}`)
          }
          repaired = true
          continue
        }
      }

      let staleTarget
      for (const entry of exchangeEntriesForSession(table, sessionId)) {
        const record = entry.record
        if (!nodes.includes(record.userSeq) || !nodes.includes(record.assistantSeq)) continue
        const promptEvent = index.bySeq.get(record.userSeq)
        const answerEvent = index.bySeq.get(record.assistantSeq)
        if (promptEvent?.type !== 'user/message' || answerEvent?.type !== 'assistant/message'
          || promptEvent.data?.id !== record.userMessageId
          || answerEvent.data?.message?.id !== record.assistantMessageId) continue
        const branch1 = activeBranch1Of(record)
        const branch2 = activeBranch2Of(branch1)
        if (branch1 === undefined || branch2 === undefined) continue
        if (!isStaleBranchTemplate(events, index, record, branch2)) continue
        if (staleTarget === undefined || record.turn < staleTarget.turn) staleTarget = record
      }
      if (staleTarget !== undefined) {
        const sync = await syncDescendantsLocked({ sessionId, agent, table, target: staleTarget })
        if (sync.warnings.length > 0) {
          logWarn(ctx, `[${PLUGIN_ID}] stale branch-template repair reported: ${sync.warnings.join(', ')}`)
        }
        repaired = true
        continue
      }
      break
    }
    }
    let lineageMapped = false
    if (typeof importLegacyTree === 'function') {
      try {
        events = [...(await agent.session.readEvents())]
        const result = await importLegacyTree({
          sessionId,
          session: agent.session,
          events,
          table,
          reconcile: false,
          allowAnchors: !legacyRepairSteps,
        })
        lineageMapped = result?.mapped === true
        if (result !== undefined && typeof tagSessionV2 === 'function') {
          try {
            await tagSessionV2(sessionId)
          } catch (error) {
            logWarn(ctx, `[${PLUGIN_ID}] could not tag "${sessionId}" for the new branch backend: ${errorText(error)}`)
          }
        }
      } catch (error) {
        logWarn(ctx, `[${PLUGIN_ID}] could not map the legacy branch tree of "${sessionId}" into the lineage store: ${errorText(error)}`)
      }
    }
    return {
      repaired: repaired || repairedStoredLog,
      skipped: false,
      lineageMapped,
    }
  }

  async function repairSessionsNow() {
    const table = await getExchangeTable()
    const sessionIds = new Set()
    for (const [, record] of table.entries()) {
      if (record !== null && typeof record === 'object' && typeof record.sessionId === 'string') {
        sessionIds.add(record.sessionId)
      }
    }
    const persistence = ctx.get('sessionPersistence')
    const liveSessions = ctx.get('sessions')
    const liveAgents = ctx.get('agents')
    if (typeof persistence?.stat === 'function') {
      for (const sessionId of [...sessionIds]) {
        if (liveSessions?.get?.(sessionId) !== undefined) continue
        if (liveAgents?.get?.(sessionId) !== undefined) continue
        try {
          if (await persistence.stat(sessionId) === undefined) sessionIds.delete(sessionId)
        } catch {
          // An unreadable store is not proof of deletion; let the explicit repair pass report it.
        }
      }
    }
    if (typeof isLegacyTreeMigrated === 'function') {
      for (const sessionId of [...sessionIds]) {
        try {
          if (await isLegacyTreeMigrated(sessionId)) sessionIds.delete(sessionId)
        } catch (error) {
          logWarn(ctx, `[${PLUGIN_ID}] could not determine whether "${sessionId}" was already migrated: ${errorText(error)}`)
        }
      }
    }
    let repaired = 0
    let skipped = 0
    let lineageMapped = 0
    for (const sessionId of sessionIds) {
      try {
        const result = await withSessionLock(sessionId, () => repairSessionLocked(sessionId))
        if (result.repaired) repaired += 1
        if (result.skipped) skipped += 1
        if (result.lineageMapped) lineageMapped += 1
      } catch (error) {
        skipped += 1
        logWarn(ctx, `[${PLUGIN_ID}] could not repair Session "${sessionId}": ${errorText(error)}`)
      }
    }
    return { checked: sessionIds.size, repaired, skipped, lineageMapped }
  }

  function repairSessions() {
    if (repairInFlight !== null) return repairInFlight
    repairInFlight = repairSessionsNow().finally(() => { repairInFlight = null })
    return repairInFlight
  }

  return { repairSessions }
}
