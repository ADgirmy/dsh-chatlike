// Host half of dsh-chatlike.
//
// Branch variants live in one conversation. Selecting, editing or regenerating
// a version materializes the selected path as real appended DSH turns: each
// reply version keeps its own host message id, text, timestamp and usage, while
// every prompt replay gets a fresh user-message id (DSH keys input contexts by
// that id). Native copy, feedback, fork, navigation, time and token accounting
// all see the selected version. Superseded and shadowed turns stay in the
// append-only log and are hidden from the model surface by path-switch carriers.
// The client still renders the switchers and a time overlay from branch metadata.
//
// Variant message projections remain installed for visibility hiding and for
// legacy records; after materialization the active text is already the real
// message content and no longer depends on a text override.
//
// Branch metadata now has a content-free relation store (dsh_chatlike_lineage)
// whose nodes reference raw DSH events; the legacy exchange table remains the
// active-operation compatibility index while that layer is migrated.
// Whole-turn delete still uses the official surface-replace carrier and the
// client hides the turn's transcript rows.

import { randomUUID } from 'node:crypto'
import { mkdtemp, open as openFile, rm as removePath } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir as systemTempDir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import {
  LogicError,
  EXCHANGE_VERSION,
  GOAL_REPLAY_SOURCE_KIND,
  OPERATION_RECORD_TYPE,
  OPERATION_VERSION,
  PLUGIN_ID,
  VARIANT_RECORD_TYPE,
  activeBranch1Of,
  activeBranch2Of,
  addBranch1,
  addBranch2,
  appendContinuationBlocks,
  chatPrefixCompletionMessages,
  answerAnchorOfTurn,
  applyVariantContent,
  assistantEditableRegion,
  branch1IndexOf,
  branch2MessageId,
  branch2IndexOf,
  bracketFor,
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
  indexEvents,
  isBusyEvents,
  isActivePairHidden,
  isHiddenPlaceholderMessage,
  isPluginCarrier,
  isPluginCarrierMessage,
  isVirtualAnswerMessageId,
  leafVersionPaths,
  messageContentOf,
  mergeExchangeVersions,
  nonTextCount,
  pathSwitchCarrier,
  parseExchangeRecord,
  planSingleTurnDelete,
  planSubtreeDelete,
  projectAssistantImagesForModel,
  projectVariantData,
  removeActivePair,
  replaceBranch2,
  replaceAssistantEditableBlocks,
  replaceTextContent,
  selectBranch1,
  selectBranch2,
  setActivePairHidden,
  shadowCarrier,
  surfaceMessages,
  supersededTurns,
  textBlockCount,
  visibilityTargetsForExchange,
} from './logic.js'
import { buildCleanConversationWrites, findLeafSnapshot } from './exporting.js'
import {
  LINEAGE_CONTENT_VERSION,
  LINEAGE_CONTENT_RECORD_TYPE,
  LINEAGE_VERSION,
  lineageTurnNodes,
  parseLineageContentAnchor,
  parseLineageExchange,
  parseLineageLink,
  parseLineageMeta,
  parseLineageMode,
  parseLineagePrompt,
  parseLineageReply,
  parseLineageSession,
} from './lineage.js'
import {
  createSessionLogValidator,
  createSessionRepair,
  originalBranchTemplate,
} from './session-repair.js'
import {
  buildReplayWrites,
  findPromptEvent,
  findTurnEnd,
  lastTurnOf,
  syncAgentTurn,
} from './native.js'
import { findWorkspaceGitRepos, GitReferenceError, resolveGitReference } from './git-refs.js'
import {
  DEEPSEEK_IMPORT_DEFAULTS,
  DeepseekImportError,
  importDeepseekExport,
  inspectDeepseekExport,
} from './deepseek-import.js'
import Schema from '@deepseek-ai/schemastery'
import {
  DEFAULT_GOAL_MESSAGE_POLICY,
  goalMessageAllows,
  goalMessageCapabilities,
  goalMessageReason,
  goalMessageReasonMessage,
  goalMessageReasonKey,
  normalizeGoalMessagePolicy,
} from './goal-policy.js'

export {
  DEFAULT_GOAL_MESSAGE_POLICY,
  GOAL_MESSAGE_CAPABILITY_NAMES,
  GOAL_MESSAGE_CAPABILITIES_NONE,
  GOAL_MESSAGE_POLICY_VERSION,
  goalMessageCapabilities,
  goalMessageAllows,
  normalizeGoalMessagePolicy,
} from './goal-policy.js'

const ROUTE_BASE = '/dsh-chatlike'
const MAX_BODY_BYTES = 4 * 1024 * 1024
const MAX_EDIT_BODY_BYTES = 64 * 1024 * 1024
const MAX_IMPORT_UPLOAD_BYTES = 5 * 1024 * 1024 * 1024
const MAX_IMPORT_SESSIONS = DEEPSEEK_IMPORT_DEFAULTS.maxSessions
const MAX_IMPORT_ENTRY_BYTES = DEEPSEEK_IMPORT_DEFAULTS.maxEntryBytes
const MAX_IMPORT_TITLE_BYTES = DEEPSEEK_IMPORT_DEFAULTS.maxTitleBytes
const SESSION_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/
const SESSION_STORE_SPECIFIER = '@deepseek-ai/dsh-session-store'
const PROJECTION_KEY = '__DSH_CHATLIKE_VARIANT_PROJECTION__'
const PROJECTION_HANDLER_KEY = '__DSH_CHATLIKE_VARIANT_HANDLER__'
const IDLE_POLL_MS = 250

function parseBranchGroup(record) {
  if (record === null || typeof record !== 'object' || Array.isArray(record)) {
    throw new Error('branch group record must be an object')
  }
  const { id, createdAt, branches } = record
  if (typeof id !== 'string' || id.length === 0) throw new Error('branch group id is invalid')
  if (typeof createdAt !== 'number' || !Number.isFinite(createdAt)) throw new Error('branch group createdAt is invalid')
  if (!Array.isArray(branches) || branches.length === 0) throw new Error('branch group has no branches')
  const normalizedBranches = branches.map((branch) => {
    if (branch === null || typeof branch !== 'object' || Array.isArray(branch)) {
      throw new Error('branch member must be an object')
    }
    if (typeof branch.sessionId !== 'string' || branch.sessionId.length === 0) {
      throw new Error('branch member sessionId is invalid')
    }
    if (!Number.isInteger(branch.turn) || branch.turn < 0) throw new Error('branch member turn is invalid')
    if (typeof branch.createdAt !== 'number' || !Number.isFinite(branch.createdAt)) {
      throw new Error('branch member createdAt is invalid')
    }
    return { sessionId: branch.sessionId, turn: branch.turn, createdAt: branch.createdAt }
  })
  return { id, createdAt, branches: normalizedBranches }
}

// `groups` is the v1 branch-session table. It stays declared so old rows keep
// validating; the in-conversation implementation only uses `exchanges`.
const branchDomainSpec = {
  name: 'dsh_chatlike',
  version: 1,
  tables: {
    groups: { valueSchema: { parse: parseBranchGroup } },
    exchanges: { valueSchema: { parse: parseExchangeRecord } },
  },
}

const lineageDomainSpec = {
  name: 'dsh_chatlike_lineage',
  version: LINEAGE_VERSION,
  layout: 'per-record',
  tables: {
    exchanges: { valueSchema: { parse: parseLineageExchange } },
    prompts: { valueSchema: { parse: parseLineagePrompt } },
    replies: { valueSchema: { parse: parseLineageReply } },
    sessions: { valueSchema: { parse: parseLineageSession } },
    links: { valueSchema: { parse: parseLineageLink } },
    modes: { valueSchema: { parse: parseLineageMode } },
    meta: { valueSchema: { parse: parseLineageMeta } },
  },
}

export const name = 'dsh-chatlike'
export const inject = ['webServer']

// Volatile fields appear in DSH's configuration forms and can change without
// restarting the Host plugin. The client reads the same form over configForms.
export const Config = Schema.object({
  boldUi: Schema.boolean().default(true).volatile(),
  chatModeOnly: Schema.boolean().default(false).volatile(),
  confirmRegenerate: Schema.boolean().default(false).volatile(),
  confirmContinue: Schema.boolean().default(true).volatile(),
  editModelOverwrite: Schema.boolean().default(false).volatile(),
  continueOverwrite: Schema.boolean().default(false).volatile(),
  switchAnimation: Schema.boolean().default(true).volatile(),
  streamAnimation: Schema.boolean().default(true).volatile(),
  quickButtons: Schema.array(Schema.string()).default([
    'editUser', 'editAssistant', 'regenerate', 'continue', 'hide', 'share', 'delete', 'viewInTree',
  ]).volatile(),
  quickButtonGitCommit: Schema.boolean().default(true).volatile(),
  assistantImageInsertionEnabled: Schema.boolean().default(false).volatile(),
  assistantImageTextEnabled: Schema.boolean().default(true).volatile(),
})

class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.code = code
    if (details !== undefined) this.details = details
  }
}

function errorText(error) {
  if (error instanceof Error) return error.message
  if (error !== null && typeof error === 'object' && typeof error.message === 'string') return error.message
  return String(error)
}

function logWarn(ctx, message) {
  try {
    if (typeof ctx.logger?.warn === 'function') ctx.logger.warn(message)
  } catch {
    // Logging is diagnostic only and must never affect a route response.
  }
}

function errorStatus(code) {
  if (typeof code !== 'string') return 500
  if (code.includes('not-found')) return 404
  if (code.includes('bad-request') || code.includes('invalid') || code.includes('title-invalid')) return 400
  if (code.includes('busy') || code.includes('writer-held') || code.includes('fork-unavailable') || code.includes('migration-required')) return 409
  if (code.includes('forbidden') || code.includes('unauthorized')) return 403
  return 500
}

function serviceError(error) {
  if (error instanceof HttpError) return error
  if (error instanceof LogicError) return new HttpError(400, error.code, error.message)
  const code = typeof error?.code === 'string' ? error.code : 'internal'
  const message = errorText(error)
  return new HttpError(errorStatus(code), code, message)
}

function requireService(ctx, key) {
  const service = ctx.get(key)
  if (service === undefined || service === null) {
    throw new HttpError(503, 'service-unavailable', `DSH service "${key}" is not available in this profile.`)
  }
  return service
}

function surfaceNodesFor(ctx, sessionId, events) {
  const liveNodes = ctx.get('sessions')?.get?.(sessionId)?.surface?.nodes
  if (Array.isArray(liveNodes)) return [...liveNodes]
  return foldSurfaceNodes(events).nodes
}

async function readLog(ctx, sessionId) {
  const live = ctx.get('sessions')?.get?.(sessionId)
  if (live !== undefined) {
    const events = typeof live.readEvents === 'function'
      ? await live.readEvents()
      : live.snapshotEvents()
    return {
      header: live.header,
      inheritedEventCount: live.inheritedEventCount,
      events: [...events],
      live: true,
    }
  }
  const query = requireService(ctx, 'sessionQuery')
  try {
    const snapshot = await query.readSession(sessionId)
    return {
      header: snapshot.session,
      inheritedEventCount: snapshot.inheritedEventCount,
      events: [...snapshot.events],
      live: false,
    }
  } catch (error) {
    if (error instanceof HttpError) throw error
    throw serviceError(error)
  }
}

async function liveAgentFor(ctx, sessionId) {
  const controller = requireService(ctx, 'sessionController')
  let result
  try {
    result = await controller.resolveAgent(sessionId)
  } catch (error) {
    throw serviceError(error)
  }
  if (result?.agent !== undefined) return result.agent
  if (result?.error !== undefined) throw serviceError(result.error)
  if (result && typeof result === 'object' && result.session !== undefined) return result
  throw new HttpError(404, 'session-not-found', `Session "${sessionId}" was not found.`)
}

function selectionOf(value) {
  if (value === null || typeof value !== 'object') return undefined
  if (typeof value.provider !== 'string' || typeof value.model !== 'string') return undefined
  const selection = { provider: value.provider, model: value.model }
  if (value.reasoningEffort !== undefined) selection.reasoningEffort = value.reasoningEffort
  return selection
}

function sourceSelection(ctx, agent, events) {
  const current = selectionOf(agent?.model?.current?.())
  if (current !== undefined) return current
  for (let i = events.length - 1; i >= 0; i -= 1) {
    const event = events[i]
    if (event.type !== 'request/header') continue
    const choice = selectionOf(event.data?.header?.config)
    if (choice !== undefined) return choice
  }
  const defaults = ctx.get('agentDefaultModel')
  if (typeof defaults?.currentSelection === 'function') {
    return selectionOf(defaults.currentSelection())
  }
  return undefined
}

function hasPendingInput(agent) {
  const nextTurn = Array.isArray(agent?.inbox?.nextTurn) ? agent.inbox.nextTurn.length : 0
  if (nextTurn > 0) return true
  // DSH's permission switcher calls agent.inject() while idle to leave a
  // user-approval notice for the next model step. Such passive context (and
  // other non-user next-step injections) does not start a turn, so counting
  // it as pending input leaves the session busy forever after a permission
  // change. Only a user-authored steer is a real pending input.
  return Array.isArray(agent?.inbox?.nextStep)
    && agent.inbox.nextStep.some(message => message?.source?.kind === 'user')
}

function exchangeKey(sessionId, userSeq) {
  return `${sessionId}:${userSeq}`
}

function sharedVariantProjection() {
  try {
    const existing = globalThis[PROJECTION_KEY]
    if (existing !== undefined && existing !== null
      && existing.type === VARIANT_RECORD_TYPE
      && typeof existing.project === 'function') {
      return existing
    }
    const projection = {
      type: VARIANT_RECORD_TYPE,
      project(event, context) {
        const handler = globalThis[PROJECTION_HANDLER_KEY]
        try {
          return typeof handler === 'function'
            ? handler(event, context)
            : projectVariantData(event?.data, context)
        } catch {
          return new Map()
        }
      },
    }
    globalThis[PROJECTION_KEY] = projection
    return projection
  } catch {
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
}

let fallbackProjectionRegistered = false

/**
 * Install the message projection for this process. This deliberately does not
 * use the fiber-owned registration helper: an open session that already folded
 * a projection becomes unreadable when its projection object leaves the
 * registry, so the definition is retained for the process lifetime.
 */
function installVariantProjection(ctx) {
  try {
    globalThis[PROJECTION_HANDLER_KEY] = (event, context) => projectVariantData(event?.data, context)
  } catch {
    // A frozen globalThis only disables hot-reload handler replacement.
  }
  const sessions = ctx.get('sessions')
  if (sessions === undefined || sessions === null) {
    throw new HttpError(503, 'projection-unavailable', 'The DSH session store is not available for branch projections.')
  }
  const projections = sessions.messageProjections
  if (Array.isArray(projections)) {
    if (!projections.some(entry => entry?.type === VARIANT_RECORD_TYPE)) {
      projections.push(sharedVariantProjection())
    }
    return
  }
  if (typeof sessions.registerMessageProjection === 'function') {
    if (fallbackProjectionRegistered) return
    try {
      sessions.registerMessageProjection(sharedVariantProjection())
      fallbackProjectionRegistered = true
    } catch (error) {
      if (!/already registered/iu.test(errorText(error))) {
        throw new HttpError(503, 'projection-unavailable', `Cannot register the branch projection: ${errorText(error)}`)
      }
      fallbackProjectionRegistered = true
    }
    return
  }
  throw new HttpError(503, 'projection-unavailable', 'This DSH session store exposes no message projection registry.')
}

let hostSessionStorePromise
let turnUsagePromise

/**
 * Resolve the host's own session-store module instance. Linked plugins cannot
 * resolve official packages from their workspace, so the module is loaded from
 * the running DSH installation and must be the same class identity the host
 * uses: `Session.#appendRecord` is brand-checked.
 */
async function loadHostSessionStore() {
  if (hostSessionStorePromise !== undefined) return hostSessionStorePromise
  hostSessionStorePromise = (async () => {
    const attempts = [
      ['bare', () => import(SESSION_STORE_SPECIFIER)],
      ['host-entry', async () => {
        const require = createRequire(process.argv[1] ?? import.meta.url)
        const resolved = require.resolve(SESSION_STORE_SPECIFIER)
        return import(pathToFileURL(resolved).href)
      }],
      ['resources', async () => {
        const resources = process.resourcesPath ?? join(process.execPath, '..', 'resources')
        const resolved = join(
          resources, 'app.asar', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-session-store', 'lib', 'index.js',
        )
        return import(pathToFileURL(resolved).href)
      }],
    ]
    const failures = []
    for (const [name, load] of attempts) {
      try {
        const module = await load()
        if (typeof module?.appendPluginRecord === 'function' && typeof module?.Session === 'function') {
          return module
        }
        failures.push(`${name}: module has no appendPluginRecord/Session`)
      } catch (error) {
        failures.push(`${name}: ${errorText(error)}`)
      }
    }
    throw new Error(`Cannot resolve the host session store (${failures.join('; ')})`)
  })()
  hostSessionStorePromise.catch(() => {
    hostSessionStorePromise = undefined
  })
  return hostSessionStorePromise
}

/**
 * Load DSH's own token-usage fold so a branch's stored accounting matches
 * what the host shows for the live turn, including every billed attempt.
 */
async function loadTurnUsageDeriver() {
  if (turnUsagePromise !== undefined) return turnUsagePromise
  turnUsagePromise = (async () => {
    const attempts = [
      ['bare', () => import('@deepseek-ai/dsh-token-meter/client')],
      ['host-entry', async () => {
        const require = createRequire(process.argv[1] ?? import.meta.url)
        const resolved = require.resolve('@deepseek-ai/dsh-token-meter/client')
        return import(pathToFileURL(resolved).href)
      }],
      ['resources', async () => {
        const resources = process.resourcesPath ?? join(process.execPath, '..', 'resources')
        const resolved = join(
          resources, 'app.asar', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-token-meter', 'lib', 'types', 'client.js',
        )
        return import(pathToFileURL(resolved).href)
      }],
      ['install-env', async () => {
        if (typeof process.env.DSH_INSTALL_DIR !== 'string' || process.env.DSH_INSTALL_DIR === '') {
          throw new Error('DSH_INSTALL_DIR is not set')
        }
        const resolved = join(process.env.DSH_INSTALL_DIR, '..', 'dsh-token-meter', 'lib', 'types', 'client.js')
        return import(pathToFileURL(resolved).href)
      }],
    ]
    const failures = []
    for (const [name, load] of attempts) {
      try {
        const module = await load()
        if (typeof module?.deriveTurnTokenUsage === 'function') return module.deriveTurnTokenUsage
        failures.push(`${name}: module has no deriveTurnTokenUsage`)
      } catch (error) {
        failures.push(`${name}: ${errorText(error)}`)
      }
    }
    throw new Error(`Cannot resolve the host token-usage fold (${failures.join('; ')})`)
  })()
  turnUsagePromise.catch(() => {
    turnUsagePromise = undefined
  })
  return turnUsagePromise
}

async function turnUsageSummary(ctx, index, turn) {
  try {
    const derive = await loadTurnUsageDeriver()
    const turnEvents = [...index.bySeq.values()].filter(event => index.turnOf.get(event.seq) === turn)
    const usage = derive(turnEvents)
    return usage === null || typeof usage !== 'object' ? undefined : usage
  } catch (error) {
    logWarn(ctx, `${PLUGIN_ID}: token usage is unavailable for turn ${turn}: ${errorText(error)}`)
    return undefined
  }
}

/** Convert a stored DSH turn-usage summary into one message usage sample. */
export function messageUsageFromSummary(summary) {
  if (summary === null || typeof summary !== 'object') return undefined
  if (!Number.isSafeInteger(summary.uncachedInputTokens)
    || !Number.isSafeInteger(summary.outputTokens)
    || !Number.isSafeInteger(summary.totalTokens)) return undefined
  return {
    inputTokens: summary.uncachedInputTokens,
    outputTokens: summary.outputTokens,
    totalTokens: summary.totalTokens,
    ...(summary.cacheReadTokens === undefined ? {} : { cacheReadTokens: summary.cacheReadTokens }),
    ...(summary.cacheWriteTokens === undefined ? {} : { cacheWriteTokens: summary.cacheWriteTokens }),
    ...(summary.reasoningTokens === undefined ? {} : { reasoningTokens: summary.reasoningTokens }),
  }
}

/** A valid zero-valued accounting sample for non-closing steps of a replayed turn. */
export function zeroUsageLike(sample) {
  return {
    inputTokens: 0,
    outputTokens: 0,
    totalTokens: 0,
    ...(sample.cacheReadTokens === undefined ? {} : { cacheReadTokens: 0 }),
    ...(sample.cacheWriteTokens === undefined ? {} : { cacheWriteTokens: 0 }),
    ...(sample.reasoningTokens === undefined ? {} : { reasoningTokens: 0 }),
  }
}

const REPLAY_USAGE_OPTIONAL_FIELDS = ['cacheReadTokens', 'cacheWriteTokens', 'reasoningTokens']

function isReplayUsageCount(value) {
  return Number.isSafeInteger(value) && value >= 0
}

function lastReplayStreamUsage(stream) {
  if (!Array.isArray(stream)) return undefined
  for (let index = stream.length - 1; index >= 0; index -= 1) {
    const usage = stream[index]?.usage
    if (usage !== undefined) return usage
  }
  return undefined
}

/**
 * Recover the provider sample for one original assistant step. A branch replay
 * stores a whole-turn accounting sample on its closing reply and zeroes the
 * earlier replies, so follow the replay pointer back to the native step before
 * using its usage. Passing a synthetic whole-turn sample off as one request
 * makes token-meter's context pressure sample the sum of every step.
 */
function sourceAssistantUsage(index, seq) {
  const seen = new Set()
  let currentSeq = seq
  for (let depth = 0; depth < 16; depth += 1) {
    if (!Number.isSafeInteger(currentSeq) || seen.has(currentSeq)) return undefined
    seen.add(currentSeq)
    const event = index.bySeq.get(currentSeq)
    if (event?.type !== 'assistant/message') return undefined
    const originalSeq = event.data?.message?.source?.branchReplayOriginalSeq
    if (Number.isSafeInteger(originalSeq)) {
      currentSeq = originalSeq
      continue
    }
    return event.data?.usage ?? lastReplayStreamUsage(event.data?.stream)
  }
  return undefined
}

function replayUsageSample(usage, target) {
  if (usage === null || typeof usage !== 'object') return undefined
  if (!isReplayUsageCount(usage.inputTokens)
    || !isReplayUsageCount(usage.outputTokens)
    || !isReplayUsageCount(usage.totalTokens)) {
    return undefined
  }
  const sample = {
    inputTokens: usage.inputTokens,
    outputTokens: usage.outputTokens,
    totalTokens: usage.totalTokens,
  }
  for (const key of REPLAY_USAGE_OPTIONAL_FIELDS) {
    if (target[key] === undefined) continue
    if (!isReplayUsageCount(usage[key])) return undefined
    sample[key] = usage[key]
  }
  return sample
}

function splitReplayUsage(total, count) {
  const base = Math.floor(total / count)
  const remainder = total % count
  return Array.from({ length: count }, (_, index) => base + (index < remainder ? 1 : 0))
}

function assignAggregateReplayUsage(group, source, target) {
  for (const write of group) {
    if (write.replayOf === source.assistantSeq) write.data.usage = structuredClone(target)
    else write.data.usage = zeroUsageLike(target)
  }
}

/**
 * Restore per-step provider usage on replayed assistant messages.
 *
 * `buildReplayWrites` copies every surface assistant step of a turn, while the
 * branch record stores only DSH's whole-turn summary. The old assignment put
 * that whole-turn sum on the closing reply and zeroed the earlier steps, so
 * token-meter treated the sum as one request and context occupancy jumped by
 * the complete turn. Keep the closing reply's real final-step sample and move
 * any failed-attempt residual to earlier steps, preserving DSH's total usage
 * without making the closing sample cumulative.
 */
export function applyReplayUsage(writes, index, sourceMeta) {
  if (!Array.isArray(writes) || !Array.isArray(sourceMeta)) return
  const sources = new Map(sourceMeta.map(source => [source.sourceTurn, source]))
  const groups = new Map()
  for (const write of writes) {
    if (write?.type !== 'assistant/message' || typeof write.replayOf !== 'number') continue
    const source = sources.get(index.turnOf.get(write.replayOf))
    if (source === undefined) continue
    let group = groups.get(source)
    if (group === undefined) {
      group = []
      groups.set(source, group)
    }
    group.push(write)
  }
  for (const [source, group] of groups) {
    const target = messageUsageFromSummary(source.branch2.usage)
    if (target === undefined) {
      for (const write of group) delete write.data.usage
      continue
    }
    if (source.virtual === true) {
      assignAggregateReplayUsage(group, source, target)
      continue
    }
    const samples = group.map(write => replayUsageSample(
      sourceAssistantUsage(index, write.replayOf), target,
    ))
    if (samples.some(sample => sample === undefined)) {
      assignAggregateReplayUsage(group, source, target)
      continue
    }
    const sum = key => samples.reduce((total, sample) => total + (sample[key] ?? 0), 0)
    const targetKnown = target.inputTokens + target.outputTokens
      + (target.cacheReadTokens ?? 0) + (target.cacheWriteTokens ?? 0)
    const targetUnknown = target.totalTokens - targetKnown
    let baseUnknown = 0
    let valid = targetUnknown >= 0
    for (const sample of samples) {
      const known = sample.inputTokens + sample.outputTokens
        + (sample.cacheReadTokens ?? 0) + (sample.cacheWriteTokens ?? 0)
      const unknown = sample.totalTokens - known
      if (!Number.isSafeInteger(unknown) || unknown < 0) {
        valid = false
        break
      }
      baseUnknown += unknown
    }
    const residual = {
      inputTokens: target.inputTokens - sum('inputTokens'),
      outputTokens: target.outputTokens - sum('outputTokens'),
      cacheReadTokens: target.cacheReadTokens === undefined
        ? 0 : target.cacheReadTokens - sum('cacheReadTokens'),
      cacheWriteTokens: target.cacheWriteTokens === undefined
        ? 0 : target.cacheWriteTokens - sum('cacheWriteTokens'),
      reasoningTokens: target.reasoningTokens === undefined
        ? 0 : target.reasoningTokens - sum('reasoningTokens'),
      unknown: targetUnknown - baseUnknown,
    }
    if (!valid || Object.values(residual).some(value => !Number.isSafeInteger(value) || value < 0)) {
      assignAggregateReplayUsage(group, source, target)
      continue
    }
    if (Object.values(residual).every(value => value === 0)) {
      for (let index = 0; index < group.length; index += 1) {
        group[index].data.usage = structuredClone(samples[index])
      }
      continue
    }
    const closing = group.find(write => write.replayOf === source.assistantSeq)
    const recipients = closing === undefined ? [] : group.filter(write => write !== closing)
    if (target.reasoningTokens !== undefined || recipients.length === 0) {
      assignAggregateReplayUsage(group, source, target)
      continue
    }
    const shares = {
      inputTokens: splitReplayUsage(residual.inputTokens, recipients.length),
      outputTokens: splitReplayUsage(residual.outputTokens, recipients.length),
      cacheReadTokens: splitReplayUsage(residual.cacheReadTokens, recipients.length),
      cacheWriteTokens: splitReplayUsage(residual.cacheWriteTokens, recipients.length),
      unknown: splitReplayUsage(residual.unknown, recipients.length),
    }
    const recipientIndex = new Map(recipients.map((write, index) => [write, index]))
    for (let index = 0; index < group.length; index += 1) {
      const write = group[index]
      const sample = samples[index]
      const recipient = recipientIndex.get(write)
      if (recipient === undefined) {
        write.data.usage = structuredClone(sample)
        continue
      }
      const known = sample.inputTokens + sample.outputTokens
        + (sample.cacheReadTokens ?? 0) + (sample.cacheWriteTokens ?? 0)
      const sampleUnknown = sample.totalTokens - known
      const next = {
        inputTokens: sample.inputTokens + shares.inputTokens[recipient],
        outputTokens: sample.outputTokens + shares.outputTokens[recipient],
        totalTokens: 0,
      }
      if (target.cacheReadTokens !== undefined) {
        next.cacheReadTokens = (sample.cacheReadTokens ?? 0) + shares.cacheReadTokens[recipient]
      }
      if (target.cacheWriteTokens !== undefined) {
        next.cacheWriteTokens = (sample.cacheWriteTokens ?? 0) + shares.cacheWriteTokens[recipient]
      }
      next.totalTokens = next.inputTokens + next.outputTokens
        + (next.cacheReadTokens ?? 0) + (next.cacheWriteTokens ?? 0)
        + sampleUnknown + shares.unknown[recipient]
      write.data.usage = next
    }
  }
}

function createHostRuntime(ctx) {
  let readyPromise
  const validateSessionLog = createSessionLogValidator({ ctx, loadHostSessionStore })
  return {
    installProjection() {
      installVariantProjection(ctx)
    },
    ensureReady() {
      if (readyPromise !== undefined) return readyPromise
      readyPromise = (async () => {
        installVariantProjection(ctx)
        const module = await loadHostSessionStore()
        const live = ctx.get('sessions')?.list?.() ?? []
        if (live.length > 0 && !live.some(session => session.constructor === module.Session)) {
          throw new HttpError(
            503,
            'projection-unavailable',
            'The loaded session store is not the running DSH copy; restart DSH so the branch projection can attach to live sessions.',
          )
        }
        return module
      })()
      readyPromise.catch(() => {
        readyPromise = undefined
      })
      return readyPromise
    },
    async appendVariant(session, data) {
      const module = await loadHostSessionStore()
      if (!(session instanceof module.Session)) {
        throw new HttpError(
          503,
          'projection-unavailable',
          'The branch writer does not belong to the running DSH session store.',
        )
      }
      return module.appendPluginRecord(session, VARIANT_RECORD_TYPE, data)
    },
    async appendOperation(session, data) {
      const module = await loadHostSessionStore()
      if (!(session instanceof module.Session)) {
        throw new HttpError(
          503,
          'projection-unavailable',
          'The branch writer does not belong to the running DSH session store.',
        )
      }
      return module.appendPluginRecord(session, OPERATION_RECORD_TYPE, data)
    },
    async appendLineageContent(session, data) {
      const module = await loadHostSessionStore()
      if (!(session instanceof module.Session)) {
        throw new HttpError(
          503,
          'projection-unavailable',
          'The lineage writer does not belong to the running DSH session store.',
        )
      }
      return module.appendPluginRecord(session, LINEAGE_CONTENT_RECORD_TYPE, parseLineageContentAnchor(data))
    },
    validateSessionLog,
    async flush(session) {
      const sessions = ctx.get('sessions')
      if (typeof sessions?.flush === 'function') {
        try {
          const handled = await sessions.flush(session)
          if (handled !== false) return { flushed: true }
        } catch (error) {
          return { flushed: false, warning: `The session could not be flushed: ${errorText(error)}` }
        }
      }
      const persistence = ctx.get('sessionPersistence')
      if (typeof persistence?.flush === 'function') {
        try {
          await persistence.flush()
          return { flushed: true }
        } catch (error) {
          return { flushed: false, warning: `The session could not be flushed: ${errorText(error)}` }
        }
      }
      return { flushed: false, warning: 'No session flush handler handled the session.' }
    },
  }
}

function createService(ctx, runtime = createHostRuntime(ctx), pluginConfig) {
  let exchangeDomain
  let exchangeTablePromise
  let lineageDomain
  let lineageTablesPromise
  const branchModeCache = new Map()
  const testLegacyBranchBackend = pluginConfig?.__testBranchBackend === 'legacy'
  const sessionQueues = new Map()
  const generations = new Map()
  let exportInFlight = null
  let deepseekImportClaim = null
  const ALL_GOAL_CAPABILITIES = Object.freeze({
    edit: true, regenerate: true, hide: true, delete: true, branch: true,
  })
  const currentGoalMessagePolicy = () => {
    try {
      const candidate = runtime?.goalMessagePolicy
        ?? (typeof ctx.get === 'function' ? ctx.get('chatlikeGoalMessagePolicy') : undefined)
      return normalizeGoalMessagePolicy(candidate)
    } catch {
      return DEFAULT_GOAL_MESSAGE_POLICY
    }
  }

  const readPluginSetting = (field) => {
    let live
    try {
      live = pluginConfig ?? ctx.get('config')?.resolveConfigByPackage?.(PLUGIN_ID)
    } catch {
      return undefined
    }
    const value = live?.[field]
    try {
      return value !== undefined && value !== null && typeof value.get === 'function' ? value.get() : value
    } catch {
      return undefined
    }
  }
  const goalContext = (item) => ({
    messageId: item?.messageId,
    role: item?.role,
    turn: item?.turn,
    goalLocked: item?.goalLocked === true,
  })
  const assertGoalActionAllowed = (item, action) => {
    if (item?.goalLocked !== true) return
    const policy = currentGoalMessagePolicy()
    if (goalMessageAllows(policy, goalContext(item), action)) return
    throw new HttpError(409, goalMessageReason(policy), goalMessageReasonMessage(policy))
  }

  async function getExchangeTable() {
    if (exchangeTablePromise !== undefined) return exchangeTablePromise
    exchangeTablePromise = (async () => {
      const domainService = requireService(ctx, 'storageDomain')
      for (let attempt = 0; attempt < 5; attempt += 1) {
        try {
          exchangeDomain = await domainService.open(branchDomainSpec)
          return exchangeDomain.table('exchanges')
        } catch (error) {
          // A hot reload can race the previous fiber's asynchronous close.
          if (attempt < 4 && /already-open|still closing/iu.test(errorText(error))) {
            await new Promise(resolve => setTimeout(resolve, 50 * (attempt + 1)))
            continue
          }
          throw new HttpError(503, 'storage-unavailable', `Cannot open the branch store: ${errorText(error)}`)
        }
      }
      throw new HttpError(503, 'storage-unavailable', 'Cannot open the branch store.')
    })()
    exchangeTablePromise.catch(() => {
      exchangeTablePromise = undefined
    })
    return exchangeTablePromise
  }

  async function getLineageTables() {
    if (lineageTablesPromise !== undefined) return lineageTablesPromise
    lineageTablesPromise = (async () => {
      const domainService = requireService(ctx, 'storageDomain')
      let domain
      for (let attempt = 0; attempt < 5; attempt += 1) {
        try {
          domain = await domainService.open(lineageDomainSpec)
          break
        } catch (error) {
          // A hot reload can race the previous fiber's asynchronous close.
          if (attempt < 4 && /already-open|still closing/iu.test(errorText(error))) {
            await new Promise(resolve => setTimeout(resolve, 50 * (attempt + 1)))
            continue
          }
          throw new HttpError(503, 'storage-unavailable', `Cannot open the lineage store: ${errorText(error)}`)
        }
      }
      if (domain === undefined) {
        throw new HttpError(503, 'storage-unavailable', 'Cannot open the lineage store.')
      }
      lineageDomain = domain
      return {
        exchanges: domain.table('exchanges'),
        prompts: domain.table('prompts'),
        replies: domain.table('replies'),
        sessions: domain.table('sessions'),
        links: domain.table('links'),
        modes: domain.table('modes'),
        meta: domain.table('meta'),
      }
    })()
    lineageTablesPromise.catch(() => {
      lineageTablesPromise = undefined
    })
    return lineageTablesPromise
  }

  async function writeBranchMode(sessionId, mode, extra = {}) {
    if (mode !== 'v2' && mode !== 'legacy') {
      throw new HttpError(400, 'invalid', 'branch store mode must be v2 or legacy')
    }
    const tables = await getLineageTables()
    const current = tables.modes.get(sessionId)
    const legacyMigratedAt = extra.legacyMigratedAt ?? current?.legacyMigratedAt
    if (extra.force !== true
      && current?.mode === mode
      && current?.legacyMigratedAt === legacyMigratedAt) {
      branchModeCache.set(sessionId, mode)
      return current
    }
    const row = parseLineageMode({
      version: LINEAGE_VERSION,
      sessionId,
      mode,
      ...(legacyMigratedAt === undefined ? {} : { legacyMigratedAt }),
      taggedAt: Date.now(),
    })
    await tables.modes.put(sessionId, row)
    branchModeCache.set(sessionId, mode)
    return row
  }

  /**
   * Normal sessions always use the relation backend. The legacy backend is
   * only reachable through the test-only explicit per-session tag below; it is
   * never selected by inspecting a session's age or metadata.
   */
  async function getBranchStoreMode(sessionId) {
    if (branchModeCache.has(sessionId)) return branchModeCache.get(sessionId)
    const tables = await getLineageTables()
    const tag = tables.modes.get(sessionId)
    if (!testLegacyBranchBackend) {
      if (tag?.mode !== 'v2') await writeBranchMode(sessionId, 'v2')
      branchModeCache.set(sessionId, 'v2')
      return 'v2'
    }
    if (tag !== undefined) {
      branchModeCache.set(sessionId, tag.mode)
      return tag.mode
    }
    await writeBranchMode(sessionId, 'legacy')
    return 'legacy'
  }

  async function captureLineageTurn(session, turn) {
    const sessionId = session?.id
    if (typeof sessionId !== 'string' || sessionId === '' || !Number.isInteger(turn)) return false
    if (await getBranchStoreMode(sessionId) !== 'v2') return false
    return withSessionLock(sessionId, async () => {
      let events
      try {
        if (typeof session.readEvents === 'function') events = [...await session.readEvents()]
        else if (typeof session.snapshotEvents === 'function') events = [...session.snapshotEvents()]
      } catch {
        return false
      }
      if (!Array.isArray(events) || events.length === 0) return false
      const eventIndex = indexEvents(events)
      const operationRequestIds = new Set()
      for (const event of events) {
        if (event?.type !== OPERATION_RECORD_TYPE) continue
        const data = event.data
        if (data?.sessionId !== sessionId) continue
        const requestId = data.plan?.promptRequestId ?? data.promptRequestId
        if (typeof requestId === 'string' && requestId !== '') operationRequestIds.add(requestId)
      }
      if (operationRequestIds.size > 0) {
        for (const event of events) {
          if (event?.type !== 'user/message' || eventIndex.turnOf.get(event.seq) !== turn) continue
          const requestId = event.data?.source?.rpcId
          if (typeof requestId === 'string' && operationRequestIds.has(requestId)) return false
        }
      }
      const tables = await getLineageTables()
      const exchangeId = `lineage_${sessionId}_turn_${turn}_exchange`
      if (tables.exchanges.get(exchangeId) !== undefined) return false
      const state = tables.sessions.get(sessionId)
      const now = Date.now()
      const built = lineageTurnNodes({
        events,
        index: eventIndex,
        sessionId,
        turn,
        exchangeId,
        promptId: `lineage_${sessionId}_turn_${turn}_prompt`,
        replyId: `lineage_${sessionId}_turn_${turn}_reply`,
        sequence: state?.nextSequence ?? 0,
        parentReplyId: state?.headReplyId ?? null,
        now,
      })
      if (built === undefined) return false
      const promptMessageId = built.prompt.source?.messageId
      const replyMessageId = built.reply.source?.messageId
      for (const [, prompt] of tables.prompts.entries()) {
        if (prompt.sessionId === sessionId && prompt.source?.messageId === promptMessageId) return false
      }
      for (const [, reply] of tables.replies.entries()) {
        if (reply.sessionId === sessionId && reply.source?.messageId === replyMessageId) return false
      }
      const maxEventSeq = events.reduce((max, event) => (
        eventIndex.turnOf.get(event.seq) === turn && Number.isSafeInteger(event.seq)
          ? Math.max(max, event.seq)
          : max
      ), -1)
      const nextState = parseLineageSession({
        version: LINEAGE_VERSION,
        sessionId,
        headReplyId: built.reply.id,
        cursorSeq: Math.max(state?.cursorSeq ?? 0, maxEventSeq + 1),
        nextSequence: (state?.nextSequence ?? 0) + 1,
        createdAt: state?.createdAt ?? now,
        updatedAt: now,
      })
      await tables.prompts.put(built.prompt.id, built.prompt)
      await tables.replies.put(built.reply.id, built.reply)
      await tables.exchanges.put(built.exchange.id, built.exchange)
      await tables.sessions.put(sessionId, nextState)
      return true
    })
  }

  function lineageLinkKey(sessionId, kind, legacyId) {
    return `lineage_${sessionId}_link_${kind}_${legacyId}`
  }

  function lineageMessageEvents(events) {
    const users = new Map()
    const assistants = new Map()
    for (const event of events) {
      if (event.type === 'user/message' && typeof event.data?.id === 'string') {
        users.set(event.data.id, event)
      } else if (event.type === 'assistant/message' && typeof event.data?.message?.id === 'string') {
        assistants.set(event.data.message.id, event)
      }
    }
    return { users, assistants }
  }

  /**
   * Mirror legacy branch records that already belong to the new lineage store.
   * This never creates a lineage session or an exchange by itself: old sessions
   * remain untouched until an explicit repair, and new sessions have one
   * exchange already captured by the raw-event listener. Only missing prompt or
   * reply versions of those existing exchanges are materialized as references.
   */
  async function syncLineageBranchState({ sessionId, events, table, allowAnchors = false }) {
    if (!Array.isArray(events) || events.length === 0) return false
    const tables = await getLineageTables()
    const state = tables.sessions.get(sessionId)
    if (state === undefined) return false
    const eventIndex = indexEvents(events)
    const messageEvents = lineageMessageEvents(events)
    const eventBySeq = new Map(events.map(event => [event.seq, event]))
    const assistantEventsByMessageId = new Map()
    for (const event of events) {
      if (event.type !== 'assistant/message' || typeof event.data?.message?.id !== 'string') continue
      const messageId = event.data.message.id
      const list = assistantEventsByMessageId.get(messageId)
      if (list === undefined) assistantEventsByMessageId.set(messageId, [event])
      else list.push(event)
    }
    const contentOfEvent = (event, role) => {
      if (event === undefined) return undefined
      let content
      if (event.type === 'user/message' && role === 'user') content = event.data?.content
      else if (event.type === 'assistant/message' && role === 'assistant') content = event.data?.message?.content
      else if (event.type === LINEAGE_CONTENT_RECORD_TYPE && event.data?.role === role) content = event.data?.content
      return Array.isArray(content) ? content : undefined
    }
    const anchorEventsByKey = new Map()
    for (const event of events) {
      if (event.type !== LINEAGE_CONTENT_RECORD_TYPE) continue
      const data = event.data
      if (data?.sessionId !== sessionId
        || typeof data.messageId !== 'string'
        || typeof data.role !== 'string') continue
      const key = `${data.role}:${data.messageId}`
      const list = anchorEventsByKey.get(key)
      if (list === undefined) anchorEventsByKey.set(key, [event])
      else list.push(event)
    }
    const anchorSession = allowAnchors ? ctx.get('sessions')?.get?.(sessionId) : undefined
    const canWriteAnchor = anchorSession !== undefined && typeof runtime.appendLineageContent === 'function'
    const appendAnchor = async (role, messageId, content, turn) => {
      if (!canWriteAnchor) return undefined
      const seq = await runtime.appendLineageContent(anchorSession, {
        version: LINEAGE_CONTENT_VERSION,
        sessionId,
        role,
        messageId,
        content,
      })
      const anchorEvent = {
        seq,
        type: LINEAGE_CONTENT_RECORD_TYPE,
        data: {
          version: LINEAGE_CONTENT_VERSION,
          sessionId,
          role,
          messageId,
          content,
        },
      }
      eventBySeq.set(seq, anchorEvent)
      const key = `${role}:${messageId}`
      const list = anchorEventsByKey.get(key)
      if (list === undefined) anchorEventsByKey.set(key, [anchorEvent])
      else list.push(anchorEvent)
      return {
        seq,
        messageId,
        ...(Number.isInteger(turn) ? { turn } : {}),
      }
    }
    const promptById = new Map()
    const replyById = new Map()
    const replyByMessageId = new Map()
    const linkByLegacy = new Map()
    const exchangeById = new Map()
    for (const [, prompt] of tables.prompts.entries()) {
      if (prompt.sessionId === sessionId) promptById.set(prompt.id, prompt)
    }
    for (const [, reply] of tables.replies.entries()) {
      if (reply.sessionId !== sessionId) continue
      replyById.set(reply.id, reply)
      if (typeof reply.source?.messageId === 'string') {
        replyByMessageId.set(reply.source.messageId, reply)
      }
    }
    for (const [, link] of tables.links.entries()) {
      if (link.sessionId === sessionId) linkByLegacy.set(`${link.kind}:${link.legacyId}`, link)
    }
    for (const [, exchange] of tables.exchanges.entries()) {
      if (exchange.sessionId === sessionId) exchangeById.set(exchange.id, exchange)
    }
    const nextPromptOrderByExchange = new Map()
    for (const prompt of promptById.values()) {
      nextPromptOrderByExchange.set(prompt.exchangeId, Math.max(
        nextPromptOrderByExchange.get(prompt.exchangeId) ?? 0,
        (prompt.order ?? -1) + 1,
      ))
    }
    const nextReplyOrderByPrompt = new Map()
    for (const reply of replyById.values()) {
      nextReplyOrderByPrompt.set(reply.promptId, Math.max(
        nextReplyOrderByPrompt.get(reply.promptId) ?? 0,
        (reply.order ?? -1) + 1,
      ))
    }
    const recordEntries = exchangeEntriesForSession(table, sessionId)
    const branch2ById = new Map()
    for (const { record } of recordEntries) {
      for (const branch1 of record.branch1s) {
        for (const branch2 of branch1.branch2s) branch2ById.set(branch2.id, branch2)
      }
    }
    const recordExchange = new Map()
    for (const { record } of recordEntries) {
      let exchangeId
      for (const branch1 of record.branch1s) {
        const link = linkByLegacy.get(`branch1:${branch1.id}`)
        if (link !== undefined) {
          exchangeId = link.exchangeId
          break
        }
      }
      if (exchangeId === undefined) {
        for (const branch1 of record.branch1s) {
          for (const branch2 of branch1.branch2s) {
            const reply = replyByMessageId.get(branch2MessageId(branch2))
            if (reply !== undefined) {
              exchangeId = reply.exchangeId
              break
            }
          }
          if (exchangeId !== undefined) break
        }
      }
      if (exchangeId === undefined) continue
      const exchange = exchangeById.get(exchangeId)
      if (exchange !== undefined) recordExchange.set(record.id, exchange)
    }
    if (recordExchange.size === 0) return false
    const recordParentsByExchange = new Map()
    for (const { record } of recordEntries) {
      const exchange = recordExchange.get(record.id)
      if (exchange === undefined) continue
      let parents = recordParentsByExchange.get(exchange.id)
      if (parents === undefined) {
        parents = new Set()
        recordParentsByExchange.set(exchange.id, parents)
      }
      parents.add(record.parentBranch2Id)
    }

    let changed = false
    const writeLink = async (kind, legacyId, exchangeId, promptId, replyId) => {
      const current = linkByLegacy.get(`${kind}:${legacyId}`)
      if (current !== undefined
        && current.exchangeId === exchangeId
        && current.promptId === promptId
        && current.replyId === replyId) return false
      const link = parseLineageLink({
        version: LINEAGE_VERSION,
        sessionId,
        kind,
        legacyId,
        exchangeId,
        promptId,
        ...(replyId === undefined ? {} : { replyId }),
      })
      await tables.links.put(lineageLinkKey(sessionId, kind, legacyId), link)
      linkByLegacy.set(`${kind}:${legacyId}`, link)
      return true
    }
    const branch1ToPrompt = new Map()
    const branch2ToReply = new Map()
    for (const { record } of recordEntries) {
      const exchange = recordExchange.get(record.id)
      if (exchange === undefined) continue
      const hidden = new Set(hiddenPairsOf(record).map(pair => `${pair.branch1Id}:${pair.branch2Id}`))
      const effectiveBranch1MessageId = branch1 => branch1.messageId
        ?? (branch1.id === record.activeBranch1Id ? record.userMessageId : undefined)
      const effectiveBranch2MessageId = (branch1, branch2) => (
        branch2.messageId
        ?? (branch1.id === record.activeBranch1Id && branch2.id === branch1.activeBranch2Id
          ? record.assistantMessageId
          : undefined)
        ?? branch2MessageId(branch2)
      )
      for (const [branch1Index, branch1] of record.branch1s.entries()) {
        const branch1MessageId = effectiveBranch1MessageId(branch1)
        let promptId = linkByLegacy.get(`branch1:${branch1.id}`)?.promptId
        if (promptId !== undefined && !promptById.has(promptId)) promptId = undefined
        if (promptId === undefined && promptById.has(branch1.id)) promptId = branch1.id
        if (promptId === undefined) {
          const promptNodeId = `lineage_${sessionId}_branch1_${branch1.id}`
          if (promptById.has(promptNodeId)) {
            promptId = promptNodeId
          } else {
            const userEvent = messageEvents.users.get(branch1MessageId)
            let source
            if (userEvent !== undefined) {
              const sourceTurn = eventIndex.turnOf.get(userEvent.seq)
              source = {
                seq: userEvent.seq,
                messageId: branch1MessageId,
                ...(Number.isInteger(sourceTurn) ? { turn: sourceTurn } : {}),
              }
            } else {
              const messageId = branch1MessageId ?? `lineage_${sessionId}_prompt_${branch1.id}`
              const content = []
              if (Array.isArray(branch1.attachments)) content.push(...structuredClone(branch1.attachments))
              if (typeof branch1.text === 'string' && branch1.text !== '') {
                content.push({ type: 'text', text: branch1.text })
              }
              source = await appendAnchor('user', messageId, content, record.turn)
            }
            if (source !== undefined) {
              const order = nextPromptOrderByExchange.get(exchange.id) ?? 0
              const prompt = parseLineagePrompt({
                version: LINEAGE_VERSION,
                id: promptNodeId,
                sessionId,
                kind: 'prompt',
                exchangeId: exchange.id,
                order,
                createdAt: branch1.createdAt,
                source,
                ...(branch1.name === undefined ? {} : { name: branch1.name }),
                ...(branch1.note === undefined ? {} : { note: branch1.note }),
              })
              await tables.prompts.put(prompt.id, prompt)
              promptById.set(prompt.id, prompt)
              nextPromptOrderByExchange.set(exchange.id, order + 1)
              promptId = prompt.id
              changed = true
            }
          }
        }
        if (promptId !== undefined) {
          const currentPrompt = promptById.get(promptId)
          if (currentPrompt !== undefined) {
            const userEvent = messageEvents.users.get(branch1MessageId)
            const candidate = { ...currentPrompt }
            if (userEvent !== undefined) {
              const sourceTurn = eventIndex.turnOf.get(userEvent.seq)
              candidate.source = {
                seq: userEvent.seq,
                messageId: branch1MessageId,
                ...(Number.isInteger(sourceTurn) ? { turn: sourceTurn } : {}),
              }
            }
            if (branch1.name === undefined) delete candidate.name
            else candidate.name = branch1.name
            if (branch1.note === undefined) delete candidate.note
            else candidate.note = branch1.note
            const updatedPrompt = parseLineagePrompt(candidate)
            if (!isDeepStrictEqual(updatedPrompt, currentPrompt)) {
              await tables.prompts.put(updatedPrompt.id, updatedPrompt)
              promptById.set(updatedPrompt.id, updatedPrompt)
              changed = true
            }
          }
          branch1ToPrompt.set(branch1.id, promptId)
          if (await writeLink('branch1', branch1.id, exchange.id, promptId)) changed = true
        }
        for (const [branch2Index, branch2] of branch1.branch2s.entries()) {
          const replyMessageId = effectiveBranch2MessageId(branch1, branch2)
          let reply
          const linked = linkByLegacy.get(`branch2:${branch2.id}`)
          if (linked?.replyId !== undefined) reply = replyById.get(linked.replyId)
          if (reply === undefined && replyById.has(branch2.id)) reply = replyById.get(branch2.id)
          const replyNodeId = `lineage_${sessionId}_branch2_${branch2.id}`
          if (reply === undefined && promptId !== undefined && replyById.has(replyNodeId)) {
            reply = replyById.get(replyNodeId)
          }
          const assistantEvent = messageEvents.assistants.get(replyMessageId)
          const branchContent = Array.isArray(branch2.content) ? branch2.content : undefined
          const branchTextContent = branchContent === undefined
            && typeof branch2.text === 'string' && branch2.text !== ''
            ? [{ type: 'text', text: branch2.text }]
            : undefined
          const assistantEvents = assistantEventsByMessageId.get(replyMessageId) ?? []
          const firstAssistantEventForContent = content => assistantEvents.find(event => (
            isDeepStrictEqual(contentOfEvent(event, 'assistant'), content)
          ))
          const sourceForEvent = (event) => {
            if (event === undefined) return undefined
            const sourceTurn = eventIndex.turnOf.get(event.seq)
            const turn = Number.isInteger(sourceTurn)
              ? sourceTurn
              : (event.type === LINEAGE_CONTENT_RECORD_TYPE ? record.turn : undefined)
            return {
              seq: event.seq,
              messageId: replyMessageId,
              ...(Number.isInteger(turn) ? { turn } : {}),
            }
          }
          let source
          if (branchContent !== undefined) {
            if (reply !== undefined
              && isDeepStrictEqual(contentOfEvent(eventBySeq.get(reply.source.seq), 'assistant'), branchContent)) {
              source = reply.source
            } else {
              const matchingRaw = firstAssistantEventForContent(branchContent)
              const anchors = anchorEventsByKey.get(`assistant:${replyMessageId}`) ?? []
              const matchingAnchor = anchors.find(event => (
                isDeepStrictEqual(contentOfEvent(event, 'assistant'), branchContent)
              ))
              if (matchingRaw !== undefined) {
                source = sourceForEvent(matchingRaw)
              } else if (matchingAnchor !== undefined) {
                source = sourceForEvent(matchingAnchor)
              } else if (allowAnchors) {
                source = await appendAnchor('assistant', replyMessageId, branchContent, record.turn)
              } else if (assistantEvent !== undefined) {
                source = sourceForEvent(assistantEvent)
              }
            }
          } else if (reply !== undefined) {
            source = reply.source
          } else if (assistantEvents.length > 0) {
            source = sourceForEvent(assistantEvents[0])
          } else if (allowAnchors) {
            source = await appendAnchor(
              'assistant',
              replyMessageId,
              branchTextContent ?? [],
              record.turn,
            )
          }
          if (reply === undefined && promptId !== undefined && source !== undefined) {
            const order = nextReplyOrderByPrompt.get(promptId) ?? 0
            const parsed = parseLineageReply({
              version: LINEAGE_VERSION,
              id: replyNodeId,
              sessionId,
              kind: 'reply',
              exchangeId: exchange.id,
              promptId,
              order,
              replyKind: branch2.kind,
              createdAt: branch2.createdAt,
              source,
              ...(branch2.name === undefined ? {} : { name: branch2.name }),
              ...(branch2.note === undefined ? {} : { note: branch2.note }),
              ...(branch2.gitRefs === undefined ? {} : { gitRefs: branch2.gitRefs }),
              ...(branch2.usage === undefined ? {} : { usage: branch2.usage }),
              ...(branch2.imageTexts === undefined ? {} : { imageTexts: branch2.imageTexts }),
              ...(branch2.kind === 'unfinished' ? { unfinished: true } : {}),
              ...(hidden.has(`${branch1.id}:${branch2.id}`) ? { hidden: true } : {}),
            })
            await tables.replies.put(parsed.id, parsed)
            replyById.set(parsed.id, parsed)
            replyByMessageId.set(replyMessageId, parsed)
            nextReplyOrderByPrompt.set(promptId, order + 1)
            reply = parsed
            changed = true
          }
          if (reply !== undefined) {
            const candidate = {
              ...reply,
              order: branch2Index,
              replyKind: branch2.kind,
            }
            if (source !== undefined) candidate.source = source
            if (branch2.name === undefined) delete candidate.name
            else candidate.name = branch2.name
            if (branch2.note === undefined) delete candidate.note
            else candidate.note = branch2.note
            if (branch2.gitRefs === undefined) delete candidate.gitRefs
            else candidate.gitRefs = branch2.gitRefs
            if (branch2.usage === undefined) delete candidate.usage
            else candidate.usage = branch2.usage
            if (branch2.imageTexts === undefined) delete candidate.imageTexts
            else candidate.imageTexts = branch2.imageTexts
            if (branch2.kind === 'unfinished') candidate.unfinished = true
            else delete candidate.unfinished
            if (hidden.has(`${branch1.id}:${branch2.id}`)) candidate.hidden = true
            else delete candidate.hidden
            const updatedReply = parseLineageReply(candidate)
            if (!isDeepStrictEqual(updatedReply, reply)) {
              await tables.replies.put(updatedReply.id, updatedReply)
              replyById.set(updatedReply.id, updatedReply)
              replyByMessageId.set(replyMessageId, updatedReply)
              reply = updatedReply
              changed = true
            }
            branch2ToReply.set(branch2.id, reply.id)
            if (await writeLink('branch2', branch2.id, exchange.id, reply.promptId, reply.id)) {
              changed = true
            }
          }
        }
      }
    }
    for (const { record } of recordEntries) {
      const exchange = recordExchange.get(record.id)
      if (exchange === undefined) continue
      const activeReplyByPrompt = { ...exchange.activeReplyByPrompt }
      let activePromptId = exchange.activePromptId
      let touched = false
      const nextActivePrompt = branch1ToPrompt.get(record.activeBranch1Id)
      if (nextActivePrompt !== undefined && nextActivePrompt !== activePromptId) {
        activePromptId = nextActivePrompt
        touched = true
      }
      for (const branch1 of record.branch1s) {
        const promptId = branch1ToPrompt.get(branch1.id)
        if (promptId === undefined) continue
        const replyId = branch2ToReply.get(branch1.activeBranch2Id)
        if (replyId === undefined) continue
        if (activeReplyByPrompt[promptId] !== replyId) {
          activeReplyByPrompt[promptId] = replyId
          touched = true
        }
      }
      let parentReplyId = exchange.parentReplyId
      if (record.parentBranch2Id === null) {
        const parents = recordParentsByExchange.get(exchange.id)
        const hasOtherParent = parents !== undefined
          && [...parents].some(parent => parent !== null && parent !== undefined)
        if (!hasOtherParent && parentReplyId !== null) {
          parentReplyId = null
          touched = true
        }
      } else {
        const linkedParent = linkByLegacy.get(`branch2:${record.parentBranch2Id}`)
        let nextParent = linkedParent?.replyId
        if (nextParent === undefined) {
          const parentBranch2 = branch2ById.get(record.parentBranch2Id)
          if (parentBranch2 !== undefined) {
            nextParent = replyByMessageId.get(parentBranch2.messageId)?.id
          }
        }
        if (nextParent !== undefined && nextParent !== parentReplyId) {
          parentReplyId = nextParent
          touched = true
        }
      }
      if (!touched) continue
      const updated = parseLineageExchange({
        ...exchange,
        activePromptId,
        activeReplyByPrompt,
        parentReplyId,
        updatedAt: Date.now(),
      })
      await tables.exchanges.put(updated.id, updated)
      exchangeById.set(updated.id, updated)
      changed = true
    }
    const nodes = surfaceNodesFor(ctx, sessionId, events)
    const messages = surfaceMessages(nodes, eventIndex)
    const head = [...messages].reverse().find(message => (
      message.role === 'assistant' && replyByMessageId.has(message.messageId)
    ))
    if (head !== undefined) {
      const headReply = replyByMessageId.get(head.messageId)
      if (headReply.id !== state.headReplyId) {
        const updated = parseLineageSession({
          ...state,
          headReplyId: headReply.id,
          updatedAt: Date.now(),
        })
        await tables.sessions.put(sessionId, updated)
        changed = true
      }
    }
    return changed
  }

  /**
   * A native branch replay appends a new DSH turn, but the branch tree keeps
   * the exchange at the turn where that conversation node was created.
   * Capture-created exchanges carry the turn in their id; imported exchanges
   * carry the original user event seq, which maps back to its turn.
   */
  function lineageExchangeDisplayTurn(exchange, eventIndex) {
    const id = typeof exchange?.id === 'string' ? exchange.id : ''
    const capture = /_turn_(\d+)_exchange$/.exec(id)
    if (capture !== null) {
      const turn = Number(capture[1])
      if (Number.isSafeInteger(turn) && turn > 0) return turn
    }
    const imported = /_repair_(\d+)$/.exec(id)
    if (imported !== null) {
      const turn = eventIndex.turnOf.get(Number(imported[1]))
      if (Number.isSafeInteger(turn) && turn > 0) return turn
    }
    return undefined
  }

  /**
   * Legacy capture could turn a mid-turn steer user message into its own root
   * exchange paired with the assistant message that preceded it. Its only
   * prompt appears after its only reply in the same turn and it has no
   * descendants, so it is not a conversation branch. Keep it out of the tree,
   * sharing, and export projections.
   */
  function lineageInvalidSteerRoot({
    exchange, prompts, repliesByPrompt, eventIndex, active, parentReplyIds,
  }) {
    if (exchange.parentReplyId !== null && exchange.parentReplyId !== undefined) return false
    if (active === true) return false
    if (!Array.isArray(prompts) || prompts.length !== 1) return false
    const prompt = prompts[0]
    const replies = repliesByPrompt.get(prompt.id) ?? []
    if (replies.length !== 1) return false
    const reply = replies[0]
    if (parentReplyIds?.has(reply.id) === true) return false
    const promptSeq = prompt.source?.seq
    const replySeq = reply.source?.seq
    if (!Number.isSafeInteger(promptSeq) || !Number.isSafeInteger(replySeq)
      || promptSeq <= replySeq) return false
    const promptTurn = eventIndex.turnOf.get(promptSeq)
    const replyTurn = eventIndex.turnOf.get(replySeq)
    return promptTurn !== undefined && promptTurn === replyTurn
  }

  /**
   * Build in-memory legacy-shaped records from the lineage store so the
   * existing tree UI and its legacy branch actions can keep their ids. Content
   * is resolved from the raw event log; nothing is copied into a branch row.
   */
  function lineageTreeRecords({ sessionId, events, tables, state }) {
    const eventBySeq = new Map(events.map(event => [event.seq, event]))
    const eventIndex = indexEvents(events)
    const exchanges = []
    const prompts = []
    const replies = []
    for (const [, exchange] of tables.exchanges.entries()) {
      if (exchange.sessionId === sessionId) exchanges.push(exchange)
    }
    for (const [, prompt] of tables.prompts.entries()) {
      if (prompt.sessionId === sessionId) prompts.push(prompt)
    }
    for (const [, reply] of tables.replies.entries()) {
      if (reply.sessionId === sessionId) replies.push(reply)
    }
    if (exchanges.length === 0) return undefined
    const exchangeById = new Map(exchanges.map(exchange => [exchange.id, exchange]))
    const childParentReplyIds = new Set(
      exchanges
        .map(exchange => exchange.parentReplyId)
        .filter(parentReplyId => typeof parentReplyId === 'string'),
    )
    const promptById = new Map(prompts.map(prompt => [prompt.id, prompt]))
    const replyById = new Map(replies.map(reply => [reply.id, reply]))
    const promptsByExchange = new Map()
    const repliesByPrompt = new Map()
    for (const prompt of prompts) {
      const list = promptsByExchange.get(prompt.exchangeId)
      if (list === undefined) promptsByExchange.set(prompt.exchangeId, [prompt])
      else list.push(prompt)
    }
    for (const reply of replies) {
      const list = repliesByPrompt.get(reply.promptId)
      if (list === undefined) repliesByPrompt.set(reply.promptId, [reply])
      else list.push(reply)
    }
    const promptLegacyId = new Map()
    const replyLegacyId = new Map()
    for (const [, link] of tables.links.entries()) {
      if (link.sessionId !== sessionId) continue
      if (link.kind === 'branch1' && promptById.has(link.promptId)) {
        promptLegacyId.set(link.promptId, link.legacyId)
      } else if (link.kind === 'branch2' && link.replyId !== undefined && replyById.has(link.replyId)) {
        replyLegacyId.set(link.replyId, link.legacyId)
      }
    }
    const legacyPromptId = id => promptLegacyId.get(id) ?? id
    const legacyReplyId = id => replyLegacyId.get(id) ?? id
    const activeReplyIds = new Set()
    const activePromptIds = new Set()
    const activeExchangeIds = new Set()
    const activeReplyByPromptId = new Map()
    let cursorReply = replyById.get(state.headReplyId)
    const visited = new Set()
    while (cursorReply !== undefined) {
      if (visited.has(cursorReply.id)) break
      visited.add(cursorReply.id)
      activeReplyIds.add(cursorReply.id)
      activeReplyByPromptId.set(cursorReply.promptId, cursorReply.id)
      const prompt = promptById.get(cursorReply.promptId)
      if (prompt === undefined) break
      activePromptIds.add(prompt.id)
      const exchange = exchangeById.get(prompt.exchangeId)
      if (exchange === undefined) break
      activeExchangeIds.add(exchange.id)
      cursorReply = exchange.parentReplyId === null || exchange.parentReplyId === undefined
        ? undefined
        : replyById.get(exchange.parentReplyId)
    }
    const contentOf = (source, role) => {
      const event = eventBySeq.get(source?.seq)
      if (event === undefined) return []
      let content
      if (event.type === 'user/message' && role === 'user') content = event.data?.content
      else if (event.type === 'assistant/message' && role === 'assistant') content = event.data?.message?.content
      else if (event.type === LINEAGE_CONTENT_RECORD_TYPE && event.data?.role === role) content = event.data?.content
      return Array.isArray(content) ? content : []
    }
    const orderBy = (left, right) => (
      (left.order ?? Number.MAX_SAFE_INTEGER) - (right.order ?? Number.MAX_SAFE_INTEGER)
      || (left.createdAt ?? 0) - (right.createdAt ?? 0)
      || String(left.id).localeCompare(String(right.id))
    )
    const activeUserMessageIds = new Set()
    const records = []
    for (const exchange of exchanges) {
      const exchangePrompts = [...(promptsByExchange.get(exchange.id) ?? [])].sort(orderBy)
      const activeExchange = activeExchangeIds.has(exchange.id)
      if (lineageInvalidSteerRoot({
        exchange,
        prompts: exchangePrompts,
        repliesByPrompt,
        eventIndex,
        active: activeExchange,
        parentReplyIds: childParentReplyIds,
      })) continue
      const activePrompt = activeExchange
        ? exchangePrompts.find(prompt => activePromptIds.has(prompt.id))
        : undefined
      const selectedPrompt = activePrompt ?? promptById.get(exchange.activePromptId)
      const selectedPromptId = selectedPrompt?.id
      const branch1s = []
      const hiddenPairs = []
      for (const prompt of exchangePrompts) {
        const promptContent = contentOf(prompt.source, 'user')
        const branch2s = []
        for (const reply of [...(repliesByPrompt.get(prompt.id) ?? [])].sort(orderBy)) {
          const replyContent = contentOf(reply.source, 'assistant')
          const branch2Id = legacyReplyId(reply.id)
          branch2s.push({
            id: branch2Id,
            messageId: reply.source?.messageId ?? reply.id,
            kind: reply.replyKind,
            text: extractText(replyContent),
            content: replyContent,
            createdAt: reply.createdAt,
            ...(reply.name === undefined ? {} : { name: reply.name }),
            ...(reply.note === undefined ? {} : { note: reply.note }),
            ...(reply.gitRefs === undefined ? {} : { gitRefs: structuredClone(reply.gitRefs) }),
            ...(reply.usage === undefined ? {} : { usage: structuredClone(reply.usage) }),
          })
          if (reply.hidden === true) {
            hiddenPairs.push({ branch1Id: legacyPromptId(prompt.id), branch2Id })
          }
        }
        const activeBranch2Id = activeExchange && activePromptIds.has(prompt.id)
          ? (activeReplyByPromptId.get(prompt.id) ?? exchange.activeReplyByPrompt[prompt.id])
          : exchange.activeReplyByPrompt[prompt.id]
        branch1s.push({
          id: legacyPromptId(prompt.id),
          text: extractText(promptContent),
          attachments: promptContent.filter(block => (
            block?.type === 'image' || block?.type === 'file'
          ) && block.attachment !== undefined),
          createdAt: prompt.createdAt,
          ...(prompt.name === undefined ? {} : { name: prompt.name }),
          ...(prompt.note === undefined ? {} : { note: prompt.note }),
          activeBranch2Id: activeBranch2Id === undefined ? undefined : legacyReplyId(activeBranch2Id),
          branch2s,
        })
      }
      let selectedReply
      if (selectedPromptId !== undefined) {
        const replyId = activeExchange && activePromptIds.has(selectedPromptId)
          ? (activeReplyByPromptId.get(selectedPromptId) ?? exchange.activeReplyByPrompt[selectedPromptId])
          : exchange.activeReplyByPrompt[selectedPromptId]
        selectedReply = replyId === undefined ? undefined : replyById.get(replyId)
      }
      const turn = lineageExchangeDisplayTurn(exchange, eventIndex)
        ?? selectedReply?.source?.turn
        ?? selectedPrompt?.source?.turn
        ?? exchange.sequence
      const userMessageId = selectedPrompt?.source?.messageId ?? selectedPromptId ?? exchange.id
      if (activeExchange) activeUserMessageIds.add(userMessageId)
      records.push({
        id: exchange.id,
        turn,
        userMessageId,
        parentBranch2Id: exchange.parentReplyId === null || exchange.parentReplyId === undefined
          ? null
          : legacyReplyId(exchange.parentReplyId),
        activeBranch1Id: selectedPromptId === undefined ? undefined : legacyPromptId(selectedPromptId),
        hiddenPairs,
        branch1s,
      })
    }
    records.sort((left, right) => (
      (left.turn ?? Number.MAX_SAFE_INTEGER) - (right.turn ?? Number.MAX_SAFE_INTEGER)
      || String(left.id).localeCompare(String(right.id))
    ))
    return { records, activeUserMessageIds }
  }

  /**
   * Build the legacy-shaped exchange view used by the branch actions, but from
   * the new relation store. Message content is resolved from the Session log
   * while reading; the returned records are never persisted in the old table.
   */
  function lineageLegacyExchangeRecords({ sessionId, events, tables }) {
    const state = tables.sessions.get(sessionId)
    if (state === undefined) return []
    const eventBySeq = new Map(events.map(event => [event.seq, event]))
    const messageEvents = lineageMessageEvents(events)
    const eventIndex = indexEvents(events)
    const exchanges = []
    const prompts = []
    const replies = []
    for (const [, exchange] of tables.exchanges.entries()) {
      if (exchange.sessionId === sessionId) exchanges.push(exchange)
    }
    for (const [, prompt] of tables.prompts.entries()) {
      if (prompt.sessionId === sessionId) prompts.push(prompt)
    }
    for (const [, reply] of tables.replies.entries()) {
      if (reply.sessionId === sessionId) replies.push(reply)
    }
    const promptById = new Map(prompts.map(prompt => [prompt.id, prompt]))
    const replyById = new Map(replies.map(reply => [reply.id, reply]))
    const childParentReplyIds = new Set(
      exchanges
        .map(exchange => exchange.parentReplyId)
        .filter(parentReplyId => typeof parentReplyId === 'string'),
    )
    const promptsByExchange = new Map()
    const repliesByPrompt = new Map()
    for (const prompt of prompts) {
      const list = promptsByExchange.get(prompt.exchangeId)
      if (list === undefined) promptsByExchange.set(prompt.exchangeId, [prompt])
      else list.push(prompt)
    }
    for (const reply of replies) {
      const list = repliesByPrompt.get(reply.promptId)
      if (list === undefined) repliesByPrompt.set(reply.promptId, [reply])
      else list.push(reply)
    }
    const promptLegacyId = new Map()
    const replyLegacyId = new Map()
    for (const [, link] of tables.links.entries()) {
      if (link.sessionId !== sessionId) continue
      if (link.kind === 'branch1' && promptById.has(link.promptId)) {
        promptLegacyId.set(link.promptId, link.legacyId)
      } else if (link.kind === 'branch2' && link.replyId !== undefined && replyById.has(link.replyId)) {
        replyLegacyId.set(link.replyId, link.legacyId)
      }
    }
    const legacyPromptId = id => promptLegacyId.get(id) ?? id
    const legacyReplyId = id => replyLegacyId.get(id) ?? id
    const contentOf = (source, role) => {
      const event = eventBySeq.get(source?.seq)
      if (event === undefined) return []
      let content
      if (event.type === 'user/message' && role === 'user') content = event.data?.content
      else if (event.type === 'assistant/message' && role === 'assistant') content = event.data?.message?.content
      else if (event.type === LINEAGE_CONTENT_RECORD_TYPE && event.data?.role === role) content = event.data?.content
      return Array.isArray(content) ? content : []
    }
    const orderBy = (left, right) => (
      (left.order ?? Number.MAX_SAFE_INTEGER) - (right.order ?? Number.MAX_SAFE_INTEGER)
      || (left.createdAt ?? 0) - (right.createdAt ?? 0)
      || String(left.id).localeCompare(String(right.id))
    )
    const pathPromptIds = new Set()
    const pathReplyByPrompt = new Map()
    const visited = new Set()
    let cursor = replyById.get(state.headReplyId)
    while (cursor !== undefined && !visited.has(cursor.id)) {
      visited.add(cursor.id)
      pathPromptIds.add(cursor.promptId)
      pathReplyByPrompt.set(cursor.promptId, cursor.id)
      const prompt = promptById.get(cursor.promptId)
      const exchange = prompt === undefined ? undefined : exchanges.find(entry => entry.id === prompt.exchangeId)
      cursor = exchange?.parentReplyId === null || exchange?.parentReplyId === undefined
        ? undefined
        : replyById.get(exchange.parentReplyId)
    }
    const records = []
    for (const exchange of exchanges) {
      const exchangePrompts = [...(promptsByExchange.get(exchange.id) ?? [])].sort(orderBy)
      if (exchangePrompts.length === 0) continue
      if (lineageInvalidSteerRoot({
        exchange,
        prompts: exchangePrompts,
        repliesByPrompt,
        eventIndex,
        active: exchangePrompts.some(prompt => pathPromptIds.has(prompt.id)),
        parentReplyIds: childParentReplyIds,
      })) continue
      const selectedPrompt = promptById.get(exchange.activePromptId)
        ?? exchangePrompts.find(prompt => pathPromptIds.has(prompt.id))
        ?? exchangePrompts[0]
      if (selectedPrompt === undefined) continue
      const selectedReply = (() => {
        const activeId = exchange.activeReplyByPrompt[selectedPrompt.id]
          ?? pathReplyByPrompt.get(selectedPrompt.id)
        const candidate = activeId === undefined ? undefined : replyById.get(activeId)
        if (candidate !== undefined) return candidate
        return [...(repliesByPrompt.get(selectedPrompt.id) ?? [])].sort(orderBy)[0]
      })()
      if (selectedReply === undefined) continue
      const hiddenPairs = []
      const branch1s = []
      for (const prompt of exchangePrompts) {
        const promptContent = contentOf(prompt.source, 'user')
        const promptReplies = [...(repliesByPrompt.get(prompt.id) ?? [])].sort(orderBy)
        if (promptReplies.length === 0) continue
        const branch2s = []
        for (const reply of promptReplies) {
          const replyContent = contentOf(reply.source, 'assistant')
          const branch2Id = legacyReplyId(reply.id)
          branch2s.push({
            id: branch2Id,
            kind: reply.replyKind,
            messageId: reply.source.messageId,
            text: extractText(replyContent),
            content: replyContent,
            createdAt: reply.createdAt,
            ...(reply.name === undefined ? {} : { name: reply.name }),
            ...(reply.note === undefined ? {} : { note: reply.note }),
            ...(reply.gitRefs === undefined ? {} : { gitRefs: structuredClone(reply.gitRefs) }),
            ...(reply.usage === undefined ? {} : { usage: structuredClone(reply.usage) }),
            ...(reply.imageTexts === undefined ? {} : { imageTexts: structuredClone(reply.imageTexts) }),
          })
          if (reply.hidden === true) {
            hiddenPairs.push({ branch1Id: legacyPromptId(prompt.id), branch2Id })
          }
        }
        const selectedBranch2 = exchange.activeReplyByPrompt[prompt.id]
          ?? (prompt.id === selectedPrompt.id ? selectedReply.id : undefined)
          ?? promptReplies[0]?.id
        branch1s.push({
          id: legacyPromptId(prompt.id),
          messageId: prompt.source.messageId,
          text: extractText(promptContent),
          ...(promptContent.some(block => (
            (block?.type === 'image' || block?.type === 'file') && block.attachment !== undefined
          )) ? {
              attachments: promptContent.filter(block => (
                block?.type === 'image' || block?.type === 'file'
              ) && block.attachment !== undefined),
            } : {}),
          createdAt: prompt.createdAt,
          ...(prompt.name === undefined ? {} : { name: prompt.name }),
          ...(prompt.note === undefined ? {} : { note: prompt.note }),
          activeBranch2Id: legacyReplyId(selectedBranch2),
          branch2s,
        })
      }
      if (branch1s.length === 0) continue
      const rawUser = messageEvents.users.get(selectedPrompt.source.messageId)
      const rawAssistant = messageEvents.assistants.get(selectedReply.source.messageId)
      const userSeq = rawUser?.seq ?? selectedPrompt.source.seq
      const assistantSeq = rawAssistant?.seq ?? selectedReply.source.seq
      const turn = eventIndex.turnOf.get(rawUser?.seq)
        ?? selectedPrompt.source.turn
        ?? selectedReply.source.turn
        ?? (exchange.sequence + 1)
      if (!Number.isSafeInteger(turn) || turn <= 0) continue
      try {
        records.push({
          exchangeId: exchange.id,
          record: parseExchangeRecord({
            version: EXCHANGE_VERSION,
            id: exchangeKey(sessionId, userSeq),
            sessionId,
            turn,
            createdAt: exchange.createdAt,
            updatedAt: exchange.updatedAt,
            userSeq,
            userMessageId: selectedPrompt.source.messageId,
            assistantSeq,
            assistantMessageId: selectedReply.source.messageId,
            activeBranch1Id: legacyPromptId(selectedPrompt.id),
            parentBranch2Id: exchange.parentReplyId === null || exchange.parentReplyId === undefined
              ? null
              : legacyReplyId(exchange.parentReplyId),
            hiddenPairs,
            branch1s,
          }),
        })
      } catch (error) {
        logWarn(ctx, `[${PLUGIN_ID}] could not materialize a branch record for "${sessionId}": ${errorText(error)}`)
      }
    }
    return records
  }

  /**
   * Resolve the content of every legacy branch version that is already linked
   * to a lineage node. The index is intentionally keyed by the old branch ids so
   * the legacy action layer can hydrate rows whose content was compacted out.
   */
  function buildLegacyContentIndex({ sessionId, events, tables }) {
    const eventBySeq = new Map(events.map(event => [event.seq, event]))
    const contentFor = (seq, role) => {
      const event = eventBySeq.get(seq)
      if (event === undefined) return undefined
      let content
      if (event.type === 'user/message' && role === 'user') content = event.data?.content
      else if (event.type === 'assistant/message' && role === 'assistant') content = event.data?.message?.content
      else if (event.type === LINEAGE_CONTENT_RECORD_TYPE && event.data?.role === role) content = event.data?.content
      return Array.isArray(content) ? content : undefined
    }
    const prompts = new Map()
    const replies = new Map()
    for (const [, prompt] of tables.prompts.entries()) {
      if (prompt.sessionId === sessionId) prompts.set(prompt.id, prompt)
    }
    for (const [, reply] of tables.replies.entries()) {
      if (reply.sessionId === sessionId) replies.set(reply.id, reply)
    }
    const branch1 = new Map()
    const branch2 = new Map()
    for (const [, link] of tables.links.entries()) {
      if (link.sessionId !== sessionId) continue
      if (link.kind === 'branch1') {
        const prompt = prompts.get(link.promptId)
        if (prompt === undefined) continue
        const content = contentFor(prompt.source.seq, 'user')
        if (content === undefined) continue
        branch1.set(link.legacyId, {
          text: extractText(content),
          attachments: content.filter(block => (
            block?.type === 'image' || block?.type === 'file'
          ) && block.attachment !== undefined),
        })
      } else if (link.kind === 'branch2' && link.replyId !== undefined) {
        const reply = replies.get(link.replyId)
        if (reply === undefined) continue
        const content = contentFor(reply.source.seq, 'assistant')
        if (content === undefined) continue
        branch2.set(link.legacyId, {
          text: extractText(content),
          content,
        })
      }
    }
    return { branch1, branch2 }
  }

  function hydrateLegacyExchangeRecord(record, index) {
    if (record === null || record === undefined || index === undefined) return record
    let changed = false
    const next = structuredClone(record)
    for (const branch1 of next.branch1s) {
      const prompt = index.branch1.get(branch1.id)
      if (prompt !== undefined) {
        if (branch1.text === '' && prompt.text !== '') {
          branch1.text = prompt.text
          changed = true
        }
        if ((!Array.isArray(branch1.attachments) || branch1.attachments.length === 0)
          && prompt.attachments.length > 0) {
          branch1.attachments = structuredClone(prompt.attachments)
          changed = true
        }
      }
      for (const branch2 of branch1.branch2s) {
        const reply = index.branch2.get(branch2.id)
        if (reply === undefined) continue
        if (branch2.text === '' && reply.text !== '') {
          branch2.text = reply.text
          changed = true
        }
        if (!Array.isArray(branch2.content)) {
          branch2.content = structuredClone(reply.content)
          changed = true
        }
      }
    }
    return changed ? next : record
  }

  /**
   * Remove duplicated message bodies only when the linked lineage content has
   * the same value. A pending in-place update therefore stays in the legacy row
   * until its new content has been captured into the DSH log.
   */
  function compactLegacyExchangeRecord(record, index) {
    if (record === null || record === undefined || index === undefined) return undefined
    let changed = false
    const next = structuredClone(record)
    for (const branch1 of next.branch1s) {
      const prompt = index.branch1.get(branch1.id)
      if (prompt !== undefined) {
        const hasText = typeof branch1.text === 'string' && branch1.text !== ''
        const hasAttachments = Array.isArray(branch1.attachments) && branch1.attachments.length > 0
        const contentMatches = (!hasText || branch1.text === prompt.text)
          && (!hasAttachments || isDeepStrictEqual(branch1.attachments, prompt.attachments))
        if (contentMatches) {
          if (hasText) {
            branch1.text = ''
            changed = true
          }
          if (branch1.attachments !== undefined) {
            delete branch1.attachments
            changed = true
          }
        }
      }
      for (const branch2 of branch1.branch2s) {
        const reply = index.branch2.get(branch2.id)
        if (reply === undefined) continue
        const hasContent = branch2.content !== undefined
        const hasText = typeof branch2.text === 'string' && branch2.text !== ''
        const contentMatches = (!hasContent || isDeepStrictEqual(branch2.content, reply.content))
          && (!hasText || branch2.text === reply.text)
        if (!contentMatches) continue
        if (hasContent) {
          delete branch2.content
          changed = true
        }
        if (hasText) {
          branch2.text = ''
          changed = true
        }
      }
    }
    if (!changed) return undefined
    return parseExchangeRecord(next)
  }

  async function compactLegacyExchangeContent({ sessionId, events, table, index }) {
    const baseTable = table ?? await getExchangeTable()
    const contentIndex = index ?? buildLegacyContentIndex({
      sessionId,
      events,
      tables: await getLineageTables(),
    })
    if (contentIndex.branch1.size === 0 && contentIndex.branch2.size === 0) return contentIndex
    const entries = exchangeEntriesForSession(baseTable, sessionId)
    for (const entry of entries) {
      const compacted = compactLegacyExchangeRecord(entry.record, contentIndex)
      if (compacted !== undefined) await baseTable.put(entry.key, compacted)
    }
    return contentIndex
  }

  function createHydratedExchangeTable(baseTable, sessionId, contentIndex) {
    return {
      async get(key) {
        const record = await baseTable.get(key)
        if (record === null || record === undefined || record.sessionId !== sessionId) {
          return record
        }
        return hydrateLegacyExchangeRecord(record, contentIndex)
      },
      entries() {
        const entries = []
        for (const [key, record] of baseTable.entries()) {
          entries.push([
            key,
            record !== null && typeof record === 'object' && record.sessionId === sessionId
              ? hydrateLegacyExchangeRecord(record, contentIndex)
              : record,
          ])
        }
        return entries
      },
      async put(key, record) {
        return baseTable.put(key, record)
      },
      async delete(key) {
        return baseTable.delete(key)
      },
    }
  }

  /**
   * The new-session branch table. Branch records are materialized into the
   * legacy in-memory shape for the existing branch operations, but every write
   * is persisted only as lineage relations and DSH log references. The old
   * exchange table is never touched by this backend.
   */
  function createLineageExchangeTable({ sessionId, events, tables }) {
    const byKey = new Map()
    for (const { exchangeId, record } of lineageLegacyExchangeRecords({ sessionId, events, tables })) {
      byKey.set(record.id, { key: record.id, exchangeId, record })
    }
    let persistQueue = Promise.resolve()
    const branchIdsOf = record => {
      const ids = new Set()
      for (const branch1 of record.branch1s) {
        ids.add(branch1.id)
        for (const branch2 of branch1.branch2s) ids.add(branch2.id)
      }
      return ids
    }
    const findEntry = (key, record) => {
      let entry = byKey.get(key)
      if (entry !== undefined) return entry
      entry = byKey.get(record.id)
      if (entry !== undefined) return entry
      const nextIds = branchIdsOf(record)
      let best
      let bestOverlap = 0
      for (const candidate of byKey.values()) {
        const candidateIds = branchIdsOf(candidate.record)
        let overlap = 0
        for (const id of nextIds) if (candidateIds.has(id)) overlap += 1
        if (overlap > bestOverlap) {
          best = candidate
          bestOverlap = overlap
        }
      }
      return best
    }
    const latestEvents = async () => {
      const live = ctx.get('sessions')?.get?.(sessionId)
      if (live === undefined) return { session: undefined, events }
      try {
        return { session: live, events: [...await live.readEvents()] }
      } catch {
        return { session: live, events }
      }
    }
    const persistNow = async () => {
      const latest = await latestEvents()
      const records = exchangeEntriesForSession(table, sessionId)
      if (records.length === 0) {
        await reconcileLineageAfterDelete({
          sessionId,
          events: latest.events,
          table,
        })
        return
      }
      await importLegacyTreeToLineage({
        sessionId,
        session: latest.session,
        events: latest.events,
        table,
        allowAnchors: true,
        reconcile: false,
      })
      const afterImport = latest.session === undefined
        ? latest
        : await latestEvents()
      await reconcileLineageAfterDelete({
        sessionId,
        events: afterImport.events,
        table,
      })
    }
    const persist = () => {
      const run = persistQueue.then(persistNow, persistNow)
      persistQueue = run.catch(() => {})
      return run
    }
    const table = {
      async get(key) {
        return byKey.get(key)?.record
      },
      entries() {
        return [...byKey.values()].map(entry => [entry.key, entry.record])
      },
      async put(key, raw) {
        const record = parseExchangeRecord(raw)
        const entry = findEntry(key, record)
        if (entry === undefined) {
          byKey.set(key, { key, exchangeId: undefined, record })
        } else {
          if (entry.key !== key) {
            byKey.delete(entry.key)
            entry.key = key
            byKey.set(key, entry)
          }
          entry.record = record
        }
        await persist()
      },
      async delete(key) {
        if (!byKey.has(key)) return
        byKey.delete(key)
        await persist()
      },
    }
    return table
  }

  async function getHydratedExchangeTable({
    sessionId,
    events,
    baseTable,
    contentIndex,
  }) {
    if (await getBranchStoreMode(sessionId) === 'v2') {
      return createLineageExchangeTable({
        sessionId,
        events,
        tables: await getLineageTables(),
      })
    }
    const table = baseTable ?? await getExchangeTable()
    const index = contentIndex ?? buildLegacyContentIndex({
      sessionId,
      events,
      tables: await getLineageTables(),
    })
    return createHydratedExchangeTable(table, sessionId, index)
  }

  async function getLegacyRepairTable({ sessionId, events }) {
    const table = await getExchangeTable()
    const index = buildLegacyContentIndex({
      sessionId,
      events,
      tables: await getLineageTables(),
    })
    return createHydratedExchangeTable(table, sessionId, index)
  }

  /**
   * Explicit repair-only import: map every branch version in the legacy tree
   * into the lineage store, referencing the original event log where possible
   * and writing an ignorable content anchor only as a fallback. Never called
   * from startup, polling, or ordinary turn capture.
   */
  async function importLegacyTreeToLineage({
    sessionId, session, events, table, allowAnchors = false, reconcile = true,
  }) {
    const recordEntries = exchangeEntriesForSession(table, sessionId)
    if (recordEntries.length === 0) return { mapped: false }
    const tables = await getLineageTables()
    const eventIndex = indexEvents(events)
    const messageEvents = lineageMessageEvents(events)
    const now = Date.now()
    let sessionState = tables.sessions.get(sessionId)
    if (sessionState === undefined) {
      sessionState = parseLineageSession({
        version: LINEAGE_VERSION,
        sessionId,
        headReplyId: null,
        cursorSeq: 0,
        nextSequence: 0,
        createdAt: now,
        updatedAt: now,
      })
    }
    let nextSequence = sessionState.nextSequence
    let maxEventSeq = events.reduce((max, event) => (
      Number.isSafeInteger(event.seq) ? Math.max(max, event.seq) : max
    ), -1)
    const anchorByKey = new Map()
    for (const event of events) {
      if (event.type !== LINEAGE_CONTENT_RECORD_TYPE) continue
      const data = event.data
      if (data?.sessionId !== sessionId || typeof data.messageId !== 'string' || typeof data.role !== 'string') continue
      anchorByKey.set(`${data.role}:${data.messageId}`, event.seq)
    }
    const promptById = new Map()
    const replyById = new Map()
    const replyByMessageId = new Map()
    const linkByLegacy = new Map()
    const exchangeById = new Map()
    for (const [, prompt] of tables.prompts.entries()) {
      if (prompt.sessionId === sessionId) promptById.set(prompt.id, prompt)
    }
    for (const [, reply] of tables.replies.entries()) {
      if (reply.sessionId !== sessionId) continue
      replyById.set(reply.id, reply)
      if (typeof reply.source?.messageId === 'string') {
        replyByMessageId.set(reply.source.messageId, reply)
      }
    }
    for (const [, link] of tables.links.entries()) {
      if (link.sessionId === sessionId) linkByLegacy.set(`${link.kind}:${link.legacyId}`, link)
    }
    for (const [, exchange] of tables.exchanges.entries()) {
      if (exchange.sessionId === sessionId) exchangeById.set(exchange.id, exchange)
    }
    const nextPromptOrderByExchange = new Map()
    for (const prompt of promptById.values()) {
      nextPromptOrderByExchange.set(prompt.exchangeId, Math.max(
        nextPromptOrderByExchange.get(prompt.exchangeId) ?? 0,
        (prompt.order ?? -1) + 1,
      ))
    }
    const nextReplyOrderByPrompt = new Map()
    for (const reply of replyById.values()) {
      nextReplyOrderByPrompt.set(reply.promptId, Math.max(
        nextReplyOrderByPrompt.get(reply.promptId) ?? 0,
        (reply.order ?? -1) + 1,
      ))
    }
    let changed = false
    let appendedAnchors = false
    const appendAnchor = async (role, messageId, content, turn) => {
      const key = `${role}:${messageId}`
      let seq = anchorByKey.get(key)
      if (seq === undefined) {
        if (typeof runtime.appendLineageContent !== 'function') {
          throw new HttpError(503, 'projection-unavailable', 'The lineage content writer is unavailable.')
        }
        seq = await runtime.appendLineageContent(session, {
          version: LINEAGE_CONTENT_VERSION,
          sessionId,
          role,
          messageId,
          content,
        })
        anchorByKey.set(key, seq)
        maxEventSeq = Math.max(maxEventSeq, seq)
        appendedAnchors = true
      }
      return {
        seq,
        messageId,
        ...(Number.isInteger(turn) ? { turn } : {}),
      }
    }
    const writeLink = async (kind, legacyId, exchangeId, promptId, replyId) => {
      const current = linkByLegacy.get(`${kind}:${legacyId}`)
      if (current !== undefined
        && current.exchangeId === exchangeId
        && current.promptId === promptId
        && current.replyId === replyId) return false
      const link = parseLineageLink({
        version: LINEAGE_VERSION,
        sessionId,
        kind,
        legacyId,
        exchangeId,
        promptId,
        ...(replyId === undefined ? {} : { replyId }),
      })
      await tables.links.put(lineageLinkKey(sessionId, kind, legacyId), link)
      linkByLegacy.set(`${kind}:${legacyId}`, link)
      return true
    }
    const orderedEntries = [...recordEntries].sort((left, right) => (
      (left.record.turn ?? 0) - (right.record.turn ?? 0)
      || String(left.record.createdAt ?? '').localeCompare(String(right.record.createdAt ?? ''))
      || String(left.key).localeCompare(String(right.key))
    ))
    for (const { record } of orderedEntries) {
      const effectiveBranch1MessageId = branch1 => branch1.messageId
        ?? (branch1.id === record.activeBranch1Id ? record.userMessageId : undefined)
      const effectiveBranch2MessageId = (branch1, branch2) => (
        branch2.messageId
        ?? (branch1.id === record.activeBranch1Id && branch2.id === branch1.activeBranch2Id
          ? record.assistantMessageId
          : undefined)
        ?? branch2MessageId(branch2)
      )
      let exchangeId
      for (const branch1 of record.branch1s) {
        const link = linkByLegacy.get(`branch1:${branch1.id}`)
        if (link !== undefined) {
          exchangeId = link.exchangeId
          break
        }
      }
      if (exchangeId === undefined) {
        for (const branch1 of record.branch1s) {
          for (const branch2 of branch1.branch2s) {
            const link = linkByLegacy.get(`branch2:${branch2.id}`)
            if (link !== undefined) {
              exchangeId = link.exchangeId
              break
            }
            const reply = replyByMessageId.get(effectiveBranch2MessageId(branch1, branch2))
            if (reply !== undefined) {
              exchangeId = reply.exchangeId
              break
            }
          }
          if (exchangeId !== undefined) break
        }
      }
      if (exchangeId === undefined) {
        exchangeId = `lineage_${sessionId}_repair_${record.userSeq}`
        if (!exchangeById.has(exchangeId)) {
          const exchange = parseLineageExchange({
            version: LINEAGE_VERSION,
            id: exchangeId,
            sessionId,
            sequence: nextSequence,
            parentReplyId: null,
            activePromptId: null,
            activeReplyByPrompt: {},
            createdAt: record.createdAt ?? now,
            updatedAt: now,
          })
          nextSequence += 1
          await tables.exchanges.put(exchange.id, exchange)
          exchangeById.set(exchange.id, exchange)
          changed = true
        }
      }
      const hidden = new Set(hiddenPairsOf(record).map(pair => `${pair.branch1Id}:${pair.branch2Id}`))
      for (const [branch1Index, branch1] of record.branch1s.entries()) {
        const branch1MessageId = effectiveBranch1MessageId(branch1)
        let promptId = linkByLegacy.get(`branch1:${branch1.id}`)?.promptId
        if (promptId !== undefined && !promptById.has(promptId)) promptId = undefined
        if (promptId === undefined && promptById.has(branch1.id)) promptId = branch1.id
        if (promptId === undefined) {
          const promptNodeId = `lineage_${sessionId}_branch1_${branch1.id}`
          if (promptById.has(promptNodeId)) {
            promptId = promptNodeId
          } else {
            let source
            const userEvent = messageEvents.users.get(branch1MessageId)
            if (userEvent !== undefined) {
              const sourceTurn = eventIndex.turnOf.get(userEvent.seq)
              source = {
                seq: userEvent.seq,
                messageId: branch1MessageId,
                ...(Number.isInteger(sourceTurn) ? { turn: sourceTurn } : {}),
              }
            } else {
          const messageId = branch1MessageId ?? `lineage_${sessionId}_prompt_${branch1.id}`
              const content = []
              if (Array.isArray(branch1.attachments)) content.push(...structuredClone(branch1.attachments))
              if (typeof branch1.text === 'string' && branch1.text !== '') {
                content.push({ type: 'text', text: branch1.text })
              }
              source = await appendAnchor('user', messageId, content, record.turn)
            }
            const order = nextPromptOrderByExchange.get(exchangeId) ?? 0
            const prompt = parseLineagePrompt({
              version: LINEAGE_VERSION,
              id: promptNodeId,
              sessionId,
              kind: 'prompt',
              exchangeId,
              order,
              createdAt: branch1.createdAt,
              source,
              ...(branch1.name === undefined ? {} : { name: branch1.name }),
              ...(branch1.note === undefined ? {} : { note: branch1.note }),
            })
            await tables.prompts.put(prompt.id, prompt)
            promptById.set(prompt.id, prompt)
            nextPromptOrderByExchange.set(exchangeId, order + 1)
            promptId = prompt.id
            changed = true
          }
        }
        if (promptId !== undefined && await writeLink('branch1', branch1.id, exchangeId, promptId)) {
          changed = true
        }
        for (const [branch2Index, branch2] of branch1.branch2s.entries()) {
          const messageId = effectiveBranch2MessageId(branch1, branch2)
          let reply
          const linked = linkByLegacy.get(`branch2:${branch2.id}`)
          if (linked?.replyId !== undefined) reply = replyById.get(linked.replyId)
          if (reply === undefined && replyById.has(branch2.id)) reply = replyById.get(branch2.id)
          if (reply === undefined && promptId !== undefined) {
            const replyNodeId = `lineage_${sessionId}_branch2_${branch2.id}`
            if (!replyById.has(replyNodeId)) {
              let source
              const assistantEvent = messageEvents.assistants.get(messageId)
              if (assistantEvent !== undefined) {
                const sourceTurn = eventIndex.turnOf.get(assistantEvent.seq)
                source = {
                  seq: assistantEvent.seq,
                  messageId,
                  ...(Number.isInteger(sourceTurn) ? { turn: sourceTurn } : {}),
                }
              } else {
                const content = Array.isArray(branch2.content)
                  ? structuredClone(branch2.content)
                  : (typeof branch2.text === 'string' && branch2.text !== ''
                    ? [{ type: 'text', text: branch2.text }]
                    : [])
                source = await appendAnchor('assistant', messageId, content, record.turn)
              }
              const order = nextReplyOrderByPrompt.get(promptId) ?? 0
              const parsed = parseLineageReply({
                version: LINEAGE_VERSION,
                id: replyNodeId,
                sessionId,
                kind: 'reply',
                exchangeId,
                promptId,
                order,
                replyKind: branch2.kind,
                createdAt: branch2.createdAt,
                source,
                ...(branch2.name === undefined ? {} : { name: branch2.name }),
                ...(branch2.note === undefined ? {} : { note: branch2.note }),
                ...(branch2.gitRefs === undefined ? {} : { gitRefs: branch2.gitRefs }),
                ...(branch2.usage === undefined ? {} : { usage: branch2.usage }),
                ...(branch2.imageTexts === undefined ? {} : { imageTexts: branch2.imageTexts }),
                ...(branch2.kind === 'unfinished' ? { unfinished: true } : {}),
                ...(hidden.has(`${branch1.id}:${branch2.id}`) ? { hidden: true } : {}),
              })
              await tables.replies.put(parsed.id, parsed)
              replyById.set(parsed.id, parsed)
              replyByMessageId.set(messageId, parsed)
              nextReplyOrderByPrompt.set(promptId, order + 1)
              reply = parsed
              changed = true
            } else {
              reply = replyById.get(replyNodeId)
            }
          }
          if (reply !== undefined) {
            if (await writeLink('branch2', branch2.id, exchangeId, reply.promptId, reply.id)) {
              changed = true
            }
          }
        }
      }
    }
    const nextState = parseLineageSession({
      ...sessionState,
      cursorSeq: Math.max(sessionState.cursorSeq, maxEventSeq + 1),
      nextSequence,
      updatedAt: now,
    })
    await tables.sessions.put(sessionId, nextState)
    const bridgeChanged = await syncLineageBranchState({ sessionId, events, table, allowAnchors })
    if (reconcile) {
      try {
        await reconcileLineageAfterDelete({ sessionId, events, table })
      } catch (error) {
        logWarn(ctx, `[${PLUGIN_ID}] could not prune stale lineage links for "${sessionId}": ${errorText(error)}`)
      }
    }
    return {
      mapped: changed || bridgeChanged,
      appendedAnchors,
      exchangeCount: recordEntries.length,
    }
  }

  /**
   * Mirror a legacy deletion/reparent operation into lineage while keeping all
   * nodes that have no legacy link (new-logic history) untouched. Linked
   * prompts that moved to another exchange are rehomed; versions that no longer
   * exist in any legacy record are removed.
   */
  async function reconcileLineageAfterDelete({ sessionId, events, table }) {
    const tables = await getLineageTables()
    let state = tables.sessions.get(sessionId)
    if (state === undefined) return false
    const recordEntries = exchangeEntriesForSession(table, sessionId)
    const liveBranch1Ids = new Set()
    const liveBranch2Ids = new Set()
    const recordByBranch1 = new Map()
    for (const { record } of recordEntries) {
      for (const branch1 of record.branch1s) {
        liveBranch1Ids.add(branch1.id)
        recordByBranch1.set(branch1.id, record)
        for (const branch2 of branch1.branch2s) liveBranch2Ids.add(branch2.id)
      }
    }
    const prompts = new Map()
    const replies = new Map()
    const links = new Map()
    const exchanges = new Map()
    for (const [, prompt] of tables.prompts.entries()) {
      if (prompt.sessionId === sessionId) prompts.set(prompt.id, prompt)
    }
    for (const [, reply] of tables.replies.entries()) {
      if (reply.sessionId === sessionId) replies.set(reply.id, reply)
    }
    for (const [, exchange] of tables.exchanges.entries()) {
      if (exchange.sessionId === sessionId) exchanges.set(exchange.id, exchange)
    }
    for (const [key, link] of tables.links.entries()) {
      if (link.sessionId === sessionId) links.set(key, link)
    }
    const branch1LinkByPrompt = new Map()
    const branch2LinksByReply = new Map()
    for (const [key, link] of links.entries()) {
      if (link.kind === 'branch1') {
        branch1LinkByPrompt.set(link.promptId, { key, link })
      } else if (link.kind === 'branch2' && link.replyId !== undefined) {
        const list = branch2LinksByReply.get(link.replyId)
        if (list === undefined) branch2LinksByReply.set(link.replyId, [{ key, link }])
        else list.push({ key, link })
      }
    }
    const exchangeForRecord = new Map()
    for (const { record } of recordEntries) {
      const activeLink = record.activeBranch1Id === undefined
        ? undefined
        : links.get(lineageLinkKey(sessionId, 'branch1', record.activeBranch1Id))
      if (activeLink !== undefined && exchanges.has(activeLink.exchangeId)) {
        exchangeForRecord.set(record.id, activeLink.exchangeId)
        continue
      }
      for (const branch1 of record.branch1s) {
        const link = links.get(lineageLinkKey(sessionId, 'branch1', branch1.id))
        if (link !== undefined && exchanges.has(link.exchangeId)) {
          exchangeForRecord.set(record.id, link.exchangeId)
          break
        }
      }
      if (exchangeForRecord.has(record.id)) continue
      for (const branch1 of record.branch1s) {
        for (const branch2 of branch1.branch2s) {
          const link = links.get(lineageLinkKey(sessionId, 'branch2', branch2.id))
          if (link !== undefined && exchanges.has(link.exchangeId)) {
            exchangeForRecord.set(record.id, link.exchangeId)
            break
          }
        }
        if (exchangeForRecord.has(record.id)) break
      }
    }
    const removedPromptIds = new Set()
    const removedReplyIds = new Set()
    let changed = false
    for (const prompt of [...prompts.values()]) {
      const mapping = branch1LinkByPrompt.get(prompt.id)
      if (mapping === undefined) continue
      if (!liveBranch1Ids.has(mapping.link.legacyId)) {
        removedPromptIds.add(prompt.id)
        for (const reply of replies.values()) {
          if (reply.promptId === prompt.id) removedReplyIds.add(reply.id)
        }
        continue
      }
      const targetRecord = recordByBranch1.get(mapping.link.legacyId)
      const targetExchangeId = targetRecord === undefined
        ? undefined
        : exchangeForRecord.get(targetRecord.id)
      if (targetExchangeId === undefined || prompt.exchangeId === targetExchangeId) continue
      const nextPrompt = parseLineagePrompt({ ...prompt, exchangeId: targetExchangeId })
      await tables.prompts.put(nextPrompt.id, nextPrompt)
      prompts.set(nextPrompt.id, nextPrompt)
      changed = true
      for (const reply of [...replies.values()]) {
        if (reply.promptId !== prompt.id || reply.exchangeId === targetExchangeId) continue
        const nextReply = parseLineageReply({ ...reply, exchangeId: targetExchangeId })
        await tables.replies.put(nextReply.id, nextReply)
        replies.set(nextReply.id, nextReply)
      }
    }
    for (const reply of [...replies.values()]) {
      if (removedReplyIds.has(reply.id)) continue
      const replyLinks = branch2LinksByReply.get(reply.id) ?? []
      if (replyLinks.length === 0) continue
      if (!replyLinks.some(entry => liveBranch2Ids.has(entry.link.legacyId))) {
        removedReplyIds.add(reply.id)
      }
    }
    for (const replyId of removedReplyIds) {
      if (!replies.has(replyId)) continue
      await tables.replies.delete(replyId)
      replies.delete(replyId)
      changed = true
    }
    for (const promptId of removedPromptIds) {
      if (!prompts.has(promptId)) continue
      await tables.prompts.delete(promptId)
      prompts.delete(promptId)
      changed = true
    }
    for (const [key, link] of [...links.entries()]) {
      let remove = false
      if (link.kind === 'branch1') {
        if (!liveBranch1Ids.has(link.legacyId) || !prompts.has(link.promptId)) remove = true
        else {
          const prompt = prompts.get(link.promptId)
          if (prompt.exchangeId !== link.exchangeId) {
            const nextLink = parseLineageLink({ ...link, exchangeId: prompt.exchangeId })
            await tables.links.put(key, nextLink)
            links.set(key, nextLink)
            changed = true
          }
        }
      } else {
        if (!liveBranch2Ids.has(link.legacyId)
          || link.replyId === undefined
          || !replies.has(link.replyId)) {
          remove = true
        } else {
          const reply = replies.get(link.replyId)
          if (reply.exchangeId !== link.exchangeId) {
            const nextLink = parseLineageLink({ ...link, exchangeId: reply.exchangeId })
            await tables.links.put(key, nextLink)
            links.set(key, nextLink)
            changed = true
          }
        }
      }
      if (!remove) continue
      await tables.links.delete(key)
      links.delete(key)
      changed = true
    }
    const remainingPromptExchangeIds = new Set([...prompts.values()].map(prompt => prompt.exchangeId))
    for (const exchange of [...exchanges.values()]) {
      if (remainingPromptExchangeIds.has(exchange.id)) continue
      await tables.exchanges.delete(exchange.id)
      exchanges.delete(exchange.id)
      changed = true
    }
    const remainingReplyIds = new Set(replies.keys())
    for (const exchange of [...exchanges.values()]) {
      let next = exchange
      let touched = false
      if (exchange.parentReplyId !== null && !remainingReplyIds.has(exchange.parentReplyId)) {
        next = { ...next, parentReplyId: null, updatedAt: Date.now() }
        touched = true
      }
      if (exchange.activePromptId !== null && !prompts.has(exchange.activePromptId)) {
        next = { ...next, activePromptId: null, updatedAt: Date.now() }
        touched = true
      }
      let mapChanged = false
      const activeReplyByPrompt = { ...next.activeReplyByPrompt }
      for (const [promptId, replyId] of Object.entries(activeReplyByPrompt)) {
        if (prompts.has(promptId) && remainingReplyIds.has(replyId)) continue
        delete activeReplyByPrompt[promptId]
        mapChanged = true
      }
      if (mapChanged) {
        next = { ...next, activeReplyByPrompt, updatedAt: Date.now() }
        touched = true
      }
      if (!touched) continue
      const parsed = parseLineageExchange(next)
      await tables.exchanges.put(parsed.id, parsed)
      exchanges.set(parsed.id, parsed)
      changed = true
    }
    if (state.headReplyId !== null && !replies.has(state.headReplyId)) {
      state = parseLineageSession({
        ...state,
        headReplyId: null,
        updatedAt: Date.now(),
      })
      await tables.sessions.put(sessionId, state)
      changed = true
    }
    const bridgeChanged = await syncLineageBranchState({ sessionId, events, table })
    return changed || bridgeChanged
  }

  async function syncLineageAfterDelete(sessionId, table) {
    try {
      const log = await readLog(ctx, sessionId)
      await reconcileLineageAfterDelete({
        sessionId,
        events: [...log.events],
        table,
      })
    } catch (error) {
      logWarn(ctx, `[${PLUGIN_ID}] could not reconcile the lineage store after a deletion: ${errorText(error)}`)
    }
  }

  function withSessionLock(sessionId, operation) {
    const previous = sessionQueues.get(sessionId) ?? Promise.resolve()
    const run = previous.then(operation)
    const settled = run.then(() => undefined, () => undefined)
    sessionQueues.set(sessionId, settled)
    return run.finally(() => {
      if (sessionQueues.get(sessionId) === settled) sessionQueues.delete(sessionId)
    })
  }

  async function ensureReady() {
    if (typeof runtime.ensureReady !== 'function') return
    try {
      await runtime.ensureReady()
    } catch (error) {
      if (error instanceof HttpError) throw error
      throw new HttpError(503, 'branch-unavailable', `Branch support is not available: ${errorText(error)}`)
    }
  }

  function assertNoGeneration(sessionId) {
    const entry = generations.get(sessionId)
    if (entry?.pending === true) {
      throw new HttpError(409, 'pending', 'A branch reply is still being generated for this session.')
    }
  }

  function assertWritableSession(agent, events) {
    if (agent.session.header.origin !== undefined) {
      throw new HttpError(403, 'unsupported', 'Only ordinary conversation sessions support edits and branches.')
    }
    if (agent.status === 'running' || hasPendingInput(agent) || isBusyEvents(events)) {
      throw new HttpError(409, 'busy', 'The session is generating, compacting, or has queued input. Try again when it is idle.')
    }
  }

  function nativeOperationPlanForJournal(plan) {
    return {
      sessionId: plan.sessionId,
      operationId: plan.operationId,
      promptRequestId: plan.promptRequestId,
      targetPromptSeq: plan.targetPromptSeq,
      targetPromptMessageId: plan.targetPromptMessageId,
      targetAssistantSeq: plan.targetAssistantSeq,
      targetAssistantMessageId: plan.targetAssistantMessageId,
      targetTurn: plan.targetTurn,
      prefixLastSeq: Number.isInteger(plan.prefixLastSeq) ? plan.prefixLastSeq : null,
      previousKey: plan.previousKey ?? null,
      previousExchange: plan.previousExchange === undefined
        ? null
        : structuredClone(plan.previousExchange),
      replaceBranch2: plan.replaceBranch2 === undefined ? null : structuredClone(plan.replaceBranch2),
      branch1Text: plan.branch1Text,
      previousAssistantText: plan.previousAssistantText,
      shadowed: [...plan.shadowed],
      maskedTurns: Array.isArray(plan.maskedTurns) ? [...plan.maskedTurns] : [],
    }
  }

  function nativeOperationPlanFromJournal(plan) {
    if (plan === null || typeof plan !== 'object' || Array.isArray(plan)) {
      throw new Error('native operation journal has no plan')
    }
    if (typeof plan.operationId !== 'string' || plan.operationId === ''
      || typeof plan.promptRequestId !== 'string' || plan.promptRequestId === ''
      || typeof plan.targetPromptMessageId !== 'string'
      || typeof plan.targetAssistantMessageId !== 'string'
      || !Number.isInteger(plan.targetPromptSeq)
      || !Number.isInteger(plan.targetAssistantSeq)
      || !Number.isInteger(plan.targetTurn)
      || !Array.isArray(plan.shadowed)
      || !plan.shadowed.every(seq => Number.isInteger(seq))
      || typeof plan.branch1Text !== 'string'
      || typeof plan.previousAssistantText !== 'string') {
      throw new Error('native operation journal plan is incomplete')
    }
    const previousExchange = plan.previousExchange === null || plan.previousExchange === undefined
      ? undefined
      : parseExchangeRecord(plan.previousExchange)
    const previousKey = typeof plan.previousKey === 'string'
      ? plan.previousKey
      : previousExchange?.id
    return {
      sessionId: typeof plan.sessionId === 'string' ? plan.sessionId : undefined,
      operationId: plan.operationId,
      promptRequestId: plan.promptRequestId,
      targetPromptSeq: plan.targetPromptSeq,
      targetPromptMessageId: plan.targetPromptMessageId,
      targetAssistantSeq: plan.targetAssistantSeq,
      targetAssistantMessageId: plan.targetAssistantMessageId,
      targetTurn: plan.targetTurn,
      prefixLastSeq: Number.isInteger(plan.prefixLastSeq) ? plan.prefixLastSeq : null,
      shadowed: [...plan.shadowed],
      maskedTurns: Array.isArray(plan.maskedTurns)
        ? plan.maskedTurns.filter(turn => Number.isInteger(turn))
        : [],
      previousExchange,
      previousKey,
      branch1Text: plan.branch1Text,
      previousAssistantText: plan.previousAssistantText,
      replaceBranch2: plan.replaceBranch2 ?? undefined,
    }
  }

  function pendingNativeOperations(events, sessionId) {
    const operations = new Map()
    for (const event of events) {
      if (event?.type !== OPERATION_RECORD_TYPE) continue
      const data = event.data
      if (data === null || typeof data !== 'object' || data.version !== OPERATION_VERSION) continue
      if (typeof data.operationId !== 'string' || data.operationId === '') continue
      if (data.sessionId !== sessionId) continue
      if (data.phase === 'settled') {
        operations.delete(data.operationId)
      } else if (data.phase === 'pending') {
        operations.set(data.operationId, {
          operationId: data.operationId,
          plan: data.plan,
          pendingSeq: event.seq,
        })
      }
    }
    return [...operations.values()]
  }

  function nativeOperationCarriers(events, operationId) {
    return events.filter(event => (
      isPluginCarrier(event)
      && event.data?.source?.branchOperationId === operationId
    ))
  }

  function nativeOperationHasPhase(events, sessionId, operationId, phase) {
    return events.some(event => (
      event?.type === OPERATION_RECORD_TYPE
      && event.data?.version === OPERATION_VERSION
      && event.data?.sessionId === sessionId
      && event.data?.operationId === operationId
      && event.data?.phase === phase
    ))
  }

  async function appendNativeOperationPhase(session, operationId, phase) {
    if (typeof runtime.appendOperation !== 'function') {
      throw new Error('the host runtime cannot write operation journal records')
    }
    await runtime.appendOperation(session, {
      version: OPERATION_VERSION,
      sessionId: session.header?.id,
      operationId,
      phase,
      at: Date.now(),
    })
  }

  async function appendNativeOperationReopen(session, plan, reason) {
    if (typeof runtime.appendOperation !== 'function') return false
    const sessionId = session.header?.id
    const reopenPlan = { ...plan, sessionId: sessionId ?? plan.sessionId }
    try {
      await runtime.appendOperation(session, {
        version: OPERATION_VERSION,
        sessionId,
        operationId: plan.operationId,
        phase: 'pending',
        reopenedAt: Date.now(),
        reason,
        plan: nativeOperationPlanForJournal(reopenPlan),
      })
      return true
    } catch (error) {
      logWarn(ctx, `[${PLUGIN_ID}] could not reopen the native operation journal after a durability failure: ${errorText(error)}`)
      return false
    }
  }

  async function appendNativeOperationSettlement(session, operationId, outcome) {
    if (typeof operationId !== 'string' || operationId === '') return false
    try {
      await runtime.appendOperation(session, {
        version: OPERATION_VERSION,
        sessionId: session.header?.id,
        operationId,
        phase: 'settled',
        outcome,
        at: Date.now(),
      })
      return true
    } catch (error) {
      logWarn(ctx, `[${PLUGIN_ID}] could not settle the native operation journal: ${errorText(error)}`)
      return false
    }
  }

  async function flushNativeSettlement(session, plan, label) {
    let flushed = false
    if (typeof runtime.flush === 'function') {
      try {
        const result = await runtime.flush(session)
        flushed = result?.flushed === true
        if (!flushed) logWarn(ctx, `${result?.warning ?? label}`)
      } catch (error) {
        logWarn(ctx, `[${PLUGIN_ID}] ${label}: ${errorText(error)}`)
      }
    } else {
      logWarn(ctx, `[${PLUGIN_ID}] ${label}: no session durability service was available.`)
    }
    if (!flushed) await appendNativeOperationReopen(session, plan, 'settlement-flush-failed')
    return flushed
  }

  async function appendNativeOperationJournal(session, plan) {
    if (typeof runtime.appendOperation !== 'function') {
      throw new Error('the host runtime cannot write operation journal records')
    }
    await runtime.appendOperation(session, {
      version: OPERATION_VERSION,
      sessionId: plan.sessionId,
      operationId: plan.operationId,
      phase: 'pending',
      startedAt: Date.now(),
      plan: nativeOperationPlanForJournal(plan),
    })
    if (typeof runtime.flush !== 'function') {
      throw new Error('the host runtime cannot confirm operation journal durability')
    }
    const flushed = await runtime.flush(session)
    if (flushed?.flushed !== true) {
      throw new Error(flushed?.warning ?? 'the operation journal could not be flushed')
    }
  }

  async function bestEffortSessionFlush(session, label) {
    if (typeof runtime.flush !== 'function') return false
    try {
      const flushed = await runtime.flush(session)
      if (flushed?.flushed !== true) {
        logWarn(ctx, `${flushed?.warning ?? `${label} could not be flushed.`}`)
        return false
      }
      return true
    } catch (error) {
      logWarn(ctx, `[${PLUGIN_ID}] ${label} could not be flushed: ${errorText(error)}`)
      return false
    }
  }

  function nativeReplayEvents(events, operationId) {
    return events.filter((event) => {
      const source = event?.type === 'user/message'
        ? event.data?.source
        : event?.type === 'assistant/message' || event?.type === 'tool/result'
          ? event.data?.message?.source
          : undefined
      return source?.branchReplayId === operationId
    })
  }

  function nativeReplayMap(events, operationId, surfaceNodes) {
    const visible = new Set(surfaceNodes)
    const index = indexEvents(events)
    const appended = []
    for (const event of events) {
      if (!visible.has(event.seq)) continue
      const source = event.type === 'user/message'
        ? event.data?.source
        : event.type === 'assistant/message' || event.type === 'tool/result'
          ? event.data?.message?.source
          : undefined
      if (source?.branchReplayId !== operationId
        || typeof source.branchReplayOriginalSeq !== 'number') continue
      appended.push({
        write: { replayOf: source.branchReplayOriginalSeq },
        event,
      })
    }
    return appendedMessages(index, appended)
  }

  async function finishRecoveredRollback(sessionId, agent, table, plan, events, log) {
    const replayed = nativeReplayEvents(events, plan.operationId)
    const replayComplete = nativeOperationHasPhase(
      events, sessionId, plan.operationId, 'rollback-replay-complete',
    )
    if (!replayComplete) {
      if (replayed.length > 0) {
        // The process exited partway through (or after) replay writes without
        // reaching the durable completion marker. Mask the current tail after
        // the operation prefix, then restore the old path from the original
        // sources instead of settling a partial replay as complete.
        const nodes = surfaceNodesFor(ctx, sessionId, log.events)
        const prefixLastSeq = plan.prefixLastSeq
        const prefixIndex = prefixLastSeq === null || prefixLastSeq === undefined
          ? -1
          : nodes.indexOf(prefixLastSeq)
        if (prefixLastSeq !== null && prefixLastSeq !== undefined && prefixIndex < 0) {
          logWarn(ctx, `[${PLUGIN_ID}] could not locate the preserved prefix while restarting a native rollback.`)
          return { deferred: true, reason: 'rollback-prefix-missing' }
        }
        const tail = nodes.slice(prefixIndex + 1)
        if (tail.length > 0) {
          const index = indexEvents(log.events)
          const maskedTurns = [...new Set(tail
            .map(seq => index.turnOf.get(seq))
            .filter(turn => typeof turn === 'number' && turn > 0))]
          const carrier = shadowCarrier({
            id: randomUUID(),
            operationId: plan.operationId,
            requestId: plan.promptRequestId,
            targetPromptSeq: plan.targetPromptSeq,
            targetAssistantSeq: plan.targetAssistantSeq,
            targetTurn: plan.targetTurn,
            maskedTurns,
          })
          try {
            appendSurfaceReplacement(agent, 'user/message', carrier, {
              surfaceOp: {
                op: 'replace',
                startSeq: tail[0],
                endSeq: tail[tail.length - 1],
              },
              sourceEventSeqs: tail,
            })
          } catch (error) {
            logWarn(ctx, `[${PLUGIN_ID}] could not mask a partial native rollback before retrying: ${errorText(error)}`)
            return { deferred: true, reason: 'rollback-mask-failed' }
          }
        }
      }
      await rollbackNativeLocked(sessionId, {
        plan,
        operationId: plan.operationId,
        promptRequestId: plan.promptRequestId,
        targetMessageId: plan.targetAssistantMessageId,
        startedAt: Date.now(),
      })
      return { settled: true, action: 'rolled-back' }
    }
    // The durable marker says every replay write landed. Finish exchange
    // migration and check that the visible path and branch tree agree.
    const markerFlushed = await bestEffortSessionFlush(
      agent.session, 'The recovered native rollback replay marker',
    )
    if (!markerFlushed) {
      return { deferred: true, reason: 'rollback-marker-not-durable' }
    }
    const index = indexEvents(log.events)
    const nodes = surfaceNodesFor(ctx, sessionId, log.events)
    const replayMap = nativeReplayMap(log.events, plan.operationId, nodes)
    await migrateNativeExchanges({
      session: agent.session,
      table,
      sessionId,
      plan,
      targetNext: undefined,
      replayMap,
      now: Date.now(),
      surfaceNodes: nodes,
      surfaceIndex: index,
    })
    const messages = surfaceMessages(nodes, index)
    try {
      await ensureTreeLocked({ sessionId, table, index, messages })
    } catch (error) {
      logWarn(ctx, `[${PLUGIN_ID}] could not finish a partially applied native rollback: ${errorText(error)}`)
      return { deferred: true, reason: 'rollback-incomplete' }
    }
    await appendNativeOperationSettlement(agent.session, plan.operationId, 'rolled-back')
    const flushed = await flushNativeSettlement(
      agent.session, plan, 'The recovered native rollback could not be flushed.',
    )
    return flushed
      ? { settled: true, action: 'rolled-back' }
      : { deferred: true, reason: 'settlement-flush-failed' }
  }

  async function finishRecoveredCommit(sessionId, agent, table, plan, promptEvent, record) {
    if (typeof plan.previousKey === 'string' && plan.previousKey !== record.id) {
      const previous = await table.get(plan.previousKey)
      if (previous !== undefined) {
        if (previous.sessionId !== sessionId) {
          logWarn(ctx, `[${PLUGIN_ID}] refused to retire an exchange record owned by another session.`)
          return { deferred: true, reason: 'journal-ownership-mismatch' }
        }
        await table.delete(plan.previousKey)
      }
    }
    const log = await readLog(ctx, sessionId)
    const index = indexEvents(log.events)
    const nodes = surfaceNodesFor(ctx, sessionId, log.events)
    await appendRecordProjections(agent.session, [record], nodes, index)
    const outcome = activeBranch2Of(activeBranch1Of(record))?.kind === 'unfinished'
      ? 'unfinished'
      : 'committed'
    await appendNativeOperationSettlement(agent.session, plan.operationId, outcome)
    const flushed = await flushNativeSettlement(
      agent.session, plan, 'The recovered native regeneration could not be flushed.',
    )
    return flushed
      ? { settled: true, action: 'committed' }
      : { deferred: true, reason: 'settlement-flush-failed' }
  }

  async function recoverOneNativeOperationLocked(sessionId, agent, table, operation, currentLog) {
    const operationId = operation.operationId
    const events = currentLog.events
    const carriers = nativeOperationCarriers(events, operationId)
    if (carriers.length === 0) {
      await appendNativeOperationSettlement(agent.session, operationId, 'aborted')
      await bestEffortSessionFlush(agent.session, 'The abandoned native operation settlement')
      return { settled: true, action: 'noop' }
    }
    let plan
    try {
      plan = nativeOperationPlanFromJournal(operation.plan)
    } catch (error) {
      logWarn(ctx, `[${PLUGIN_ID}] could not read a native operation journal record: ${errorText(error)}`)
      return { deferred: true, reason: 'invalid-journal' }
    }
    if (plan.sessionId !== sessionId || plan.operationId !== operationId) {
      logWarn(ctx, `[${PLUGIN_ID}] ignored a native operation journal record owned by another session or operation.`)
      return { deferred: true, reason: 'foreign-journal' }
    }
    if (plan.previousExchange !== undefined
      && (plan.previousExchange.sessionId !== sessionId
        || (typeof plan.previousKey === 'string' && plan.previousExchange.id !== plan.previousKey))) {
      logWarn(ctx, `[${PLUGIN_ID}] ignored a native operation journal record with mismatched exchange ownership.`)
      return { deferred: true, reason: 'journal-ownership-mismatch' }
    }
    const promptEvent = findPromptEvent(events, plan.promptRequestId)
    if (promptEvent === undefined) {
      return await finishRecoveredRollback(sessionId, agent, table, plan, events, currentLog)
    }
    const tempKey = exchangeKey(sessionId, promptEvent.seq)
    const tempRecord = await table.get(tempKey)
    if (tempRecord?.sessionId === sessionId
      && tempRecord?.userSeq === promptEvent.seq
      && tempRecord?.userMessageId === promptEvent.data?.id) {
      return await finishRecoveredCommit(sessionId, agent, table, plan, promptEvent, tempRecord)
    }
    const index = indexEvents(events)
    const turn = index.turnOf.get(promptEvent.seq)
    if (typeof turn !== 'number') return { deferred: true, reason: 'native-turn-missing' }
    const end = findTurnEnd(events, turn, promptEvent.seq)
    if (end === undefined) return { deferred: true, reason: 'native-turn-open' }
    const nodes = surfaceNodesFor(ctx, sessionId, events)
    const messages = surfaceMessages(nodes, index)
    const surfacePrompt = messages.find(item => (
      item.role === 'user'
      && item.seq === promptEvent.seq
      && item.messageId === promptEvent.data?.id
    ))
    const endKind = end.data?.reason?.kind
    if (endKind !== 'completed' && endKind !== 'max-tokens') {
      if (surfacePrompt === undefined || nativeReplayEvents(events, operationId).length > 0) {
        return await finishRecoveredRollback(sessionId, agent, table, plan, events, currentLog)
      }
      const outcome = {
        ok: false,
        unfinished: true,
        promptEvent,
        turn,
        end,
        error: nativeError(
          endKind === 'aborted' ? 'aborted' : 'regenerate-failed',
          `The official regeneration ended with ${endKind ?? 'an unknown reason'}.`,
        ),
      }
      await finalizeNativeUnfinishedLocked(sessionId, {
        plan,
        operationId,
        promptRequestId: plan.promptRequestId,
        signal: undefined,
      }, outcome)
      return { settled: true, action: 'unfinished' }
    }
    if (surfacePrompt === undefined || nativeReplayEvents(events, operationId).length > 0) {
      return await finishRecoveredRollback(sessionId, agent, table, plan, events, currentLog)
    }
    const closing = closingAssistantOfTurn(messages, turn)
    if (closing !== undefined) {
      const closingContent = messageContentOf(closing)
      const closingText = extractText(closingContent)
      if (textBlockCount(closingContent) === 1 && closingText.trim() !== '') {
        const promptText = extractText(messageContentOf(surfacePrompt))
        await finalizeNativeSuccessLocked(sessionId, {
          plan,
          operationId,
          promptRequestId: plan.promptRequestId,
          signal: undefined,
        }, {
          ok: true,
          promptEvent,
          prompt: { ...surfacePrompt, nativeText: promptText },
          closing: { ...closing, nativeText: closingText },
          closingText,
          turn,
          end,
        })
        return { settled: true, action: 'committed' }
      }
    }
    return await finishRecoveredRollback(sessionId, agent, table, plan, events, currentLog)
  }

  async function recoverNativeOperationsLocked(sessionId, options = {}) {
    const requireSettled = options.requireSettled === true
    let log = await readLog(ctx, sessionId)
    if (log.header.origin !== undefined) return { pending: 0, recovered: 0 }
    let pending = pendingNativeOperations(log.events, sessionId)
    if (pending.length === 0) return { pending: 0, recovered: 0 }
    const existingAgent = ctx.get('agents')?.get?.(sessionId)
    const agent = existingAgent ?? await liveAgentFor(ctx, sessionId)
    log = await readLog(ctx, sessionId)
    const busy = agent.status === 'running'
      || hasPendingInput(agent)
      || isBusyEvents(log.events)
      || generations.get(sessionId)?.pending === true
    if (busy) {
      if (requireSettled) {
        throw new HttpError(409, 'busy', 'The session is generating, compacting, or has queued input. Try again when it is idle.')
      }
      return { pending: pendingNativeOperations(log.events, sessionId).length, recovered: 0 }
    }
    const table = await getHydratedExchangeTable({
      sessionId,
      events: log.events,
    })
    let recovered = 0
    let lastAttempted
    for (let attempt = 0; attempt < 16; attempt += 1) {
      if (attempt > 0) log = await readLog(ctx, sessionId)
      const operations = pendingNativeOperations(log.events, sessionId)
      if (operations.length === 0) {
        return { pending: 0, recovered }
      }
      if (agent.status === 'running' || hasPendingInput(agent) || isBusyEvents(log.events)
        || generations.get(sessionId)?.pending === true) {
        if (requireSettled) {
          throw new HttpError(409, 'busy', 'The session is generating, compacting, or has queued input. Try again when it is idle.')
        }
        return { pending: operations.length, recovered }
      }
      if (lastAttempted !== undefined && operations[0].operationId === lastAttempted) {
        if (requireSettled) {
          throw new HttpError(
            409,
            'recovery-pending',
            'An interrupted native regeneration is still pending after a recovery attempt.',
          )
        }
        return { pending: operations.length, recovered }
      }
      lastAttempted = operations[0].operationId
      const result = await recoverOneNativeOperationLocked(sessionId, agent, table, operations[0], log)
      if (result?.settled === true) {
        recovered += 1
        continue
      }
      if (requireSettled) {
        throw new HttpError(
          409,
          'recovery-pending',
          `An interrupted native regeneration is still pending (${result?.reason ?? 'unknown'}).`,
        )
      }
      return { pending: operations.length, recovered }
    }
    if (requireSettled) {
      throw new HttpError(409, 'recovery-pending', 'Interrupted native regenerations are still pending.')
    }
    return { pending: pendingNativeOperations(log.events, sessionId).length, recovered }
  }

  function generationView(sessionId) {
    const entry = generations.get(sessionId)
    if (entry === undefined) return null
    return {
      pending: entry.pending === true,
      mode: entry.native === true ? 'native' : 'direct',
      ...(entry.continuation === true ? {
        continuation: true,
        stream: {
          text: typeof entry.continuationText === 'string' ? entry.continuationText : '',
          reasoning: entry.continuationReasoning === true,
        },
      } : {}),
      ...(entry.finalizing === true ? { finalizing: true } : {}),
      ...(entry.ready === true ? { ready: true } : {}),
      ...(entry.targetMessageId === undefined ? {} : { targetMessageId: entry.targetMessageId }),
      ...(entry.startedAt === undefined ? {} : { startedAt: entry.startedAt }),
      ...(entry.finishedAt === undefined ? {} : { finishedAt: entry.finishedAt }),
      ...(entry.result === undefined ? {} : { result: entry.result }),
      ...(entry.preserveWarning === undefined ? {} : { preserveWarning: entry.preserveWarning }),
      ...(entry.error === undefined ? {} : {
        error: {
          code: entry.error.code,
          message: entry.error.message,
          targetMessageId: entry.targetMessageId,
        },
      }),
    }
  }

  function continuationProgress(sessionId) {
    const entry = generations.get(sessionId)
    if (entry?.continuation !== true) return { ok: true, pending: false }
    return {
      ok: true,
      pending: entry.pending === true,
      targetMessageId: entry.targetMessageId,
      startedAt: entry.startedAt,
      finalizing: entry.finalizing === true,
      stream: {
        text: typeof entry.continuationText === 'string' ? entry.continuationText : '',
        reasoning: entry.continuationReasoning === true,
      },
    }
  }

  const continuationProgressSubscribers = new Map()

  function notifyContinuationProgress(sessionId) {
    const listeners = continuationProgressSubscribers.get(sessionId)
    if (listeners === undefined || listeners.size === 0) return
    const progress = continuationProgress(sessionId)
    for (const listener of [...listeners]) {
      try {
        listener(progress)
      } catch {
        // A closed response must not break another subscriber or the model stream.
      }
    }
  }

  function subscribeContinuationProgress(sessionId, listener) {
    let listeners = continuationProgressSubscribers.get(sessionId)
    if (listeners === undefined) {
      listeners = new Set()
      continuationProgressSubscribers.set(sessionId, listeners)
    }
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
      if (listeners.size === 0) continuationProgressSubscribers.delete(sessionId)
    }
  }

  /**
   * A continuation path switch replaces the visible turn and replays it with
   * fresh message ids. Give the Web controller a state read first so it can
   * hide the soon-to-be-replaced rows and avoid a one-frame duplicate, then
   * wait for one more read before committing the switch.
   */
  async function waitForContinuationFinalizeWindow(sessionId, entry) {
    entry.finalizing = true
    entry.finalizePolls = 0
    notifyContinuationProgress(sessionId)
    await new Promise(resolve => {
      let settled = false
      const finish = () => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        if (entry.finalizeRelease === finish) entry.finalizeRelease = undefined
        resolve()
      }
      entry.finalizeRelease = finish
      const timer = setTimeout(finish, 2000)
    })
  }

  function noteContinuationFinalizePoll(sessionId) {
    const entry = generations.get(sessionId)
    if (entry?.finalizing !== true) return
    entry.finalizePolls = (entry.finalizePolls ?? 0) + 1
    if (entry.finalizePolls >= 2 && typeof entry.finalizeRelease === 'function') entry.finalizeRelease()
  }

  async function state(sessionId) {
    await ensureReady()
    let log = await readLog(ctx, sessionId)
    if (log.header.origin === undefined && pendingNativeOperations(log.events, sessionId).length > 0) {
      const initialAgent = ctx.get('agents')?.get?.(sessionId)
      const initialBusy = initialAgent?.status === 'running'
        || hasPendingInput(initialAgent)
        || isBusyEvents(log.events)
        || generations.get(sessionId)?.pending === true
      if (!initialBusy) {
        try {
          await withSessionLock(sessionId, () => recoverNativeOperationsLocked(sessionId))
          log = await readLog(ctx, sessionId)
        } catch (error) {
          logWarn(ctx, `[${PLUGIN_ID}] could not recover an interrupted native operation during state: ${errorText(error)}`)
        }
      }
    }
    const nodes = surfaceNodesFor(ctx, sessionId, log.events)
    const index = indexEvents(log.events)
    const messages = surfaceMessages(nodes, index)
    const agent = ctx.get('agents')?.get?.(sessionId)
    const generation = generations.get(sessionId)
    const pendingGeneration = generation?.pending === true
    // A settled native branch view is usable before the host flush finishes.
    // Keep exposing busy while the agent or another turn is active, but let
    // ordinary UI actions run once the branch itself is ready.
    const busy = agent?.status === 'running' || hasPendingInput(agent) || isBusyEvents(log.events)
      || (pendingGeneration && generation?.ready !== true)
    const writable = log.header.origin === undefined
    const branchMode = await getBranchStoreMode(sessionId)
    let table
    let entriesTable
    let contentIndex
    const maintainTree = writable && !busy && !pendingGeneration
      && pendingNativeOperations(log.events, sessionId).length === 0
    if (branchMode === 'v2') {
      if (maintainTree) {
        try {
          await withSessionLock(sessionId, async () => {
            // Read the relation store only after the lock so a concurrent
            // lineage capture from the just-finished turn is visible here.
            table = await getHydratedExchangeTable({
              sessionId,
              events: log.events,
            })
            await ensureTreeLocked({
              sessionId,
              table,
              index,
              messages,
              lineageAnchors: true,
            })
          })
        } catch (error) {
          logWarn(ctx, `[${PLUGIN_ID}] could not refresh branch anchors during state: ${errorText(error)}`)
        }
      }
      if (table === undefined) {
        table = await getHydratedExchangeTable({
          sessionId,
          events: log.events,
        })
      }
      entriesTable = table
    } else {
      const baseTable = writable ? await getExchangeTable() : undefined
      entriesTable = baseTable
      if (maintainTree && baseTable !== undefined) {
        try {
          await withSessionLock(sessionId, async () => {
            await ensureTreeLocked({
              sessionId,
              table: baseTable,
              index,
              messages,
              lineageAnchors: true,
            })
            const latestLog = await readLog(ctx, sessionId)
            contentIndex = buildLegacyContentIndex({
              sessionId,
              events: latestLog.events,
              tables: await getLineageTables(),
            })
            try {
              await compactLegacyExchangeContent({
                sessionId,
                events: latestLog.events,
                table: baseTable,
                index: contentIndex,
              })
            } catch (error) {
              logWarn(ctx, `[${PLUGIN_ID}] could not compact duplicated branch content: ${errorText(error)}`)
            }
          })
        } catch (error) {
          logWarn(ctx, `[${PLUGIN_ID}] could not refresh branch anchors during state: ${errorText(error)}`)
        }
      }
      if (writable) {
        if (contentIndex === undefined) {
          contentIndex = buildLegacyContentIndex({
            sessionId,
            events: log.events,
            tables: await getLineageTables(),
          })
        }
        table = createHydratedExchangeTable(baseTable, sessionId, contentIndex)
      }
    }
    const messageMap = {}
    const seenTurns = new Set()
    const pendingNativeByPromptMessageId = new Map()
    for (const operation of pendingNativeOperations(log.events, sessionId)) {
      const promptEvent = findPromptEvent(log.events, operation?.plan?.promptRequestId)
      if (promptEvent !== undefined && typeof promptEvent.data?.id === 'string') {
        pendingNativeByPromptMessageId.set(promptEvent.data.id, operation)
      }
    }

    const branchEntries = entriesTable === undefined
      ? []
      : exchangeEntriesForSession(entriesTable, sessionId)
    const childBranch2Ids = new Set()
    for (const { record } of branchEntries) {
      if (typeof record.parentBranch2Id === 'string') childBranch2Ids.add(record.parentBranch2Id)
    }

    for (const prompt of messages) {
      if (prompt.role !== 'user' || seenTurns.has(prompt.turn)) continue
      seenTurns.add(prompt.turn)
      const turn = prompt.turn
      const closed = bracketFor(index, prompt.seq, turn)?.endSeq !== undefined
      const primary = closingAssistantOfTurn(messages, turn)
      const anchor = closed ? answerAnchorOfTurn(messages, turn, index) : primary
      const promptContent = messageContentOf(prompt)
      const promptText = extractText(promptContent)
      const goalLocked = prompt.goalLocked === true
      const promptHasText = textBlockCount(promptContent) === 1 && promptText.trim() !== ''
      const assistantContent = primary === undefined ? undefined : messageContentOf(primary)
      const assistantText = assistantContent === undefined ? '' : extractText(assistantContent)
      const assistantHasText = assistantContent !== undefined
        && assistantEditableRegion(assistantContent) !== undefined
        && assistantText.trim() !== ''
      const assistantHasRegenerableText = assistantCanRegenerateContent(assistantContent)
      let exchange
      if (writable && closed && anchor !== undefined) {
        const key = exchangeKey(sessionId, prompt.seq)
        const candidate = await table.get(key)
        if (candidate?.sessionId === sessionId
          && candidate?.userSeq === prompt.seq
          && candidate?.userMessageId === prompt.messageId
          && candidate?.assistantSeq === anchor.seq
          && candidate?.assistantMessageId === anchor.messageId) {
          exchange = candidate
        }
      }
      // A compacted prompt can disappear while its turn's later steer prompt
      // and closing reply remain visible. That visible steer must not be
      // treated as a new prompt branch; the turn stays matched by its stored
      // reply, but branching operations need the original prompt on-surface.
      const promptUnavailable = exchange === undefined && closed && anchor !== undefined
        && exchangeRecordByClosingAssistant(branchEntries, sessionId, turn, anchor) !== undefined

      const branch1 = exchange === undefined ? undefined : activeBranch1Of(exchange)
      const branch2 = branch1 === undefined ? undefined : activeBranch2Of(branch1)
      const pendingNative = exchange === undefined
        ? pendingNativeByPromptMessageId.get(prompt.messageId)
        : undefined
      const pendingNativePrevious = pendingNative?.plan?.previousExchange
      const pendingNativeBranch1 = pendingNativePrevious !== undefined
        && pendingNativePrevious.sessionId === sessionId
        ? activeBranch1Of(pendingNativePrevious)
        : undefined
      const branch1Info = exchange !== undefined && branch1 !== undefined
        ? { index: branch1IndexOf(exchange) + 1, total: exchange.branch1s.length }
        : pendingNativeBranch1 !== undefined
          ? {
              index: branch1IndexOf(pendingNativePrevious) + 1,
              total: pendingNativePrevious.branch1s.length,
            }
          : undefined
      const promptAttachments = branch1 !== undefined && Array.isArray(branch1.attachments)
        ? branch1.attachments
        : (Array.isArray(promptContent)
          ? promptContent.filter(block => (block?.type === 'image' || block?.type === 'file') && block.attachment !== undefined)
          : [])
      const promptHasAttachments = promptAttachments.length > 0
      const goalPolicy = currentGoalMessagePolicy()
      const goalCaps = goalLocked
        ? goalMessageCapabilities(goalPolicy, goalContext(prompt))
        : ALL_GOAL_CAPABILITIES
      const hidden = exchange === undefined ? false : isActivePairHidden(exchange)
      const hasAnswer = anchor !== undefined
      const continuationContent = primary !== undefined
        ? (branch2?.content ?? assistantContent)
        : (branch2?.content ?? (anchor !== undefined && anchor.virtual !== true ? messageContentOf(anchor) : undefined))
      const canContinue = writable && closed && goalCaps.regenerate && !hidden
        && anchor?.virtual !== true
        && Array.isArray(continuationContent) && continuationContent.length > 0
      const answerVersionCount = exchange !== undefined && branch1 !== undefined
        ? branch1.branch2s.length
        : (hasAnswer ? 1 : 0)
      const unfinished = branch2?.kind === 'unfinished'
        || (closed && primary === undefined && anchor !== undefined)
      const userCanEdit = writable && closed && goalCaps.edit && textBlockCount(promptContent) <= 1
        && (promptHasText || promptHasAttachments) && !promptUnavailable
      messageMap[prompt.messageId] = {
        role: 'user',
        turn,
        createdAt: branch1?.createdAt ?? prompt.event?.time,
        nativeText: promptText,
        text: branch1?.text ?? promptText,
        attachments: promptAttachments,
        canEdit: userCanEdit,
        canHide: writable && closed && goalCaps.hide && !promptUnavailable,
        canDelete: writable && goalCaps.delete && !promptUnavailable,
        canBranch: goalCaps.branch && !promptUnavailable,
        canContinue: primary === undefined && canContinue && !promptUnavailable,
        goalLocked,
        hostActions: primary !== undefined || goalLocked,
        hasAnswer,
        answerVersionCount,
        unfinished,
        hidden,
        hasChildren: branch2 !== undefined && childBranch2Ids.has(branch2.id),
        nonTextBlocks: nonTextCount(promptContent),
        ...(branch1Info === undefined ? {} : { branch1: branch1Info }),
        ...(exchange !== undefined && branch1 !== undefined && branch2 !== undefined
          ? { branch2: { index: branch2IndexOf(branch1) + 1, total: branch1.branch2s.length } }
          : {}),
        ...(primary === undefined && exchange !== undefined && branch2 !== undefined
          ? {
              branch2Id: branch2.id,
              ...(Array.isArray(branch2.gitRefs) ? { gitRefs: structuredClone(branch2.gitRefs) } : {}),
            }
          : {}),
      }

      if (primary !== undefined) {
        const assistantCanEdit = writable && closed
          && (promptText.trim() !== '' || promptHasAttachments) && assistantHasText
        messageMap[primary.messageId] = {
          role: 'assistant',
          turn,
          promptMessageId: prompt.messageId,
          createdAt: branch2?.createdAt ?? primary.event?.time,
          nativeText: assistantText,
          text: branch2?.text ?? assistantText,
          canEdit: assistantCanEdit && goalCaps.edit && !promptUnavailable,
          canRegenerate: assistantCanEdit && assistantHasRegenerableText
            && goalCaps.regenerate && !promptUnavailable,
          canHide: writable && closed && goalCaps.hide && !promptUnavailable,
          canDelete: writable && goalCaps.delete && !promptUnavailable,
          canBranch: goalCaps.branch && !promptUnavailable,
          canContinue: primary !== undefined && canContinue && !promptUnavailable,
          goalLocked,
          hostActions: true,
          hasAnswer: true,
          answerVersionCount,
          unfinished,
          branchKind: branch2?.kind ?? 'original',
          ...(branch1Info === undefined ? {} : { branch1: branch1Info }),
          ...(branch2?.usage === undefined ? {} : { usage: structuredClone(branch2.usage) }),
          hidden,
          hasChildren: branch2 !== undefined && childBranch2Ids.has(branch2.id),
          nonTextBlocks: nonTextCount(assistantContent),
          ...(assistantContent === undefined
            ? {}
            : { content: structuredClone(branch2?.content ?? assistantContent) }),
          ...(Array.isArray(branch2?.imageTexts) ? { imageTexts: [...branch2.imageTexts] } : {}),
          ...(Array.isArray(branch2?.gitRefs) ? { gitRefs: structuredClone(branch2.gitRefs) } : {}),
          ...(exchange !== undefined && branch2 !== undefined ? { branch2Id: branch2.id } : {}),
          ...(exchange !== undefined && branch2 !== undefined
            ? { branch2: { index: branch2IndexOf(branch1) + 1, total: branch1.branch2s.length } }
            : {}),
        }
      }
    }

    noteContinuationFinalizePoll(sessionId)
    return {
      ok: true,
      sessionId,
      busy,
      writable,
      hiddenTurns: hiddenTurns(log.events),
      supersededTurns: supersededTurns(log.events),
      generation: generationView(sessionId),
      messages: messageMap,
    }
  }

  function validatePair({ prompt, closing, closed, item, role, action = 'edit' }) {
    if (item === undefined) {
      throw new HttpError(404, 'not-on-surface', 'This message is no longer on the current model surface.')
    }
    if (!closed) {
      throw new HttpError(409, 'busy', 'This turn has not finished yet. Try again when it is idle.')
    }
    if (prompt === undefined || closing === undefined) {
      throw new HttpError(409, 'not-available', 'This turn does not have a completed question and reply to branch.')
    }
    if (prompt.goalLocked === true) assertGoalActionAllowed(prompt, action)
    if (role === 'user') {
      if (item.role !== 'user' || item.messageId !== prompt.messageId) {
        throw new HttpError(409, 'unsupported', 'Branches can only be created on the human prompt that opens a turn.')
      }
    } else {
      if (item.role !== 'assistant' || item.messageId !== closing.messageId) {
        throw new HttpError(409, 'unsupported', 'Branches can only be created on the final reply of a turn.')
      }
    }
  }

  function contentForRole(item) {
    const content = messageContentOf(item)
    return {
      content,
      text: extractText(content),
      textBlocks: textBlockCount(content),
    }
  }

  /** Whether a reply can be regenerated without reordering protected blocks. */
  function assistantCanRegenerateContent(content) {
    if (!Array.isArray(content) || extractText(content).trim() === '') return false
    if (textBlockCount(content) === 1) return true
    return content.some(block => block?.type === 'image')
      && assistantEditableRegion(content) !== undefined
  }

  /**
   * Replace a regenerated answer while keeping the editable-region invariant.
   * A single text block is updated in place (preserving surrounding blocks);
   * a reply split by inserted images has its whole text/image region replaced
   * by the new reply text.
   */
  function regeneratedAssistantContent(content, text) {
    if (assistantEditableRegion(content) === undefined) return undefined
    if (textBlockCount(content) <= 1) return replaceTextContent(content, text)
    return replaceAssistantEditableBlocks(content, [{ type: 'text', text }])
  }

  function exchangeRecordByClosingAssistant(entries, sessionId, turn, closing) {
    if (closing === undefined || closing === null) return undefined
    for (const entry of entries) {
      const record = entry?.record ?? entry
      if (record?.sessionId !== sessionId || record.turn !== turn) continue
      if (record.assistantSeq === closing.seq && record.assistantMessageId === closing.messageId) {
        return record
      }
    }
    return undefined
  }

  async function exchangeForPair({ table, sessionId, prompt, closing }) {
    const key = exchangeKey(sessionId, prompt.seq)
    const raw = await table.get(key)
    if (raw?.sessionId === sessionId
      && raw?.userSeq === prompt.seq
      && raw?.userMessageId === prompt.messageId
      && raw?.assistantSeq === closing.seq
      && raw?.assistantMessageId === closing.messageId) {
      return { key, previous: raw }
    }
    // DSH compaction can remove a turn's original prompt while leaving a later
    // steer message (and the final reply) on the surface. Never turn that
    // compacted prompt into a second exchange for the reply; callers need to
    // restore the original turn from the branch tree instead.
    if (exchangeRecordByClosingAssistant(
      exchangeEntriesForSession(table, sessionId), sessionId, prompt.turn, closing,
    ) !== undefined) {
      throw new HttpError(
        409,
        'not-on-surface',
        'The original prompt for this turn is no longer on the current model surface.',
      )
    }
    return { key, previous: undefined }
  }

  function newExchange({
    key, sessionId, prompt, closing, userText, assistantText, assistantContent,
    branch2Kind = 'original', parentBranch2Id = null, usage,
  }) {
    const now = Date.now()
    return createExchangeRecord({
      id: key,
      sessionId,
      turn: prompt.turn,
      userSeq: prompt.seq,
      userMessageId: prompt.messageId,
      assistantSeq: closing.seq,
      assistantMessageId: closing.messageId,
      userText,
      assistantText,
      assistantContent,
      branch2Kind,
      branch1Id: randomUUID(),
      branch2Id: randomUUID(),
      parentBranch2Id,
      ...(usage === undefined ? {} : { usage }),
      userTime: prompt.event?.time,
      assistantTime: closing.event?.time,
      now,
    })
  }

  function activeBranch2IdOf(exchange) {
    const branch1 = activeBranch1Of(exchange)
    return branch1 === undefined ? undefined : activeBranch2Of(branch1)?.id
  }

  function moveNewBranch2IntoOldSlot(record, oldBranch2Id, newBranch2Id, now = Date.now()) {
    const next = structuredClone(record)
    const branch1 = next.branch1s.find(entry => entry.branch2s.some(branch2 => branch2.id === oldBranch2Id))
    if (branch1 === undefined) {
      throw new HttpError(409, 'target-gone', 'The original reply version disappeared while it was being overwritten.')
    }
    const oldIndex = branch1.branch2s.findIndex(branch2 => branch2.id === oldBranch2Id)
    const newBranch = branch1.branch2s.find(branch2 => branch2.id === newBranch2Id)
    if (newBranch === undefined) {
      throw new HttpError(409, 'target-gone', 'The replacement reply version disappeared while it was being saved.')
    }
    const remaining = branch1.branch2s.filter(branch2 => (
      branch2.id !== oldBranch2Id && branch2.id !== newBranch2Id
    ))
    remaining.splice(Math.min(oldIndex, remaining.length), 0, newBranch)
    branch1.branch2s = remaining
    branch1.activeBranch2Id = newBranch2Id
    next.hiddenPairs = hiddenPairsOf(next).filter(pair => pair.branch2Id !== oldBranch2Id)
    next.updatedAt = now
    return parseExchangeRecord(next)
  }

  async function reparentBranch2Children(table, sessionId, oldBranch2Id, newBranch2Id) {
    for (const entry of exchangeEntriesForSession(table, sessionId)) {
      if (entry.record.parentBranch2Id !== oldBranch2Id) continue
      await table.put(entry.key, parseExchangeRecord({
        ...entry.record,
        parentBranch2Id: newBranch2Id,
        updatedAt: Date.now(),
      }))
    }
  }

  function childExchangeOf(entries, branch2Id) {
    let found
    for (const entry of entries) {
      if (entry.record.parentBranch2Id !== branch2Id) continue
      if (found !== undefined) {
        throw new HttpError(409, 'tree-inconsistent', 'More than one turn is attached to the same branch.')
      }
      found = entry
    }
    return found
  }

  function exchangeEntriesForSession(table, sessionId) {
    const entries = []
    for (const [key, record] of table.entries()) {
      if (record?.sessionId === sessionId) entries.push({ key, record })
    }
    return entries
  }

  function exchangeSubtreeEntries(entries, roots) {
    const byParent = new Map()
    for (const entry of entries) {
      const parent = entry.record.parentBranch2Id
      if (typeof parent !== 'string') continue
      const list = byParent.get(parent)
      if (list === undefined) byParent.set(parent, [entry])
      else list.push(entry)
    }
    const subtree = []
    const seen = new Set()
    const queue = [...roots]
    while (queue.length > 0) {
      const entry = queue.pop()
      if (entry === undefined || seen.has(entry.key)) continue
      seen.add(entry.key)
      subtree.push(entry)
      for (const branch1 of entry.record.branch1s) {
        for (const branch2 of branch1.branch2s) {
          for (const child of byParent.get(branch2.id) ?? []) queue.push(child)
        }
      }
    }
    return subtree
  }

  /**
   * Make the current surface a persistence-backed tree. Completed turns that
   * predate the tree get their linear order as parent links; older branch
   * records are attached along the currently visible path.
   */
  async function ensureTreeLocked({
    sessionId, table, index, messages, repair = false, lineageAnchors = false,
  }) {
    const entries = exchangeEntriesForSession(table, sessionId)
    const byKey = new Map(entries.map(entry => [entry.key, entry]))
    const updates = new Map()
    const seenTurns = new Set()
    let previousRecord
    const recordForVisibleAssistant = (message) => {
      for (const entry of byKey.values()) {
        const record = entry.record
        if (record.turn !== message.turn) continue
        const active = activeBranch2Of(activeBranch1Of(record))
        if (active?.messageId === message.messageId) return record
      }
      return undefined
    }
    // Compaction can remove the prompt of the last visible turn while keeping
    // its reply. A new human prompt after that compaction still continues from
    // that reply, not from a new root.
    for (const message of messages) {
      if (message.role === 'user') break
      if (message.role !== 'assistant') continue
      const record = recordForVisibleAssistant(message)
      if (record !== undefined) previousRecord = record
    }
    for (const prompt of messages) {
      if (prompt.role !== 'user' || seenTurns.has(prompt.turn)) continue
      seenTurns.add(prompt.turn)
      const bracket = bracketFor(index, prompt.seq, prompt.turn)
      if (bracket?.endSeq === undefined) continue
      const closing = answerAnchorOfTurn(messages, prompt.turn, index)
      if (closing === undefined) continue
      const primary = closingAssistantOfTurn(messages, prompt.turn)
      const endKind = index.bySeq.get(bracket.endSeq)?.data?.reason?.kind
      const branch2Kind = primary === undefined
        || endKind === 'aborted' || endKind === 'error' || endKind === 'interrupted'
        ? 'unfinished'
        : 'original'
      const key = exchangeKey(sessionId, prompt.seq)
      const existing = byKey.get(key)
      let record = existing?.record?.sessionId === sessionId
        && existing.record.userSeq === prompt.seq
        && existing.record.userMessageId === prompt.messageId
        && existing.record.assistantSeq === closing.seq
        && existing.record.assistantMessageId === closing.messageId
        ? existing.record
        : undefined
      if (record === undefined) {
        // Compaction may remove the prompt event while preserving a later
        // steer message and the closing reply. Keep the turn owned by its
        // existing reply-bearing exchange instead of creating a second root.
        record = exchangeRecordByClosingAssistant(
          [...byKey.values()], sessionId, prompt.turn, closing,
        )
      }
      // A compacted Session can start its visible surface in the middle of a
      // previously recorded path. In that case the first message is not a new
      // root: keep the ownership it already has in the tree instead of
      // demanding parentBranch2Id === null and aborting the whole refresh.
      const expectedParent = previousRecord === undefined
        ? record?.parentBranch2Id ?? null
        : activeBranch2IdOf(previousRecord) ?? null
      const reparentAllowed = repair === true
      if (record === undefined) {
        const usage = primary === undefined ? undefined : await turnUsageSummary(ctx, index, prompt.turn)
        record = newExchange({
          key,
          sessionId,
          prompt,
          closing,
          userText: contentForRole(prompt).text,
          assistantText: contentForRole(closing).text,
          assistantContent: contentForRole(closing).content,
          branch2Kind,
          parentBranch2Id: expectedParent,
          usage,
        })
        byKey.set(key, { key, record })
        updates.set(key, record)
      } else if (record.version !== EXCHANGE_VERSION) {
        if (reparentAllowed) {
          record = parseExchangeRecord({
            ...record,
            version: EXCHANGE_VERSION,
            parentBranch2Id: expectedParent,
            hiddenPairs: hiddenPairsOf(record),
          })
          byKey.set(key, { key, record })
          updates.set(key, record)
        }
      } else if (record.parentBranch2Id !== expectedParent) {
        if (!reparentAllowed) {
          throw new HttpError(409, 'tree-inconsistent', 'The visible conversation does not match its saved branch ownership.')
        }
        record = parseExchangeRecord({ ...record, parentBranch2Id: expectedParent })
        byKey.set(key, { key, record })
        updates.set(key, record)
      }
      if (primary !== undefined && repair === true) {
        const active1 = activeBranch1Of(record)
        const active2 = activeBranch2Of(active1)
        const closingContent = contentForRole(closing).content
        if (active2 !== undefined && active2.content === undefined
          && active2.text === contentForRole(closing).text) {
          // Older records only stored the rendered answer text. Materialize the
          // complete block snapshot for the currently visible version so later
          // switches can preserve its formatting and non-text blocks too.
          const withContent = structuredClone(record)
          activeBranch2Of(activeBranch1Of(withContent)).content = structuredClone(closingContent)
          record = parseExchangeRecord(withContent)
          byKey.set(key, { key, record })
          updates.set(key, record)
        }
        if (active2 !== undefined && active2.usage === undefined
          && (active2.kind === 'original' || active2.kind === 'regenerate' || active2.kind === 'copy')) {
          const usage = await turnUsageSummary(ctx, index, prompt.turn)
          if (usage !== undefined) {
            const withUsage = structuredClone(record)
            activeBranch2Of(activeBranch1Of(withUsage)).usage = usage
            record = parseExchangeRecord(withUsage)
            byKey.set(key, { key, record })
            updates.set(key, record)
          }
        }
      }

      previousRecord = record
    }
    const attachedByParent = new Map()
    for (const entry of byKey.values()) {
      const parent = entry.record.parentBranch2Id
      if (parent === null || parent === undefined) continue
      const attached = attachedByParent.get(parent)
      if (attached === undefined) attachedByParent.set(parent, entry)
      else throw new HttpError(409, 'tree-inconsistent', 'More than one turn is attached to the same branch.')
    }
    for (const [key, record] of updates) await table.put(key, record)
    await syncLineageBranchState({
      sessionId,
      events: [...index.bySeq.values()],
      table,
      allowAnchors: lineageAnchors,
    })
    return {
      entries: [...byKey.values()],
      records: [...byKey.values()].map(entry => entry.record),
      changed: updates.size > 0,
    }
  }

  /**
   * After a branch selection or a new branch version at `target`, replace the
   * visible descendant path with the path owned by the newly active branch.
   * Descendants of the old branch stay in the raw log and in the tree; they are
   * only replaced out of the surface.
   */
  async function syncDescendantsLocked({
    sessionId, agent, table, target, now = Date.now(), detached = false, detachedTargetBranch2Id = null,
  }) {
    const log = await readLog(ctx, sessionId)
    const events = [...log.events]
    const nodes = surfaceNodesFor(ctx, sessionId, events)
    const index = indexEvents(events)
    const messages = surfaceMessages(nodes, index)
    const prompt = messages.find(item => (
      item.role === 'user'
      && item.seq === target.userSeq
      && item.messageId === target.userMessageId
    ))
    const answer = prompt === undefined ? undefined : answerAnchorOfTurn(messages, prompt.turn, index)
    if (!detached && (prompt === undefined || answer === undefined)) {
      throw new HttpError(409, 'target-gone', 'The branch target is no longer the completed reply on the surface.')
    }
    let replacedSurface
    if (detached) {
      const conversationStart = nodes.findIndex((seq) => {
        const event = index.bySeq.get(seq)
        return event?.type === 'user/message'
          || event?.type === 'assistant/message'
          || event?.type === 'tool/result'
      })
      replacedSurface = conversationStart < 0 ? [] : nodes.slice(conversationStart)
      if (replacedSurface.length === 0) {
        throw new HttpError(409, 'not-available', 'The current conversation has no surface to replace.')
      }
    } else {
      const promptPosition = nodes.indexOf(prompt.seq)
      if (promptPosition < 0) throw new HttpError(409, 'not-on-surface', 'The branch target is no longer on the surface.')
      replacedSurface = nodes.slice(promptPosition)
    }

    const entries = exchangeEntriesForSession(table, sessionId)
    if (!entries.some(entry => entry.record.id === target.id)) {
      entries.push({ key: target.id, record: target })
    }
    const chain = [target]
    const seen = new Set([target.id])
    let current = target
    while (true) {
      const branch2 = activeBranch2Of(activeBranch1Of(current))
      if (branch2 === undefined) break
      const child = childExchangeOf(entries, branch2.id)
      if (child === undefined) break
      if (seen.has(child.record.id)) {
        throw new HttpError(409, 'tree-inconsistent', 'The branch tree contains a cycle.')
      }
      seen.add(child.record.id)
      chain.push(child.record)
      current = child.record
    }
    // A reply keeps its stable host message id across every replay copy.
    // Later compaction or history paging can surface an older copy again even
    // when it is outside the current replacement range, so mask every raw turn
    // that still carries one of the replayed replies. The new copies are
    // appended with higher turn numbers after this extraction.
    const replayReplyMessageIds = new Set()
    for (const record of chain) {
      const branch2 = activeBranch2Of(activeBranch1Of(record))
      if (branch2 !== undefined) replayReplyMessageIds.add(branch2MessageId(branch2))
    }
    const replayCopyTurns = new Set()
    if (replayReplyMessageIds.size > 0) {
      for (const event of events) {
        if (event.type !== 'assistant/message'
          || !replayReplyMessageIds.has(event.data?.message?.id)) continue
        const copyTurn = index.turnOf.get(event.seq)
        if (Number.isInteger(copyTurn) && copyTurn > 0) replayCopyTurns.add(copyTurn)
      }
    }
    const surfaceTurns = new Set()
    for (const seq of nodes) {
      const turn = index.turnOf.get(seq)
      if (Number.isInteger(turn) && turn > 0) surfaceTurns.add(turn)
    }
    const replacedTurns = [...new Set(replacedSurface
      .map(seq => index.turnOf.get(seq))
      .filter(turn => typeof turn === 'number' && turn > 0))]
    const maskedTurns = [...new Set([
      ...(detached ? replacedTurns : replacedTurns.filter(turn => turn !== target.turn)),
      ...[...replayCopyTurns].filter(turn => (
        !surfaceTurns.has(turn) && !replacedTurns.includes(turn) && (detached || turn !== target.turn)
      )),
    ])]
    const superseded = !detached && replacedTurns.includes(target.turn) ? [target.turn] : []
    const operationId = randomUUID()
    const targetBranch1 = activeBranch1Of(target)
    const targetBranch2 = targetBranch1 === undefined ? undefined : activeBranch2Of(targetBranch1)
    const targetTemplate = detached && targetBranch2 !== undefined
      ? originalBranchTemplate(events, index, targetBranch2)
      : undefined
    const carrier = pathSwitchCarrier({
      id: randomUUID(),
      operationId,
      targetPromptSeq: detached ? targetTemplate?.userSeq ?? target.userSeq : target.userSeq,
      targetAssistantSeq: detached ? targetTemplate?.assistantSeq ?? target.assistantSeq : answer.seq,
      targetTurn: target.turn,
      maskedTurns,
      supersededTurns: superseded,
    })

    const sourceSeqs = []
    const sourceTurns = []
    const sourceMeta = []
    const seenTurns = new Set()
    const bySeq = index.bySeq
    const messageEvents = lineageMessageEvents(events)
    const readableAnswer = (branch2) => Array.isArray(branch2.content)
      ? branch2.content.length > 0
      : typeof branch2.text === 'string' && branch2.text.trim() !== ''
    for (const record of chain) {
      const branch1 = activeBranch1Of(record)
      const branch2 = activeBranch2Of(branch1)
      if (branch1 === undefined || branch2 === undefined) {
        if (detached) break
        throw new HttpError(409, 'tree-inconsistent', 'A replayed turn has no active version.')
      }
      const template = originalBranchTemplate(events, index, branch2)
      let sourceTurn = template?.sourceTurn
      let userSeq = template?.userSeq
      let assistantSeq = template?.assistantSeq
      let virtual = false
      if (template === undefined) {
        // A legacy or repaired reply can carry its text in a lineage content
        // anchor without a raw assistant/message event. Replay the prompt turn
        // and synthesize the answer from that stored content, the same way a
        // virtual unfinished version is replayed.
        const promptEvent = messageEvents.users.get(branch1.messageId)
          ?? (bySeq.get(record.userSeq)?.type === 'user/message' ? bySeq.get(record.userSeq) : undefined)
        const promptTurn = promptEvent === undefined ? undefined : index.turnOf.get(promptEvent.seq)
        const bracketEnd = promptEvent !== undefined && typeof promptTurn === 'number'
          ? bracketFor(index, promptEvent.seq, promptTurn)?.endSeq
          : undefined
        const canSynthesize = readableAnswer(branch2)
          || (!detached && isVirtualAnswerMessageId(record.assistantMessageId))
        if (!canSynthesize || promptEvent === undefined
          || typeof promptTurn !== 'number' || typeof bracketEnd !== 'number') {
          if (detached) break
          throw new HttpError(409, 'tree-inconsistent', 'A descendant turn has no usable source events.')
        }
        sourceTurn = promptTurn
        userSeq = promptEvent.seq
        assistantSeq = bracketEnd
        virtual = true
      }
      const promptEvent = bySeq.get(userSeq)
      const assistantTurn = virtual ? sourceTurn : index.turnOf.get(assistantSeq)
      const assistantEvent = virtual ? undefined : bySeq.get(assistantSeq)
      if (typeof sourceTurn !== 'number' || userSeq === undefined || assistantSeq === undefined
        || promptEvent?.type !== 'user/message'
        || (!virtual && (assistantTurn !== sourceTurn || assistantEvent?.type !== 'assistant/message'))) {
        if (detached) break
        throw new HttpError(409, 'tree-inconsistent', 'A descendant turn has no usable source events.')
      }
      if (virtual && bracketFor(index, userSeq, sourceTurn)?.endSeq !== assistantSeq) {
        if (detached) break
        throw new HttpError(409, 'tree-inconsistent', 'A descendant turn has no usable source events.')
      }
      if (seenTurns.has(sourceTurn)) {
        if (detached) break
        throw new HttpError(409, 'tree-inconsistent', 'Two descendant turns share one physical log turn.')
      }
      const seeded = []
      for (const event of events) {
        if (index.turnOf.get(event.seq) !== sourceTurn) continue
        if (isPluginCarrier(event)) continue
        if (virtual) {
          if (event.type !== 'user/message') continue
        } else if (event.type !== 'user/message'
          && event.type !== 'assistant/message'
          && event.type !== 'tool/result') continue
        seeded.push(event.seq)
      }
      if (!seeded.includes(userSeq) || (!virtual && !seeded.includes(assistantSeq))) {
        if (detached) break
        throw new HttpError(409, 'tree-inconsistent', 'A descendant turn is missing its prompt or reply source.')
      }
      seenTurns.add(sourceTurn)
      sourceTurns.push(sourceTurn)
      sourceSeqs.push(...seeded)
      sourceMeta.push({ record, branch1, branch2, sourceTurn, userSeq, assistantSeq, virtual })
    }
    if (detached) {
      const targetIncluded = detachedTargetBranch2Id !== null
        && sourceMeta.some(item => item.branch2.id === detachedTargetBranch2Id)
      if (!targetIncluded) {
        sourceSeqs.length = 0
        sourceTurns.length = 0
        sourceMeta.length = 0
      }
    }

    const carrierIntent = {
      surfaceOp: {
        op: 'replace',
        startSeq: replacedSurface[0],
        endSeq: replacedSurface[replacedSurface.length - 1],
      },
      sourceEventSeqs: replacedSurface,
    }
    const carrierReplacement = prepareSurfaceReplacement(agent, carrierIntent)
    const baseTurn = lastTurnOf(events) + 1
    const startSeq = nextSeqOf(events) + 1 + (carrierReplacement.claim === undefined ? 0 : 1)
    const writes = buildReplayWrites({
      events,
      plan: { shadowed: sourceSeqs, promptSeq: -1, turn: 0 },
      promptCopied: true,
      baseTurn,
      startSeq,
      operationId,
      turnOrder: sourceTurns,
    })
    const replaceWriteText = (write, text) => {
      const content = write.type === 'assistant/message'
        ? write.data.message?.content
        : write.data?.content
      if (!Array.isArray(content) || extractText(content) === text) return
      const next = replaceTextContent(content, text)
      if (write.type === 'assistant/message') {
        write.data = { ...write.data, message: { ...write.data.message, content: next } }
      } else {
        write.data = { ...write.data, content: next }
      }
    }
    const replacePromptWrite = (write, branch1) => {
      if (!Array.isArray(branch1.attachments)) {
        replaceWriteText(write, branch1.text)
        return
      }
      const content = structuredClone(branch1.attachments)
      if (branch1.text.trim() !== '') content.push({ type: 'text', text: branch1.text })
      write.data = { ...write.data, content }
    }
    const replaceAnswerWrite = (write, branch2) => {
      if (Array.isArray(branch2.content)) {
        write.data = {
          ...write.data,
          message: { ...write.data.message, content: structuredClone(branch2.content) },
        }
        return
      }
      replaceWriteText(write, branch2.text)
    }
    for (const { record, branch1, branch2, userSeq, assistantSeq, virtual } of sourceMeta) {
      const promptWrite = writes.find(write => write.type === 'user/message' && write.replayOf === userSeq)
      if (promptWrite === undefined) {
        throw new HttpError(409, 'tree-inconsistent', 'A replayed turn is missing its prompt write.')
      }
      // DSH's conversation reader keys an input-message context by its data.id
      // for the whole session. Reusing a prompt id from a hidden replay would
      // merge the new user bubble into that old context (and make it vanish),
      // so every prompt replay keeps the fresh UUID assigned by
      // buildReplayWrites. The active branch1 records that new id below.
      replacePromptWrite(promptWrite, branch1)
      if (virtual) {
        if (branch2.text.trim() === '') continue
        const promptWriteIndex = writes.indexOf(promptWrite)
        let stepStart
        for (let index = promptWriteIndex - 1; index >= 0; index -= 1) {
          if (writes[index].type === 'step/end') break
          if (writes[index].type === 'step/start') {
            stepStart = writes[index]
            break
          }
        }
        if (stepStart === undefined) {
          throw new HttpError(409, 'tree-inconsistent', 'A text-only unfinished turn needs a step before it can be materialized.')
        }
        const stepEndIndex = writes.findIndex((write, index) => (
          index > promptWriteIndex
          && write.type === 'step/end'
          && write.data.turn === stepStart.data.turn
          && write.data.step === stepStart.data.step
        ))
        if (stepEndIndex < 0) {
          throw new HttpError(409, 'tree-inconsistent', 'A text-only unfinished turn has no step end to receive its answer.')
        }
        const selection = sourceSelection(ctx, agent, events) ?? { provider: 'chatlike', model: 'chatlike' }
        const sample = messageUsageFromSummary(branch2.usage)
        writes.splice(stepEndIndex, 0, {
          type: 'assistant/message',
          surfaceOp: 'append',
          data: {
            turn: stepStart.data.turn,
            step: stepStart.data.step,
            message: {
              id: branch2MessageId(branch2),
              role: 'assistant',
              content: Array.isArray(branch2.content)
                ? structuredClone(branch2.content)
                : [{ type: 'text', text: branch2.text }],
              source: { kind: 'model', provider: selection.provider, model: selection.model },
            },
            stream: [],
            ...(sample === undefined ? {} : { usage: sample }),
          },
          replayOf: assistantSeq,
        })
        const turnEnd = writes.find(write => (
          write.type === 'turn/end' && write.data.turn === stepStart.data.turn
        ))
        if (turnEnd !== undefined) turnEnd.data = { turn: turnEnd.data.turn, reason: { kind: 'completed' } }
        continue
      }
      const answerWrite = writes.find(write => write.type === 'assistant/message' && write.replayOf === assistantSeq)
      if (answerWrite === undefined) {
        throw new HttpError(409, 'tree-inconsistent', 'A replayed turn is missing its reply write.')
      }
      const message = answerWrite.data.message
      if (branch2.kind === 'unfinished') answerWrite.data.interrupted = true
      else delete answerWrite.data.interrupted
      answerWrite.data = {
        ...answerWrite.data,
        message: { ...message, id: branch2MessageId(branch2) },
      }
      replaceAnswerWrite(answerWrite, branch2)
    }
    applyReplayUsage(writes, index, sourceMeta)
    const copiedSources = new Set(writes
      .filter(write => typeof write.replayOf === 'number')
      .map(write => write.replayOf))
    for (const source of sourceMeta) {
      if (!copiedSources.has(source.userSeq)
        || (!source.virtual && !copiedSources.has(source.assistantSeq))) {
        throw new HttpError(409, 'tree-inconsistent', 'A descendant turn could not be replayed.')
      }
    }

    let carrierClaimEvent
    let carrierEvent
    try {
      const applied = appendPreparedSurfaceReplacement(
        agent, 'user/message', carrier, carrierIntent, carrierReplacement,
      )
      carrierClaimEvent = applied.claim
      carrierEvent = applied.replacement
      if (carrierReplacement.claim !== undefined && applied.claim === undefined) {
        // The claim could not be recorded; replay predictions included its seq.
        shiftReplaySourceSeqs(writes, startSeq, -1)
      }
    } catch (error) {
      throw new HttpError(503, 'branch-record-failed', `The session refused the path switch: ${errorText(error)}`)
    }
    const appended = writes.length > 0 ? appendReplayWrites(agent.session, writes) : []
    const allEvents = [
      ...events,
      ...(carrierClaimEvent === undefined ? [] : [carrierClaimEvent]),
      ...(carrierEvent === undefined ? [] : [carrierEvent]),
      ...appended.map(item => item.event),
    ]
    const finalIndex = indexEvents(allEvents)
    const replayMap = appendedMessages(finalIndex, appended)
    const finalNodes = surfaceNodesFor(ctx, sessionId, allEvents)
    const finalMessages = surfaceMessages(finalNodes, finalIndex)
    const migrated = []
    if (chain.length > 0) {
      const plannedKeys = new Map()
      for (const { record, userSeq, assistantSeq, virtual } of sourceMeta) {
        const newPrompt = replayMap.get(userSeq)
        let newClosing = replayMap.get(assistantSeq)
        if (newPrompt?.role !== 'user') {
          throw new HttpError(409, 'tree-inconsistent', 'A descendant turn replay did not produce its anchors.')
        }
        if (virtual) {
          newClosing = answerAnchorOfTurn(finalMessages, newPrompt.turn, finalIndex)
          if (newClosing === undefined) {
            throw new HttpError(409, 'tree-inconsistent', 'A descendant turn replay did not produce an unfinished anchor.')
          }
        } else if (newClosing?.role !== 'assistant') {
          throw new HttpError(409, 'tree-inconsistent', 'A descendant turn replay did not produce its anchors.')
        }
        const newKey = exchangeKey(sessionId, newPrompt.seq)
        if (plannedKeys.has(newKey)) {
          throw new HttpError(409, 'tree-inconsistent', 'Two descendant turns would share one replay anchor.')
        }
        if (entries.some(entry => entry.key === newKey && !seen.has(entry.record.id))) {
          throw new HttpError(409, 'tree-inconsistent', 'A descendant replay anchor already belongs to another turn.')
        }
        const rebased = reanchorExchange(record, newKey, newPrompt, newClosing, now)
        plannedKeys.set(newKey, rebased)
        migrated.push({ oldKey: record.id, record: rebased })
      }
      await appendRecordProjections(
        agent.session,
        migrated.map(entry => entry.record),
        finalNodes,
        finalIndex,
      )
      for (const { record } of migrated) await table.put(record.id, record)
      for (const { oldKey, record } of migrated) {
        if (oldKey === record.id) continue
        try {
          await table.delete(oldKey)
        } catch (error) {
          logWarn(ctx, `[${PLUGIN_ID}] could not retire hidden exchange "${oldKey}": ${errorText(error)}`)
        }
      }
      const sync = syncAgentTurn(agent, maxWriteTurn(writes))
      if (sync === 'unavailable') {
        logWarn(ctx, `[${PLUGIN_ID}] could not re-point the agent loop after a branch-path replay.`)
      }
    }

    await syncLineageBranchState({ sessionId, events: allEvents, table })

    let warnings = []
    if (typeof runtime.flush === 'function') {
      const flushed = await runtime.flush(agent.session)
      if (!flushed.flushed) {
        warnings = ['branch-flush-failed']
        logWarn(ctx, `${flushed.warning ?? 'The branch path switch could not be flushed.'}`)
      }
    } else {
      warnings = ['branch-flush-failed']
    }
    return {
      warnings,
      changed: true,
      maskedTurns,
      migrated,
      target: migrated.find(entry => entry.oldKey === target.id)?.record,
    }
  }

  function projectionTargets(exchange) {
    const branch1 = activeBranch1Of(exchange)
    const branch2 = activeBranch2Of(branch1)
    const targets = [{ seq: exchange.userSeq, messageId: exchange.userMessageId, text: branch1.text }]
    if (!isVirtualAnswerMessageId(exchange.assistantMessageId)) {
      targets.push({ seq: exchange.assistantSeq, messageId: exchange.assistantMessageId, text: branch2.text })
    }
    return targets
  }

  function hiddenTargetsOrThrow(nodes, index, exchange) {
    try {
      const targets = visibilityTargetsForExchange(nodes, index, exchange)
      if (targets.length === 0) throw new Error('this turn has no model-visible messages')
      return targets
    } catch (error) {
      throw new HttpError(409, 'tree-inconsistent', `Cannot locate the hidden turn in the session surface: ${errorText(error)}`)
    }
  }

  /**
   * Project the active texts of records whose selected version pair is
   * visible, and empty stand-ins for records whose selected version pair is
   * hidden. A copied record receives a fresh surface, so it never needs a show
   * record here.
   */
  async function appendRecordProjections(session, records, nodes, index) {
    const visible = records.filter(record => !isActivePairHidden(record))
    if (visible.length > 0) {
      await runtime.appendVariant(session, buildVariantRecordData(visible.flatMap(projectionTargets)))
    }
    const hidden = records.filter(record => isActivePairHidden(record))
    if (hidden.length > 0) {
      const targets = hidden.flatMap(record => hiddenTargetsOrThrow(nodes, index, record))
      await runtime.appendVariant(session, buildVisibilityRecordData('hide', targets))
    }
  }

  function nativeTargets({ prompt, closing, promptText, assistantText }) {
    return [
      { seq: prompt.seq, messageId: prompt.messageId, text: promptText },
      { seq: closing.seq, messageId: closing.messageId, text: assistantText },
    ]
  }

  async function commitExchange({
    session, table, key, previous, next, prompt, closing, promptText, assistantText, nodes, index,
  }) {
    let warnings = []
    const previousHidden = previous !== undefined && isActivePairHidden(previous)
    const nextHidden = isActivePairHidden(next)
    const show = previousHidden && !nextHidden
    const hide = !previousHidden && nextHidden
    const targets = show || hide ? hiddenTargetsOrThrow(nodes, index, next) : undefined
    try {
      if (show) {
        await runtime.appendVariant(session, buildVisibilityRecordData('show', targets))
      }
      if (hide) {
        await runtime.appendVariant(session, buildVisibilityRecordData('hide', targets))
      }
      if (!nextHidden) {
        await runtime.appendVariant(session, buildVariantRecordData(projectionTargets(next)))
      }
    } catch (error) {
      throw new HttpError(503, 'branch-record-failed', `Cannot record the active branch in the session log: ${errorText(error)}`)
    }
    try {
      await table.put(key, next)
    } catch (error) {
      try {
        if (previousHidden && !nextHidden) {
          const previousTargets = hiddenTargetsOrThrow(nodes, index, previous)
          await runtime.appendVariant(session, buildVisibilityRecordData('hide', previousTargets))
        } else if (!previousHidden && nextHidden) {
          const previousTargets = hiddenTargetsOrThrow(nodes, index, previous ?? next)
          await runtime.appendVariant(session, buildVisibilityRecordData('show', previousTargets))
          const correction = previous !== undefined
            ? projectionTargets(previous)
            : nativeTargets({ prompt, closing, promptText, assistantText })
          await runtime.appendVariant(session, buildVariantRecordData(correction))
        } else if (!nextHidden) {
          const correction = previous !== undefined
            ? projectionTargets(previous)
            : nativeTargets({ prompt, closing, promptText, assistantText })
          await runtime.appendVariant(session, buildVariantRecordData(correction))
        }
      } catch (correctionError) {
        logWarn(ctx, `[${PLUGIN_ID}] could not restore the previous active text after a storage failure: ${errorText(correctionError)}`)
      }
      throw new HttpError(503, 'branch-store-failed', `Cannot save the branch tree: ${errorText(error)}`)
    }
    if (typeof runtime.flush === 'function') {
      const flushed = await runtime.flush(session)
      if (!flushed.flushed) {
        warnings = ['branch-flush-failed']
        logWarn(ctx, `${flushed.warning ?? 'The branch record could not be flushed.'}`)
      }
    } else {
      warnings = ['branch-flush-failed']
    }
    return warnings
  }

  function nativeError(code, message) {
    const error = new Error(message)
    error.code = code
    return error
  }

  function messageItemFromEvent(index, event) {
    if (event?.type === 'user/message') {
      const turn = index.turnOf.get(event.seq)
      if (typeof event.data?.id !== 'string' || typeof turn !== 'number') return undefined
      return { messageId: event.data.id, role: 'user', turn, seq: event.seq, event }
    }
    if (event?.type === 'assistant/message') {
      const messageId = event.data?.message?.id
      const turn = typeof event.data?.turn === 'number' ? event.data.turn : index.turnOf.get(event.seq)
      if (typeof messageId !== 'string' || typeof turn !== 'number') return undefined
      return { messageId, role: 'assistant', turn, seq: event.seq, event }
    }
    return undefined
  }

  /**
   * Rebuild a prompt for the official native path. Newly edited question
   * versions carry their own durable attachment list; older versions keep the
   * original prompt's attachment order. File attachments get a fresh upload
   * receipt, because the native prompt API accepts durable images by value but
   * files only through an upload receipt.
   */
  async function nativePromptContent(promptEvent, branch1Text, sessionId, explicitAttachments) {
    if (branch1Text.trim() === '' && !(Array.isArray(explicitAttachments) && explicitAttachments.length > 0)) return undefined
    const attachments = ctx.get('attachments')
    if (Array.isArray(explicitAttachments)) {
      const parts = []
      for (const block of explicitAttachments) {
        if (block?.type === 'image') {
          const ref = block.attachment
          if (ref === undefined || typeof attachments?.readImage !== 'function') {
            throw new HttpError(409, 'attachment-failed', 'The edited message image could not be read for regeneration.')
          }
          try {
            const stored = await attachments.readImage(ref)
            parts.push({
              type: 'image',
              mediaType: ref.mediaType,
              data: Buffer.from(stored.data).toString('base64'),
              ...(ref.name === undefined ? {} : { name: ref.name }),
            })
          } catch (error) {
            logWarn(ctx, `[${PLUGIN_ID}] could not re-admit an edited prompt image for native regeneration: ${errorText(error)}`)
            throw new HttpError(409, 'attachment-failed', 'The edited message image could not be read for regeneration.')
          }
          continue
        }
        if (block?.type === 'file') {
          const ref = block.attachment
          const uploads = ctx.get('fileUploads')
          if (ref === undefined || typeof attachments?.readFileStream !== 'function'
            || typeof uploads?.uploadStream !== 'function') {
            throw new HttpError(409, 'attachment-failed', 'The edited message file could not be re-uploaded for regeneration.')
          }
          try {
            const uploaded = await uploads.uploadStream({
              sessionId,
              name: ref.name,
              data: attachments.readFileStream(ref),
            })
            if (typeof uploaded?.receiptId !== 'string') {
              throw new Error('file upload returned no receipt')
            }
            parts.push({ type: 'file', receiptId: uploaded.receiptId })
          } catch (error) {
            logWarn(ctx, `[${PLUGIN_ID}] could not re-upload an edited prompt file for native regeneration: ${errorText(error)}`)
            throw new HttpError(409, 'attachment-failed', 'The edited message file could not be re-uploaded for regeneration.')
          }
          continue
        }
        throw new HttpError(409, 'attachment-failed', 'The edited message has an unsupported attachment block.')
      }
      if (branch1Text.trim() !== '') parts.push({ type: 'text', text: branch1Text })
      return parts
    }
    const content = promptEvent?.data?.content
    if (!Array.isArray(content)) return undefined
    if (!content.every(block => block?.type === 'text' || block?.type === 'image')) return undefined
    const parts = []
    let textPlaced = false
    for (const block of content) {
      if (block.type === 'text') {
        if (!textPlaced) {
          parts.push({ type: 'text', text: branch1Text })
          textPlaced = true
        }
        continue
      }
      if (block.type === 'image') {
        const ref = block.attachment
        if (ref === undefined || typeof attachments?.readImage !== 'function') return undefined
        try {
          const stored = await attachments.readImage(ref)
          parts.push({
            type: 'image',
            mediaType: ref.mediaType,
            data: Buffer.from(stored.data).toString('base64'),
            ...(ref.name === undefined ? {} : { name: ref.name }),
          })
        } catch (error) {
          logWarn(ctx, `[${PLUGIN_ID}] could not re-admit a prompt image for native regeneration: ${errorText(error)}`)
          return undefined
        }
        continue
      }
      return undefined
    }
    if (!textPlaced) parts.unshift({ type: 'text', text: branch1Text })
    return parts
  }

  function nextSeqOf(events) {
    let next = 0
    for (const event of events) {
      if (typeof event.seq === 'number' && event.seq >= next) next = event.seq + 1
    }
    return next
  }

  function appendNativeWrite(session, write) {
    const intent = write.surfaceOp === undefined
      ? undefined
      : {
        surfaceOp: write.surfaceOp,
        ...(write.sourceEventSeqs === undefined ? {} : { sourceEventSeqs: write.sourceEventSeqs }),
      }
    return session.append(write.type, write.data, intent)
  }

  function appendReplayWrites(session, writes) {
    const appended = []
    for (const write of writes) {
      const event = appendNativeWrite(session, write)
      appended.push({ write, event })
    }
    return appended
  }

  function surfaceShadowPriceClaim(agent, intent) {
    const op = intent?.surfaceOp
    const shadowedSeqs = intent?.sourceEventSeqs
    if (op?.op !== 'replace' || !Array.isArray(shadowedSeqs) || shadowedSeqs.length === 0) {
      return undefined
    }
    const meter = ctx.get('tokenMeter')
    if (meter === undefined || meter === null || typeof meter.measure !== 'function') {
      return undefined
    }
    try {
      const measurement = meter.measure(agent.session)
      const nodes = Array.isArray(measurement?.nodes) ? measurement.nodes : []
      const startIndex = nodes.findIndex(node => node.seq === op.startSeq)
      const endIndex = nodes.findIndex(node => node.seq === op.endSeq)
      if (startIndex < 0 || endIndex < startIndex) return undefined
      const range = nodes.slice(startIndex, endIndex + 1)
      if (range.length !== shadowedSeqs.length
        || range.some((node, index) => node.seq !== shadowedSeqs[index])) {
        return undefined
      }
      let shadowedTokenCount = 0
      for (const node of range) {
        const tokens = Number(node.heuristicTokens)
        if (!Number.isFinite(tokens) || tokens < 0) {
          throw new Error('the token meter returned an invalid surface price')
        }
        shadowedTokenCount += tokens
      }
      return {
        shadowedRange: { start: op.startSeq, end: op.endSeq },
        shadowedSeqs: [...shadowedSeqs],
        shadowedTokenCount,
      }
    } catch (error) {
      logWarn(ctx, `[${PLUGIN_ID}] could not price a surface replacement: ${errorText(error)}`)
      return undefined
    }
  }

  function prepareSurfaceReplacement(agent, intent) {
    return { claim: surfaceShadowPriceClaim(agent, intent) }
  }

  function appendPreparedSurfaceReplacement(agent, type, data, intent, prepared) {
    let claim
    if (prepared?.claim !== undefined) {
      try {
        claim = agent.session.append('compaction/prune', prepared.claim)
      } catch (error) {
        logWarn(ctx, `[${PLUGIN_ID}] could not record the surface shadow price: ${errorText(error)}`)
      }
    }
    const replacement = agent.session.append(type, data, intent)
    return { claim, replacement }
  }

  function appendSurfaceReplacement(agent, type, data, intent) {
    return appendPreparedSurfaceReplacement(
      agent, type, data, intent, prepareSurfaceReplacement(agent, intent),
    )
  }

  function shiftReplaySourceSeqs(writes, fromSeq, delta) {
    if (delta === 0) return
    for (const write of writes) {
      if (!Array.isArray(write.sourceEventSeqs)) continue
      write.sourceEventSeqs = write.sourceEventSeqs.map(seq => (
        typeof seq === 'number' && seq >= fromSeq ? seq + delta : seq
      ))
    }
  }

  function maxWriteTurn(writes) {
    let max = 0
    for (const write of writes) {
      const turn = write.data?.turn
      if (typeof turn === 'number' && turn > max) max = turn
    }
    return max
  }

  function reanchorExchange(record, key, prompt, closing, now) {
    const next = structuredClone(record)
    const branch1 = activeBranch1Of(next)
    if (branch1 !== undefined) {
      branch1.messageId = prompt.messageId
      const branch2 = activeBranch2Of(branch1)
      if (branch2 !== undefined && !isVirtualAnswerMessageId(closing.messageId)) {
        branch2.messageId = closing.messageId
      }
    }
    return parseExchangeRecord({
      ...next,
      id: key,
      turn: prompt.turn,
      userSeq: prompt.seq,
      userMessageId: prompt.messageId,
      assistantSeq: closing.seq,
      assistantMessageId: closing.messageId,
      updatedAt: now,
    })
  }

  function appendedMessages(index, appended) {
    const map = new Map()
    for (const { write, event } of appended) {
      if (typeof write.replayOf !== 'number') continue
      const item = messageItemFromEvent(index, event)
      if (item !== undefined) map.set(write.replayOf, item)
    }
    return map
  }

  /**
   * Move exchange anchors after a native regeneration or rollback. Successful
   * native regeneration passes an empty replay map because old descendants stay
   * with their previous branch version; rollback passes the restored descendant
   * copies. Records whose prompt/reply were replayed are re-keyed best-effort,
   * and retired keys are deleted.
   */
  async function migrateNativeExchanges({
    session, table, sessionId, plan, targetNext, replayMap, now, surfaceNodes, surfaceIndex,
  }) {
    const entries = [...table.entries()]
    const planned = new Map()
    const oldKeys = new Set()

    if (targetNext !== undefined) {
      planned.set(targetNext.id, targetNext)
      if (typeof plan.previousKey === 'string' && plan.previousKey !== targetNext.id) {
        const previous = entries.find(([key]) => key === plan.previousKey)?.[1]
        if (previous !== undefined) {
          if (previous.sessionId !== sessionId) {
            throw new Error(`refusing to retire exchange "${plan.previousKey}" owned by another session`)
          }
          oldKeys.add(plan.previousKey)
        }
      }
    }
    let migratedMessages
    const messagesForMigration = () => {
      if (migratedMessages === undefined) {
        migratedMessages = surfaceMessages(surfaceNodes, surfaceIndex)
      }
      return migratedMessages
    }

    for (const [key, record] of entries) {
      if (record.sessionId !== sessionId) continue
      if (targetNext !== undefined && key === plan.previousKey) continue
      const prompt = replayMap.get(record.userSeq)
      let closing = replayMap.get(record.assistantSeq)
      if (closing === undefined && prompt !== undefined
        && isVirtualAnswerMessageId(record.assistantMessageId)
        && surfaceNodes !== undefined && surfaceIndex !== undefined) {
        closing = answerAnchorOfTurn(messagesForMigration(), prompt.turn, surfaceIndex)
      }
      if (prompt === undefined || closing === undefined || prompt.turn !== closing.turn) continue
      const newKey = exchangeKey(sessionId, prompt.seq)
      if (newKey === key) continue
      const rebased = reanchorExchange(record, newKey, prompt, closing, now)
      if (planned.has(newKey)) {
        const previous = planned.get(newKey)
        if (previous.id !== rebased.id) {
          throw new Error(`two exchanges would move to the same anchor: ${newKey}`)
        }
        continue
      }
      planned.set(newKey, rebased)
      oldKeys.add(key)
    }

    if (planned.size === 0) return
    const records = [...planned.values()]
    await appendRecordProjections(session, records, surfaceNodes, surfaceIndex)
    for (const record of records) await table.put(record.id, record)
    for (const oldKey of oldKeys) {
      await table.delete(oldKey)
    }
  }

  // Wait indefinitely for a terminal native turn. Long agent/tool turns can
  // legitimately outlast any fixed wall-clock limit; the host Stop control
  // ends the native turn, and entry.signal cancels the wait.
  async function waitForNativeOutcome(sessionId, entry) {
    const wake = createWakeSignal()
    const disposers = [
      addWakeListener('session/event', (session, event) => (
        session?.id === sessionId && event?.type === 'turn/end'
      ), wake),
    ]
    try {
      while (true) {
        if (entry.signal?.aborted) {
          throw nativeError('aborted', 'The native regeneration was cancelled.')
        }
        const log = await readLog(ctx, sessionId)
        const events = [...log.events]
        const promptEvent = findPromptEvent(events, entry.promptRequestId)
        if (promptEvent !== undefined) {
          const index = indexEvents(events)
          const turn = index.turnOf.get(promptEvent.seq)
          if (typeof turn === 'number') {
            const end = findTurnEnd(events, turn, promptEvent.seq)
            if (end !== undefined) {
              const endKind = end.data?.reason?.kind
              if (endKind !== 'completed' && endKind !== 'max-tokens') {
                return {
                  ok: false,
                  unfinished: true,
                  promptEvent,
                  turn,
                  end,
                  error: nativeError(
                    endKind === 'aborted' ? 'aborted' : 'regenerate-failed',
                    `The official regeneration ended with ${endKind ?? 'an unknown reason'}.`,
                  ),
                }
              }
              const nodes = surfaceNodesFor(ctx, sessionId, events)
              const currentIndex = indexEvents(events)
              const messages = surfaceMessages(nodes, currentIndex)
              const prompt = messages.find(item => (
                item.role === 'user'
                && item.messageId === promptEvent.data?.id
                && item.seq === promptEvent.seq
              ))
              const closing = closingAssistantOfTurn(messages, turn)
              if (prompt === undefined || closing === undefined) {
                return {
                  ok: false,
                  promptEvent,
                  error: nativeError('regenerate-failed', 'The regenerated reply was not left as a finalized answer.'),
                }
              }
              const content = messageContentOf(closing)
              const text = extractText(content)
              if (textBlockCount(content) !== 1 || text.trim() === '') {
                return {
                  ok: false,
                  promptEvent,
                  error: nativeError('empty-answer', 'The regenerated reply does not have one usable body text block.'),
                }
              }
              return {
                ok: true,
                promptEvent,
                prompt: { ...prompt, nativeText: text },
                closing: { ...closing, nativeText: text },
                closingText: text,
                turn,
                end,
              }
            }
          }
        }
        await wake.wait(IDLE_POLL_MS)
      }
    } finally {
      disposeAll(disposers)
    }
  }

  async function finalizeNativeSuccessLocked(sessionId, entry, outcome) {
    const plan = entry.plan
      entry.finalizeMutated = false
      const agent = await liveAgentFor(ctx, sessionId)
      const log = await readLog(ctx, sessionId)
      const events = [...log.events]
      const nodes = surfaceNodesFor(ctx, sessionId, events)
      const index = indexEvents(events)
      const messages = surfaceMessages(nodes, index)
      const prompt = messages.find(item => (
        item.role === 'user'
        && item.messageId === outcome.prompt.messageId
        && item.seq === outcome.prompt.seq
      ))
      const closing = prompt === undefined ? undefined : closingAssistantOfTurn(messages, prompt.turn)
      if (prompt === undefined || closing === undefined || closing.messageId !== outcome.closing.messageId) {
        throw new HttpError(409, 'target-gone', 'The regenerated turn moved before its branch could be saved.')
      }
      const closingContent = messageContentOf(closing)
      const closingText = extractText(closingContent)
      if (textBlockCount(closingContent) !== 1 || closingText.trim() === '') {
        throw new HttpError(409, 'empty-answer', 'The regenerated reply does not have one usable body text block.')
      }

      const now = Date.now()
      const usage = await turnUsageSummary(ctx, index, prompt.turn)
      const targetKey = exchangeKey(sessionId, prompt.seq)
      const successImageTexts = carriedImageTexts(plan.previousExchange, closingContent)
      let targetNext
      if (plan.replaceBranch2 !== undefined) {
        if (plan.previousExchange === undefined
          || activeBranch1Of(plan.previousExchange)?.id !== plan.replaceBranch2.branch1Id) {
          throw new HttpError(409, 'target-gone', 'The new question version moved before its automatic reply could be saved.')
        }
        targetNext = replaceBranch2(plan.previousExchange, {
          ...plan.replaceBranch2,
          id: randomUUID(),
          text: closingText,
          kind: 'regenerate',
          usage,
          content: structuredClone(closingContent),
          ...(successImageTexts === undefined ? {} : { imageTexts: successImageTexts }),
          now,
        })
        targetNext = reanchorExchange(targetNext, targetKey, prompt, closing, now)
      } else if (plan.previousExchange !== undefined) {
        targetNext = addBranch2(plan.previousExchange, {
          id: randomUUID(),
          text: closingText,
          kind: 'regenerate',
          usage,
          content: structuredClone(closingContent),
          ...(successImageTexts === undefined ? {} : { imageTexts: successImageTexts }),
          now,
        })
        targetNext = reanchorExchange(targetNext, targetKey, prompt, closing, now)
      } else {
        const base = createExchangeRecord({
          id: targetKey,
          sessionId,
          turn: prompt.turn,
          userSeq: prompt.seq,
          userMessageId: prompt.messageId,
          assistantSeq: closing.seq,
          assistantMessageId: closing.messageId,
          userText: plan.branch1Text,
          assistantText: plan.previousAssistantText,
          branch1Id: randomUUID(),
          branch2Id: randomUUID(),
          now,
        })
        targetNext = addBranch2(base, {
          id: randomUUID(),
          text: closingText,
          kind: 'regenerate',
          usage,
          content: structuredClone(closingContent),
          ...(successImageTexts === undefined ? {} : { imageTexts: successImageTexts }),
          now,
        })
      }

      const table = await getHydratedExchangeTable({ sessionId, events })
      entry.finalizeMutated = true
      await migrateNativeExchanges({
        session: agent.session,
        table,
        sessionId,
        plan,
        targetNext,
        replayMap: new Map(),
        now,
        surfaceNodes: nodes,
        surfaceIndex: index,
      })
      const branch1 = activeBranch1Of(targetNext)
      entry.result = {
        messageId: targetNext.assistantMessageId,
        branch1: {
          index: branch1IndexOf(targetNext) + 1,
          total: targetNext.branch1s.length,
        },
        branch2: {
          index: branch2IndexOf(branch1) + 1,
          total: branch1.branch2s.length,
        },
      }
      entry.targetMessageId = targetNext.assistantMessageId
      // The branch table and the session projections now describe the new
      // version. Let Chatlike's UI use that state while the host settles and
      // flushes the operation journal; branch mutations queue behind the
      // session lock until this finalizer returns.
      entry.ready = true
      await appendNativeOperationSettlement(agent.session, entry.operationId, 'committed')
      await flushNativeSettlement(agent.session, plan, 'The native regeneration could not be flushed.')
      entry.phase = 'done'
      entry.preserveWarning = undefined
      finishGeneration(sessionId, entry, undefined)
  }

  async function finalizeNativeSuccess(sessionId, entry, outcome) {
    return withSessionLock(sessionId, () => finalizeNativeSuccessLocked(sessionId, entry, outcome))
  }

  async function finalizeNativeUnfinishedLocked(sessionId, entry, outcome) {
    const plan = entry.plan
      entry.finalizeMutated = false
      const agent = await liveAgentFor(ctx, sessionId)
      await waitForIdle(agent, entry.signal)
      const log = await readLog(ctx, sessionId)
      const events = [...log.events]
      const nodes = surfaceNodesFor(ctx, sessionId, events)
      const index = indexEvents(events)
      const messages = surfaceMessages(nodes, index)
      const prompt = messages.find(item => (
        item.role === 'user'
        && item.seq === outcome.promptEvent.seq
        && item.messageId === outcome.promptEvent.data?.id
      ))
      if (prompt === undefined) {
        throw new HttpError(409, 'target-gone', 'The unfinished regenerated turn is no longer on the surface.')
      }
      const anchor = answerAnchorOfTurn(messages, prompt.turn, index)
      if (anchor === undefined) {
        throw new HttpError(409, 'target-gone', 'The unfinished regenerated turn has no usable answer anchor.')
      }
      const partialText = extractText(messageContentOf(anchor))
      const now = Date.now()
      const usage = await turnUsageSummary(ctx, index, prompt.turn)
      const targetKey = exchangeKey(sessionId, prompt.seq)
      const partialImageTexts = carriedImageTexts(plan.previousExchange, messageContentOf(anchor))
      let targetNext
      if (plan.replaceBranch2 !== undefined) {
        if (plan.previousExchange === undefined
          || activeBranch1Of(plan.previousExchange)?.id !== plan.replaceBranch2.branch1Id) {
          throw new HttpError(409, 'target-gone', 'The new question version moved before its unfinished automatic reply could be saved.')
        }
        targetNext = replaceBranch2(plan.previousExchange, {
          ...plan.replaceBranch2,
          id: randomUUID(),
          text: partialText,
          kind: 'unfinished',
          usage,
          content: structuredClone(messageContentOf(anchor)),
          ...(partialImageTexts === undefined ? {} : { imageTexts: partialImageTexts }),
          now,
        })
        targetNext = reanchorExchange(targetNext, targetKey, prompt, anchor, now)
      } else if (plan.previousExchange !== undefined) {
        targetNext = addBranch2(plan.previousExchange, {
          id: randomUUID(),
          text: partialText,
          kind: 'unfinished',
          usage,
          content: structuredClone(messageContentOf(anchor)),
          ...(partialImageTexts === undefined ? {} : { imageTexts: partialImageTexts }),
          now,
        })
        targetNext = reanchorExchange(targetNext, targetKey, prompt, anchor, now)
      } else {
        const base = createExchangeRecord({
          id: targetKey,
          sessionId,
          turn: prompt.turn,
          userSeq: prompt.seq,
          userMessageId: prompt.messageId,
          assistantSeq: anchor.seq,
          assistantMessageId: anchor.messageId,
          userText: plan.branch1Text,
          assistantText: plan.previousAssistantText,
          branch1Id: randomUUID(),
          branch2Id: randomUUID(),
          now,
        })
        targetNext = addBranch2(base, {
          id: randomUUID(),
          text: partialText,
          kind: 'unfinished',
          usage,
          content: structuredClone(messageContentOf(anchor)),
          ...(partialImageTexts === undefined ? {} : { imageTexts: partialImageTexts }),
          now,
        })
      }

      const table = await getHydratedExchangeTable({ sessionId, events })
      entry.finalizeMutated = true
      await migrateNativeExchanges({
        session: agent.session,
        table,
        sessionId,
        plan,
        targetNext,
        replayMap: new Map(),
        now,
        surfaceNodes: nodes,
        surfaceIndex: index,
      })
      await appendNativeOperationSettlement(agent.session, entry.operationId, 'unfinished')
      await flushNativeSettlement(agent.session, plan, 'The unfinished native regeneration could not be flushed.')
      const branch1 = activeBranch1Of(targetNext)
      entry.result = {
        messageId: anchor.messageId,
        branch1: {
          index: branch1IndexOf(targetNext) + 1,
          total: targetNext.branch1s.length,
        },
        branch2: {
          index: branch2IndexOf(branch1) + 1,
          total: branch1.branch2s.length,
        },
      }
      entry.targetMessageId = anchor.messageId
      entry.phase = 'done'
  }

  async function finalizeNativeUnfinished(sessionId, entry, outcome) {
    return withSessionLock(sessionId, () => finalizeNativeUnfinishedLocked(sessionId, entry, outcome))
  }

  async function rollbackNativeLocked(sessionId, entry) {
      const agent = await liveAgentFor(ctx, sessionId)
      await waitForIdle(agent, entry.signal)
      const log = await readLog(ctx, sessionId)
      let events = [...log.events]
      let nodes = surfaceNodesFor(ctx, sessionId, events)
      const promptEvent = findPromptEvent(events, entry.promptRequestId)
      if (promptEvent !== undefined) {
        const index = indexEvents(events)
        const prompt = surfaceMessages(nodes, index)
          .find(item => item.role === 'user' && item.seq === promptEvent.seq && item.messageId === promptEvent.data?.id)
        if (prompt !== undefined) {
          const start = nodes.indexOf(promptEvent.seq)
          if (start >= 0) {
            const hiddenNodes = nodes.slice(start)
            const maskedTurns = new Set()
            for (const seq of hiddenNodes) {
              const turn = index.turnOf.get(seq)
              if (typeof turn === 'number' && turn > 0) maskedTurns.add(turn)
            }
            const carrier = shadowCarrier({
              id: randomUUID(),
              operationId: entry.operationId,
              requestId: entry.promptRequestId,
              targetPromptSeq: entry.plan.targetPromptSeq,
              targetAssistantSeq: entry.plan.targetAssistantSeq,
              targetTurn: entry.plan.targetTurn,
              maskedTurns: [...maskedTurns],
            })
            const appended = appendSurfaceReplacement(agent, 'user/message', carrier, {
              surfaceOp: { op: 'replace', startSeq: hiddenNodes[0], endSeq: hiddenNodes[hiddenNodes.length - 1] },
              sourceEventSeqs: hiddenNodes,
            })
            if (appended.claim !== undefined) events.push(appended.claim)
            events.push(appended.replacement)
            nodes = surfaceNodesFor(ctx, sessionId, events)
          }
        }
      }

      const table = await getHydratedExchangeTable({ sessionId, events })
      const writes = buildReplayWrites({
        events,
        plan: {
          shadowed: entry.plan.shadowed,
          promptSeq: entry.plan.targetPromptSeq,
          turn: entry.plan.targetTurn,
        },
        promptCopied: true,
        baseTurn: lastTurnOf(events) + 1,
        startSeq: nextSeqOf(events),
        operationId: entry.operationId,
      })
      const appended = appendReplayWrites(agent.session, writes)
      await appendNativeOperationPhase(agent.session, entry.operationId, 'rollback-replay-complete')
      const replayFlushed = await bestEffortSessionFlush(agent.session, 'The native rollback replay')
      if (!replayFlushed) {
        throw new Error('The native rollback replay could not be flushed before migrating branch records.')
      }
      const currentEvents = [...(await agent.session.readEvents())]
      const finalIndex = indexEvents(currentEvents)
      const finalNodes = surfaceNodesFor(ctx, sessionId, currentEvents)
      const replayMap = appendedMessages(finalIndex, appended)
      if (writes.length > 0) {
        const sync = syncAgentTurn(agent, maxWriteTurn(writes))
        if (sync === 'unavailable') {
          logWarn(ctx, `[${PLUGIN_ID}] could not re-point the agent loop after a native-regeneration rollback.`)
        }
      }
      await migrateNativeExchanges({
        session: agent.session,
        table,
        sessionId,
        plan: entry.plan,
        targetNext: undefined,
        replayMap,
        now: Date.now(),
        surfaceNodes: finalNodes,
        surfaceIndex: finalIndex,
      })
      await appendNativeOperationSettlement(agent.session, entry.operationId, 'rolled-back')
      await flushNativeSettlement(agent.session, entry.plan, 'The native-regeneration rollback could not be flushed.')
      const restored = replayMap.get(entry.plan.targetAssistantSeq)
      if (restored !== undefined) entry.targetMessageId = restored.messageId
  }

  async function rollbackNative(sessionId, entry) {
    return withSessionLock(sessionId, () => rollbackNativeLocked(sessionId, entry))
  }

  async function runNativeRegeneration(sessionId, entry) {
    try {
      const controller = requireService(ctx, 'sessionController')
      entry.phase = 'prompting'
      try {
        await controller.prompt(
          {
            requestId: entry.promptRequestId,
            sessionId,
            mode: 'queue',
            content: entry.plan.requestContent,
          },
          entry.signal,
        )
      } catch (error) {
        entry.phase = 'rolling-back'
        await rollbackNative(sessionId, entry)
        finishGeneration(sessionId, entry, nativeError(
          'regenerate-failed',
          `The official regeneration prompt could not be admitted: ${errorText(error)}`,
        ))
        return
      }

      entry.phase = 'waiting'
      const outcome = await waitForNativeOutcome(sessionId, entry)
      if (outcome.ok !== true) {
        if (outcome.unfinished === true && outcome.promptEvent !== undefined) {
          entry.preserveOnFailure = true
          entry.preserveWarning = 'unfinished-not-preserved'
          const agent = await liveAgentFor(ctx, sessionId)
          await waitForIdle(agent, entry.signal)
          entry.phase = 'finalizing'
          await finalizeNativeUnfinished(sessionId, entry, outcome)
          entry.preserveWarning = undefined
          finishGeneration(sessionId, entry, outcome.error)
          return
        }
        entry.phase = 'rolling-back'
        await rollbackNative(sessionId, entry)
        finishGeneration(sessionId, entry, outcome.error)
        return
      }

      // Old descendants stay with their previous branch version. Wait for any
      // queued follow-up that raced this operation so the target has a stable
      // surface anchor before re-anchoring the exchange.
      entry.preserveOnFailure = true
      entry.preserveWarning = 'branch-update-failed'
      const agent = await liveAgentFor(ctx, sessionId)
      await waitForIdle(agent, entry.signal)
      entry.phase = 'finalizing'
      await finalizeNativeSuccess(sessionId, entry, outcome)
    } catch (error) {
      const finalizingWithoutMutation = entry.phase === 'finalizing' && entry.finalizeMutated !== true
      if (entry.phase !== 'rolling-back' && entry.phase !== 'done'
        && (entry.phase !== 'finalizing' || finalizingWithoutMutation)
        && entry.preserveOnFailure !== true) {
        entry.phase = 'rolling-back'
        try {
          await rollbackNative(sessionId, entry)
        } catch (rollbackError) {
          logWarn(ctx, `[${PLUGIN_ID}] native-regeneration rollback failed: ${errorText(rollbackError)}`)
        }
      }
      logWarn(ctx, `[${PLUGIN_ID}] native regeneration failed: ${errorText(error)}`)
      finishGeneration(sessionId, entry, error)
    }
  }

  async function resolveLivePair({ sessionId, messageId, events, nodes, index, messages }) {
    const item = messages.find(message => message.messageId === messageId)
    if (item === undefined) {
      throw new HttpError(404, 'not-on-surface', 'This message is no longer on the current model surface.')
    }
    const turn = item.turn
    const prompt = messages.find(message => message.role === 'user' && message.turn === turn)
    const closing = closingAssistantOfTurn(messages, turn)
    const closed = prompt !== undefined && bracketFor(index, prompt.seq, turn)?.endSeq !== undefined
    const answer = closed ? answerAnchorOfTurn(messages, turn, index) : closing
    return { item, prompt, closing, answer, closed }
  }

  /**
   * Turn the native composer's attachment payload into durable prompt blocks.
   * Images arrive as encoded bytes (or an image upload receipt); generic files
   * cite an opaque upload receipt owned by this exact Session/agent.
   */
  async function durableEditAttachments(agent, value) {
    if (!Array.isArray(value)) throw new HttpError(400, 'invalid', 'attachments must be an array')
    if (value.length === 0) return []
    const uploads = ctx.get('fileUploads')
    const parts = []
    for (let index = 0; index < value.length; index += 1) {
      const item = value[index]
      if (item === null || typeof item !== 'object' || Array.isArray(item)) {
        throw new HttpError(400, 'invalid', `attachments[${index}] must be an object`)
      }
      if (item.type === 'image') {
        if (typeof item.mediaType !== 'string' || typeof item.data !== 'string'
          || (item.name !== undefined && typeof item.name !== 'string')) {
          throw new HttpError(400, 'invalid', `attachments[${index}] is not a valid encoded image`)
        }
        parts.push({
          type: 'image',
          mediaType: item.mediaType,
          data: item.data,
          ...(typeof item.name === 'string' && item.name !== '' ? { name: item.name } : {}),
        })
        continue
      }
      if (item.type === 'file') {
        if (typeof item.receiptId !== 'string' || item.receiptId === '') {
          throw new HttpError(400, 'invalid', `attachments[${index}] needs an upload receipt`)
        }
        if (typeof uploads?.resolve !== 'function') {
          throw new HttpError(503, 'service-unavailable', 'The DSH file upload service is unavailable.')
        }
        const staged = uploads.resolve(agent, item.receiptId)
        if (staged === undefined) {
          throw new HttpError(400, 'invalid', `attachments[${index}] references an unknown or expired upload receipt`)
        }
        if (staged.type === 'file') {
          parts.push({ type: 'file', attachment: structuredClone(staged.attachment) })
        } else if (staged.type === 'image') {
          parts.push({
            type: 'image',
            attachment: structuredClone(staged.attachment),
            encodedBytes: staged.encodedBytes,
          })
        } else {
          throw new HttpError(400, 'invalid', `attachments[${index}] has an unsupported upload receipt`)
        }
        continue
      }
      throw new HttpError(400, 'invalid', `attachments[${index}] has an unsupported type`)
    }
    const attachments = ctx.get('attachments')
    if (typeof attachments?.admitPromptContent !== 'function') {
      throw new HttpError(503, 'service-unavailable', 'The DSH attachment service is unavailable.')
    }
    let admitted
    try {
      admitted = await attachments.admitPromptContent(parts)
    } catch (error) {
      throw new HttpError(400, 'invalid', `The edited message attachments were refused: ${errorText(error)}`)
    }
    const blocks = admitted.filter(block => block?.type === 'image' || block?.type === 'file')
    if (blocks.length !== parts.length) {
      throw new HttpError(500, 'attachment-failed', 'The edited message attachments could not be admitted.')
    }
    return blocks.map(block => structuredClone(block))
  }

  /**
   * Rebuild assistant content for an image edit. Existing image blocks are
   * accepted only by an attachment id already present on this reply; new
   * images go through DSH's normal admission service. Text, reasoning and
   * tool blocks keep their order; the selected images follow them.
   */
  async function assistantContentWithImages(agent, content, desired) {
    if (!Array.isArray(desired)) throw new HttpError(400, 'invalid', 'images must be an array')
    const existing = new Map()
    for (const block of Array.isArray(content) ? content : []) {
      if (block?.type !== 'image' || typeof block.attachment?.attachmentId !== 'string') continue
      if (!existing.has(block.attachment.attachmentId)) existing.set(block.attachment.attachmentId, block)
    }
    const planned = []
    const newParts = []
    for (let index = 0; index < desired.length; index += 1) {
      const item = desired[index]
      if (item === null || typeof item !== 'object' || Array.isArray(item) || item.type !== 'image') {
        throw new HttpError(400, 'invalid', `images[${index}] must be an image block`)
      }
      if (typeof item.attachment?.attachmentId === 'string') {
        const original = existing.get(item.attachment.attachmentId)
        if (original === undefined) {
          throw new HttpError(400, 'invalid', `images[${index}] does not name an image on this reply`)
        }
        planned.push({ existing: structuredClone(original) })
        continue
      }
      if (typeof item.mediaType !== 'string' || typeof item.data !== 'string'
        || (item.name !== undefined && typeof item.name !== 'string')) {
        throw new HttpError(400, 'invalid', `images[${index}] is not an image reference or encoded image`)
      }
      const part = {
        type: 'image', mediaType: item.mediaType, data: item.data,
        ...(typeof item.name === 'string' && item.name !== '' ? { name: item.name } : {}),
      }
      newParts.push({ plannedIndex: planned.length, part })
      planned.push({ pending: true })
    }
    let admitted = []
    if (newParts.length > 0) {
      admitted = await durableEditAttachments(agent, newParts.map(entry => entry.part))
    }
    for (let index = 0; index < newParts.length; index += 1) {
      const block = admitted[index]
      if (block?.type !== 'image' || block.attachment === undefined) {
        throw new HttpError(500, 'attachment-failed', `images[${newParts[index].plannedIndex}] could not be admitted.`)
      }
      planned[newParts[index].plannedIndex] = { existing: structuredClone(block) }
    }
    const images = planned.map(entry => entry.existing)
    const otherBlocks = (Array.isArray(content) ? content : []).filter(block => block?.type !== 'image')
    return [...otherBlocks, ...images]
  }

  function sameImageBlocks(left, right) {
    const images = content => (Array.isArray(content) ? content : []).filter(block => block?.type === 'image')
    return JSON.stringify(images(left)) === JSON.stringify(images(right))
  }

  function carriedImageTexts(exchange, content) {
    const branch2 = exchange === undefined ? undefined : activeBranch2Of(activeBranch1Of(exchange))
    return Array.isArray(branch2?.imageTexts) && sameImageBlocks(branch2.content, content)
      ? [...branch2.imageTexts]
      : undefined
  }

  /**
   * Rebuild assistant content from an ordered list of text and image blocks
   * emitted by the inline editor. Image blocks may reference an attachment
   * already on this reply or carry newly selected bytes; text/image order is
   * preserved exactly in the editable region while reasoning and tool blocks
   * outside that region stay untouched.
   */
  async function assistantContentWithBlocks(agent, content, blocks) {
    if (!Array.isArray(blocks)) throw new HttpError(400, 'invalid', 'blocks must be an array')
    if (assistantEditableRegion(content) === undefined) {
      throw new HttpError(409, 'not-available', 'This reply has no editable text/image region.')
    }
    const existing = new Map()
    for (const block of Array.isArray(content) ? content : []) {
      if (block?.type !== 'image' || typeof block.attachment?.attachmentId !== 'string') continue
      if (!existing.has(block.attachment.attachmentId)) existing.set(block.attachment.attachmentId, block)
    }
    const planned = []
    const newParts = []
    for (let index = 0; index < blocks.length; index += 1) {
      const item = blocks[index]
      if (item === null || typeof item !== 'object' || Array.isArray(item)) {
        throw new HttpError(400, 'invalid', `blocks[${index}] must be a text or image block`)
      }
      if (item.type === 'text') {
        if (typeof item.text !== 'string') {
          throw new HttpError(400, 'invalid', `blocks[${index}].text must be a string`)
        }
        planned.push({ kind: 'text', text: item.text })
        continue
      }
      if (item.type !== 'image') {
        throw new HttpError(400, 'invalid', `blocks[${index}] must be a text or image block`)
      }
      if (typeof item.attachment?.attachmentId === 'string') {
        const original = existing.get(item.attachment.attachmentId)
        if (original === undefined) {
          throw new HttpError(400, 'invalid', `blocks[${index}] does not name an image on this reply`)
        }
        planned.push({ existing: structuredClone(original) })
        continue
      }
      if (typeof item.mediaType !== 'string' || typeof item.data !== 'string'
        || (item.name !== undefined && typeof item.name !== 'string')) {
        throw new HttpError(400, 'invalid', `blocks[${index}] is not an image reference or encoded image`)
      }
      newParts.push({
        plannedIndex: planned.length,
        part: {
          type: 'image', mediaType: item.mediaType, data: item.data,
          ...(typeof item.name === 'string' && item.name !== '' ? { name: item.name } : {}),
        },
      })
      planned.push({ pending: true })
    }
    let admitted = []
    if (newParts.length > 0) admitted = await durableEditAttachments(agent, newParts.map(entry => entry.part))
    for (let index = 0; index < newParts.length; index += 1) {
      const block = admitted[index]
      if (block?.type !== 'image' || block.attachment === undefined) {
        throw new HttpError(500, 'attachment-failed', `blocks[${newParts[index].plannedIndex}] could not be admitted.`)
      }
      planned[newParts[index].plannedIndex] = { existing: structuredClone(block) }
    }
    const ordered = planned.map(entry => (
      entry.kind === 'text' ? { type: 'text', text: entry.text } : entry.existing
    ))
    return replaceAssistantEditableBlocks(content, ordered)
  }

  async function edit(body) {
    const sessionId = requireSessionId(body.sessionId)
    const messageId = requireBodyString(body.messageId, 'messageId')
    const requestedPromptRequestId = optionalPromptRequestId(body.promptRequestId)
    if (typeof body.text !== 'string') throw new HttpError(400, 'invalid', 'text must be a string')
    if (body.regenerate !== undefined && typeof body.regenerate !== 'boolean') {
      throw new HttpError(400, 'invalid', 'regenerate must be a boolean')
    }
    if (body.attachments !== undefined && !Array.isArray(body.attachments)) {
      throw new HttpError(400, 'invalid', 'attachments must be an array')
    }
    if (body.images !== undefined && !Array.isArray(body.images)) {
      throw new HttpError(400, 'invalid', 'images must be an array')
    }
    if (body.blocks !== undefined && !Array.isArray(body.blocks)) {
      throw new HttpError(400, 'invalid', 'blocks must be an array')
    }
    if (body.imageTexts !== undefined && !Array.isArray(body.imageTexts)) {
      throw new HttpError(400, 'invalid', 'imageTexts must be an array')
    }
    if (body.imageTexts !== undefined && body.blocks === undefined) {
      throw new HttpError(400, 'invalid', 'imageTexts can only be sent with blocks')
    }
    if (body.blocks !== undefined && body.images !== undefined) {
      throw new HttpError(400, 'invalid', 'blocks and images cannot be sent together')
    }
    const shouldRegenerate = body.regenerate === true
    await ensureReady()
    const saved = await withSessionLock(sessionId, async () => {
      assertNoGeneration(sessionId)
      await recoverNativeOperationsLocked(sessionId, { requireSettled: true })
      const agent = await liveAgentFor(ctx, sessionId)
      const events = [...(await agent.session.readEvents())]
      assertWritableSession(agent, events)
      const nodes = surfaceNodesFor(ctx, sessionId, events)
      const index = indexEvents(events)
      const messages = surfaceMessages(nodes, index)
      const table = await getHydratedExchangeTable({ sessionId, events })
      const { item, prompt, closing: primaryClosing, answer, closed } = await resolveLivePair({
        sessionId, messageId, events, nodes, index, messages,
      })
        validatePair({ prompt, closing: answer, closed, item, role: item.role === 'assistant' ? 'assistant' : 'user', action: 'edit' })
      const pairText = contentForRole(prompt)
      const answerText = contentForRole(answer)
      const promptHasAttachments = Array.isArray(pairText.content)
        && pairText.content.some(block => (block?.type === 'image' || block?.type === 'file')
          && block.attachment !== undefined)
      let { key, previous } = await exchangeForPair({ table, sessionId, prompt, closing: answer })
      if (item.role === 'user') {
        if (pairText.textBlocks > 1) {
          throw new HttpError(409, 'not-available', 'This prompt does not have a single editable text block.')
        }
      } else {
        if (body.text.trim() === '') throw new HttpError(400, 'empty', 'The message body cannot be empty.')
        if (body.blocks !== undefined) {
          if (answerText.textBlocks < 1 || answerText.text.trim() === '') {
            throw new HttpError(409, 'not-available', 'This reply does not have an editable text/image region.')
          }
        } else if (answerText.textBlocks !== 1 || answerText.text.trim() === '') {
          throw new HttpError(409, 'not-available', 'This reply does not have a single editable text block.')
        }
        if (pairText.text.trim() === '' && !promptHasAttachments) {
          throw new HttpError(409, 'not-available', 'This prompt has no text that can root a branch.')
        }
      }
      await ensureTreeLocked({ sessionId, table, index, messages })
      let editedAttachments
      if (body.attachments !== undefined) {
        if (item.role !== 'user') {
          throw new HttpError(400, 'invalid', 'Only a user message can replace its prompt attachments.')
        }
        if (typeof ctx.get('sessionController')?.prompt !== 'function') {
          throw new HttpError(409, 'native-required', 'Editing message attachments needs the native prompt path.')
        }
        editedAttachments = await durableEditAttachments(agent, body.attachments)
      }
      if (item.role === 'user' && body.text.trim() === ''
        && (body.attachments === undefined || editedAttachments.length === 0)) {
        throw new HttpError(400, 'empty', 'The message body and attachments cannot both be empty.')
      }
      let editedAssistantContent
      let editedAssistantImageTexts
      if (body.blocks !== undefined) {
        if (item.role !== 'assistant') {
          throw new HttpError(400, 'invalid', 'Only a model reply can edit ordered text/image blocks.')
        }
        editedAssistantContent = await assistantContentWithBlocks(agent, answerText.content, body.blocks)
        if (body.imageTexts !== undefined) {
          const imageCount = editedAssistantContent.filter(block => block?.type === 'image').length
          if (body.imageTexts.length !== imageCount) {
            throw new HttpError(400, 'invalid', 'imageTexts must have one entry per image block')
          }
          if (body.imageTexts.some(text => typeof text !== 'string')) {
            throw new HttpError(400, 'invalid', 'imageTexts entries must be strings')
          }
          editedAssistantImageTexts = body.imageTexts
        }
      } else if (body.images !== undefined) {
        if (item.role !== 'assistant') {
          throw new HttpError(400, 'invalid', 'Only a model reply can edit image blocks.')
        }
        editedAssistantContent = await assistantContentWithImages(
          agent, replaceTextContent(answerText.content, body.text), body.images,
        )
      }
      const treePair = await exchangeForPair({ table, sessionId, prompt, closing: answer })
      key = treePair.key
      previous = treePair.previous
      const base = previous ?? newExchange({
        key, sessionId, prompt, closing: answer, userText: pairText.text, assistantText: answerText.text,
        assistantContent: answerText.content,
      })
      const now = Date.now()
      let next
      let kind
      let indexInLevel
      let total
      let overwriteEditedBranch2Id
      let overwriteEditedNewBranch2Id
      if (item.role === 'user') {
        next = addBranch1(base, {
          id: randomUUID(),
          branch2Id: randomUUID(),
          text: body.text,
          now,
          ...(editedAttachments === undefined ? {} : { attachments: editedAttachments }),
        })
        kind = 'branch1'
        indexInLevel = branch1IndexOf(next) + 1
        total = next.branch1s.length
      } else {
        const nextContent = editedAssistantContent ?? replaceTextContent(answerText.content, body.text)
        if (editedAssistantImageTexts === undefined) {
          editedAssistantImageTexts = carriedImageTexts(previous, nextContent)
        }
        const overwriteEditedModel = readPluginSetting('editModelOverwrite') === true
        if (overwriteEditedModel) {
          overwriteEditedBranch2Id = activeBranch2IdOf(base)
        }
        const inheritedUsage = activeBranch2Of(activeBranch1Of(base))?.usage
        next = addBranch2(base, {
          id: randomUUID(),
          text: body.text,
          kind: 'edit',
          now,
          ...(inheritedUsage === undefined ? {} : { usage: inheritedUsage }),
          content: nextContent,
          ...(editedAssistantImageTexts === undefined ? {} : { imageTexts: editedAssistantImageTexts }),
        })
        overwriteEditedNewBranch2Id = activeBranch2IdOf(next)
        if (!overwriteEditedModel) {
          const branch1 = activeBranch1Of(next)
          const oldIndex = branch1.branch2s.findIndex(branch2 => branch2.id === activeBranch2IdOf(base))
          const newBranch = branch1.branch2s.find(branch2 => branch2.id === overwriteEditedNewBranch2Id)
          const remaining = branch1.branch2s.filter(branch2 => branch2.id !== overwriteEditedNewBranch2Id)
          remaining.splice(Math.min(oldIndex + 1, remaining.length), 0, newBranch)
          branch1.branch2s = remaining
          branch1.activeBranch2Id = overwriteEditedNewBranch2Id
        }
        kind = 'branch2'
        const branch1 = activeBranch1Of(next)
        indexInLevel = branch2IndexOf(branch1) + 1
        total = branch1.branch2s.length
      }
      if (editedAssistantImageTexts !== undefined) next = parseExchangeRecord(next)
      let warnings = await commitExchange({
        session: agent.session,
        table,
        key,
        previous,
        next,
        prompt,
        closing: answer,
        promptText: pairText.text,
        assistantText: answerText.text,
        nodes,
        index,
      })
      if (overwriteEditedBranch2Id !== undefined && overwriteEditedNewBranch2Id !== undefined) {
        await reparentBranch2Children(
          table, sessionId, overwriteEditedBranch2Id, overwriteEditedNewBranch2Id,
        )
      }
      const branchSync = await syncDescendantsLocked({
        sessionId,
        agent,
        table,
        target: next,
      })
      if (branchSync.warnings.length > 0) warnings = [...new Set([...warnings, ...branchSync.warnings])]
      let synced = branchSync.target ?? next
      if (overwriteEditedBranch2Id !== undefined && overwriteEditedNewBranch2Id !== undefined) {
        synced = moveNewBranch2IntoOldSlot(synced, overwriteEditedBranch2Id, overwriteEditedNewBranch2Id, now)
        await table.put(synced.id, synced)
        const branch1 = activeBranch1Of(synced)
        indexInLevel = branch2IndexOf(branch1) + 1
        total = branch1.branch2s.length
      }
      return {
        response: { ok: true, kind, index: indexInLevel, total, warnings },
        autoTarget: shouldRegenerate && item.role === 'user' && kind === 'branch1'
          ? (primaryClosing === undefined ? synced.userMessageId : synced.assistantMessageId)
          : undefined,
      }
    })
    if (saved.autoTarget === undefined) {
      return { ...saved.response, state: await state(sessionId) }
    }
    try {
      const auto = await regenerate(
        {
          sessionId,
          messageId: saved.autoTarget,
          ...(requestedPromptRequestId === undefined ? {} : { promptRequestId: requestedPromptRequestId }),
        },
        { replaceFirstBranch2: true },
      )
      return {
        ...saved.response,
        autoRegenerate: {
          requested: true,
          started: true,
          pending: auto.pending === true,
          ...(auto.native === true ? { native: true } : {}),
        },
        state: auto.state,
      }
    } catch (error) {
      const http = serviceError(error)
      if (http.status >= 500) {
        logWarn(ctx, `[${PLUGIN_ID}] automatic branch regeneration could not start: ${http.message}`)
      }
      return {
        ...saved.response,
        autoRegenerate: {
          requested: true,
          started: false,
          error: { code: http.code, message: http.message },
        },
        state: await state(sessionId),
      }
    }
  }

  /**
   * Read the durable bytes behind one prompt attachment so the client can
   * recreate a File and preload the native composer when entering edit mode.
   */
  async function readPromptAttachment(body) {
    requireSessionId(body.sessionId)
    const block = body.block
    if (block === null || typeof block !== 'object' || Array.isArray(block)
      || (block.type !== 'image' && block.type !== 'file')
      || block.attachment === null || typeof block.attachment !== 'object') {
      throw new HttpError(400, 'invalid', 'block must be an image or file attachment block.')
    }
    const attachments = ctx.get('attachments')
    if (block.type === 'image') {
      if (typeof attachments?.readImage !== 'function') {
        throw new HttpError(503, 'service-unavailable', 'The DSH attachment service is unavailable.')
      }
      try {
        const stored = await attachments.readImage(block.attachment)
        return {
          ok: true,
          kind: 'image',
          mediaType: typeof block.attachment.mediaType === 'string'
            ? block.attachment.mediaType
            : 'application/octet-stream',
          name: typeof block.attachment.name === 'string' ? block.attachment.name : '',
          data: Buffer.from(stored.data).toString('base64'),
        }
      } catch (error) {
        logWarn(ctx, `[${PLUGIN_ID}] could not read a prompt image for editing: ${errorText(error)}`)
        throw new HttpError(404, 'attachment-unavailable', 'The message attachment could not be read.')
      }
    }
    if (typeof attachments?.readFileStream !== 'function') {
      throw new HttpError(503, 'service-unavailable', 'The DSH attachment service is unavailable.')
    }
    try {
      const chunks = []
      for await (const chunk of attachments.readFileStream(block.attachment)) chunks.push(Buffer.from(chunk))
      return {
        ok: true,
        kind: 'file',
        mediaType: 'application/octet-stream',
        name: typeof block.attachment.name === 'string' ? block.attachment.name : '',
        data: Buffer.concat(chunks).toString('base64'),
      }
    } catch (error) {
      logWarn(ctx, `[${PLUGIN_ID}] could not read a prompt file for editing: ${errorText(error)}`)
      throw new HttpError(404, 'attachment-unavailable', 'The message attachment could not be read.')
    }
  }

  async function selectBranch(body, level) {
    const sessionId = requireSessionId(body.sessionId)
    const messageId = requireBodyString(body.messageId, 'messageId')
    if (!Number.isInteger(body.index) || body.index < 1) {
      throw new HttpError(400, 'invalid', 'index must be a positive integer')
    }
    const index = body.index
    await ensureReady()
    return withSessionLock(sessionId, async () => {
      assertNoGeneration(sessionId)
      await recoverNativeOperationsLocked(sessionId, { requireSettled: true })
      const agent = await liveAgentFor(ctx, sessionId)
      const events = [...(await agent.session.readEvents())]
      assertWritableSession(agent, events)
      const nodes = surfaceNodesFor(ctx, sessionId, events)
      const indexEventsResult = indexEvents(events)
      const messages = surfaceMessages(nodes, indexEventsResult)
      const table = await getHydratedExchangeTable({ sessionId, events })
      await ensureTreeLocked({ sessionId, table, index: indexEventsResult, messages })
      const { item, prompt, closing, answer, closed } = await resolveLivePair({
        sessionId, messageId, events, nodes, index: indexEventsResult, messages,
      })
      if (prompt?.goalLocked === true) assertGoalActionAllowed(prompt, 'branch')
      const branch2FromPrompt = level === 'branch2' && item.role === 'user'
      if (branch2FromPrompt) {
        if (!closed || prompt === undefined || answer === undefined || item.messageId !== prompt.messageId) {
          throw new HttpError(409, 'not-available', 'This prompt does not have a completed question and reply to branch.')
        }
      } else {
        validatePair({ prompt, closing: answer, closed, item, role: level === 'branch2' ? 'assistant' : 'user', action: 'branch' })
      }
      const { key, previous } = await exchangeForPair({ table, sessionId, prompt, closing: answer })
      if (previous === undefined) {
        throw new HttpError(409, 'not-available', 'This exchange has no branch history yet.')
      }
      const promptText = contentForRole(prompt).text
      const assistantText = contentForRole(answer).text
      const next = level === 'branch1' ? selectBranch1(previous, index) : selectBranch2(previous, index)
      const previousBranch1 = activeBranch1Of(previous)
      const nextBranch1 = activeBranch1Of(next)
      const changed = level === 'branch1'
        ? previous.activeBranch1Id !== next.activeBranch1Id
        : activeBranch2Of(previousBranch1)?.id !== activeBranch2Of(nextBranch1)?.id
      let warnings = []
      if (changed) {
        warnings = await commitExchange({
          session: agent.session,
          table,
          key,
          previous,
          next,
          prompt,
          closing: answer,
          promptText,
          assistantText,
          nodes,
          index: indexEventsResult,
        })
        const branchSync = await syncDescendantsLocked({
          sessionId,
          agent,
          table,
          target: next,
        })
        if (branchSync.warnings.length > 0) warnings = [...new Set([...warnings, ...branchSync.warnings])]
      }
      const branch1 = activeBranch1Of(next)
      const resultIndex = level === 'branch1' ? branch1IndexOf(next) + 1 : branch2IndexOf(branch1) + 1
      const total = level === 'branch1' ? next.branch1s.length : branch1.branch2s.length
      return { ok: true, level, index: resultIndex, total, warnings }
    }).then(async (result) => ({ ...result, state: await state(sessionId) }))
  }

  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  function createWakeSignal() {
    let pending = false
    let waiter = null
    return {
      notify() {
        if (waiter === null) {
          pending = true
          return
        }
        const resolve = waiter
        waiter = null
        resolve()
      },
      async wait(ms) {
        if (pending) {
          pending = false
          return
        }
        let resolveWaiter
        const event = new Promise((resolve) => {
          resolveWaiter = resolve
          waiter = resolve
        })
        try {
          await Promise.race([event, wait(ms)])
        } finally {
          if (waiter === resolveWaiter) waiter = null
        }
      },
    }
  }

  function addWakeListener(eventName, matches, wake) {
    if (typeof ctx?.on !== 'function') return () => {}
    try {
      const dispose = ctx.on(eventName, (...args) => {
        if (matches(...args)) wake.notify()
      }, { global: true })
      return typeof dispose === 'function' ? dispose : () => {}
    } catch {
      return () => {}
    }
  }

  function disposeAll(disposers) {
    for (const dispose of disposers.splice(0)) {
      try {
        dispose()
      } catch {
        // The host has already torn down this listener.
      }
    }
  }

  // No wall-clock deadline here either. A queued step or a stopped native turn
  // may still take time to settle; the host Stop control or entry.signal ends
  // the wait.
  async function waitForIdle(agent, signal) {
    const wake = createWakeSignal()
    const disposers = [
      addWakeListener('agent/status', (payload) => payload?.agent?.id === agent.id, wake),
      addWakeListener('session/event', (session, event) => (
        session?.id === agent.id && event?.type === 'turn/end'
      ), wake),
    ]
    try {
      while (true) {
        if (signal?.aborted) {
          const error = new Error('The branch generation was cancelled.')
          error.code = 'aborted'
          throw error
        }
        const events = [...(await agent.session.readEvents())]
        if (agent.status !== 'running' && !hasPendingInput(agent) && !isBusyEvents(events)) return events
        await wake.wait(IDLE_POLL_MS)
      }
    } finally {
      disposeAll(disposers)
    }
  }

  async function generateText(ctxValue, request, signal) {
    const llm = requireService(ctxValue, 'llm')
    let text = ''
    let fallback = ''
    let sawDelta = false
    let failure
    let finished = false
    try {
      const stream = llm.stream({ ...request, signal })
      for await (const chunk of stream) {
        if (signal.aborted) {
          const error = new Error('The branch generation was cancelled.')
          error.code = 'aborted'
          error.partialText = (sawDelta ? text : fallback).trim()
          throw error
        }
        if (chunk.type === 'text-delta') {
          if (typeof chunk.text === 'string') {
            sawDelta = true
            text += chunk.text
          }
        } else if (chunk.type === 'block-end' && chunk.block?.type === 'text' && typeof chunk.block.text === 'string') {
          fallback += chunk.block.text
        } else if (chunk.type === 'finish') {
          finished = true
          if (chunk.reason?.kind === 'error' || chunk.reason?.kind === 'aborted') {
            failure = chunk.reason.failure ?? new Error(`model call finished with ${chunk.reason.kind}`)
          }
        }
      }
    } catch (error) {
      if (error !== null && typeof error === 'object' && error.partialText === undefined) {
        error.partialText = (sawDelta ? text : fallback).trim()
      }
      throw error
    }
    if (failure !== undefined) {
      const error = new Error(errorText(failure))
      error.code = 'regenerate-failed'
      error.partialText = (sawDelta ? text : fallback).trim()
      throw error
    }
    const answer = (sawDelta ? text : fallback).trim()
    if (answer === '') {
      const error = new Error('The model returned no text for the new branch.')
      error.code = 'empty-answer'
      error.partialText = ''
      throw error
    }
    if (!finished) {
      // Some adapters end a successful stream without a finish chunk; nonempty
      // text is still a usable answer.
    }
    return answer
  }

  function continuationToolCallId(block) {
    if (block?.type !== 'tool-call') return undefined
    if (typeof block.id === 'string') return block.id
    return typeof block.callId === 'string' ? block.callId : undefined
  }

  /**
   * Build the exact context leading into the target answer. The target
   * assistant message keeps all of its content blocks except tool calls with
   * no leading result message. A retained tool call carries its matching tool
   * result messages immediately afterwards.
   */
  function continuationMessagesFor(agent, targetMessageId, sourceContent) {
    const derived = agent.session.deriveMessages().filter(message => (
      !isPluginCarrierMessage(message) && !isHiddenPlaceholderMessage(message)
    ))
    const targetIndex = derived.findIndex(message => (
      message.role === 'assistant' && String(message.id) === targetMessageId
    ))
    if (targetIndex < 0) {
      throw new HttpError(409, 'not-available', 'This reply is no longer in the model context.')
    }
    const after = derived.slice(targetIndex + 1)
    const completedToolCalls = new Set()
    for (const message of after) {
      if (message.role !== 'tool') break
      if (typeof message.toolCallId === 'string') completedToolCalls.add(message.toolCallId)
    }
    const content = continuationPrefixBlocks(sourceContent, completedToolCalls)
    if (content === undefined || content.length === 0) {
      throw new HttpError(409, 'not-available', 'This reply has no content that can be used as a continuation prefix.')
    }
    const retainedToolCalls = new Set()
    for (const block of content) {
      const id = continuationToolCallId(block)
      if (id !== undefined) retainedToolCalls.add(id)
    }
    const results = []
    for (const message of after) {
      if (message.role !== 'tool') break
      if (retainedToolCalls.has(message.toolCallId)) results.push(message)
    }
    const plain = (message) => {
      const kind = message?.source?.kind
      if (message?.role !== 'user'
        || (kind !== 'goal' && kind !== 'tool-goal' && kind !== GOAL_REPLAY_SOURCE_KIND)) return message
      return { ...message, source: { kind: 'user' } }
    }
    return {
      content,
      messages: [
        ...derived.slice(0, targetIndex),
        { ...derived[targetIndex], content },
        ...results,
      ].map(plain),
    }
  }

  /**
   * DeepSeek's official prefix continuation uses the Chat Completions beta
   * endpoint (`prefix: true` on the last assistant message). The normal DSH
   * DeepSeek route speaks Anthropic Messages, whose trailing assistant message
   * is only ordinary history and therefore does not force a continuation.
   */
  function deepseekPrefixRequestBody(request, sourceMessages = request.messages) {
    const messages = chatPrefixCompletionMessages(sourceMessages)
    if (messages === undefined) return undefined
    const body = {
      model: request.model,
      messages,
      stream: true,
      ...(Number.isFinite(request.maxTokens) && request.maxTokens > 0 ? { max_tokens: request.maxTokens } : {}),
    }
    if (request.reasoningEffort === 'off' || request.reasoningEffort === 'none') {
      body.thinking = { type: 'disabled' }
    } else if (typeof request.reasoningEffort === 'string') {
      const efforts = {
        minimal: 'low', low: 'low', medium: 'high', high: 'high',
        xhigh: 'high', max: 'max', ultra: 'max',
      }
      const effort = efforts[request.reasoningEffort]
      if (effort !== undefined) {
        body.thinking = { type: 'enabled' }
        body.reasoning_effort = effort
      }
    }
    return body
  }

  async function generateDeepSeekPrefixContinuation(prefix, signal, onProgress) {
    const entries = []
    const toolEntries = new Map()
    let textBlock
    let reasoningBlock
    const blocks = () => entries.map(entry => {
      if (entry.type === 'tool-call') {
        return {
          type: 'tool-call',
          ...(typeof entry.id === 'string' && entry.id !== '' ? { id: entry.id } : {}),
          name: entry.name,
          arguments: entry.arguments,
        }
      }
      return { type: entry.type, text: entry.text }
    })
    const publishProgress = () => {
      if (typeof onProgress !== 'function') return
      onProgress({
        text: typeof textBlock?.text === 'string' ? textBlock.text : '',
        reasoning: reasoningBlock !== undefined && reasoningBlock.text !== '',
      })
    }
    let finishReason = null
    let sawDone = false
    const abort = () => Object.assign(new Error('The continuation was cancelled.'), { code: 'continuation-aborted' })
    try {
      const response = await fetch(prefix.endpoint, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'text/event-stream',
          ...prefix.headers,
        },
        body: JSON.stringify(prefix.body),
        signal,
      })
      if (!response.ok) {
        let detail = ''
        try {
          detail = await response.text()
          const parsed = JSON.parse(detail)
          detail = parsed?.error?.message ?? parsed?.message ?? detail
        } catch { /* keep the raw response text */ }
        if (response.status === 401 && typeof prefix.reject === 'function') {
          try { await prefix.reject() } catch { /* credential invalidation is best-effort */ }
        }
        throw new Error(`DeepSeek prefix completion failed (HTTP ${response.status})${detail ? `: ${String(detail).slice(0, 500)}` : ''}`)
      }
      if (response.body === null || response.body === undefined) {
        throw new Error('DeepSeek prefix completion returned no response body.')
      }
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      const handleData = data => {
        if (data === '[DONE]') return true
        if (data === '') return false
        let chunk
        try { chunk = JSON.parse(data) } catch {
          throw new Error('DeepSeek prefix completion returned invalid streaming data.')
        }
        if (chunk?.error !== undefined) {
          throw new Error(chunk.error?.message ?? 'DeepSeek prefix completion failed.')
        }
        const choice = Array.isArray(chunk?.choices) ? chunk.choices[0] : undefined
        if (choice === undefined) return false
        const delta = choice.delta ?? {}
        let progressed = false
        if (typeof delta.reasoning_content === 'string' && delta.reasoning_content !== '') {
          if (reasoningBlock === undefined) {
            reasoningBlock = { type: 'reasoning', text: '' }
            entries.push(reasoningBlock)
          }
          reasoningBlock.text += delta.reasoning_content
          progressed = true
        }
        if (typeof delta.content === 'string' && delta.content !== '') {
          if (textBlock === undefined) {
            textBlock = { type: 'text', text: '' }
            entries.push(textBlock)
          }
          textBlock.text += delta.content
          progressed = true
        }
        if (Array.isArray(delta.tool_calls)) {
          for (let index = 0; index < delta.tool_calls.length; index += 1) {
            const call = delta.tool_calls[index]
            const key = Number.isInteger(call?.index) ? call.index : index
            let entry = toolEntries.get(key)
            if (entry === undefined) {
              entry = { type: 'tool-call', id: '', name: '', arguments: '' }
              toolEntries.set(key, entry)
              entries.push(entry)
            }
            if (typeof call?.id === 'string' && call.id !== '') entry.id = call.id
            if (typeof call?.function?.name === 'string') entry.name += call.function.name
            if (typeof call?.function?.arguments === 'string') entry.arguments += call.function.arguments
          }
        }
        if (choice.finish_reason !== null && choice.finish_reason !== undefined) {
          finishReason = String(choice.finish_reason)
        }
        if (progressed) publishProgress()
        return false
      }
      while (!sawDone) {
        if (signal.aborted) throw abort()
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        let newline
        while ((newline = buffer.indexOf('\n')) >= 0) {
          const line = buffer.slice(0, newline).replace(/\r$/u, '')
          buffer = buffer.slice(newline + 1)
          if (!line.startsWith('data:')) continue
          if (handleData(line.slice(5).trim())) {
            sawDone = true
            break
          }
        }
      }
      if (!sawDone) {
        buffer += decoder.decode()
        for (const line of buffer.split(/\r?\n/u)) {
          if (!line.startsWith('data:')) continue
          if (handleData(line.slice(5).trim())) { sawDone = true; break }
        }
      }
      if (signal.aborted) throw abort()
      if (!sawDone) throw new Error('DeepSeek prefix completion stream ended before completion.')
      if (['content_filter', 'insufficient_system_resource', 'aborted'].includes(finishReason)) {
        throw new Error(`DeepSeek prefix completion ended with ${finishReason}.`)
      }
      if (entries.length === 0) {
        const lastMessage = prefix.body.messages.at(-1)
        if (prefix.retriedEmpty !== true && lastMessage?.role === 'assistant'
          && typeof lastMessage.content === 'string') {
          const content = lastMessage.content.endsWith('\n')
            ? `${lastMessage.content}\n`
            : `${lastMessage.content}\n\n`
          return await generateDeepSeekPrefixContinuation({
            ...prefix,
            retriedEmpty: true,
            body: {
              ...prefix.body,
              messages: [
                ...prefix.body.messages.slice(0, -1),
                { ...lastMessage, content },
              ],
            },
          }, signal, onProgress)
        }
        throw Object.assign(new Error('The model returned no content for the continuation.'), { code: 'empty-answer' })
      }
      return { blocks: blocks() }
    } catch (error) {
      if (error !== null && typeof error === 'object' && error.partialBlocks === undefined) {
        error.partialBlocks = blocks()
      }
      throw error
    }
  }

  /**
   * Assemble a continuation stream without losing reasoning blocks or the
   * exact boundary whitespace. This follows DSH's BlockAssembler rules for
   * text, reasoning, and tool-call blocks but only retains the pieces needed
   * by this one-shot continuation request.
   */
  async function generateContinuation(ctxValue, request, signal, onProgress) {
    const llm = requireService(ctxValue, 'llm')
    const partials = new Map()
    const order = []
    let failure
    let finish
    let usage
    const ensure = (index, type) => {
      let partial = partials.get(index)
      if (partial === undefined) {
        partial = { type, text: '', arguments: '', id: undefined, name: undefined, block: undefined }
        partials.set(index, partial)
        order.push(index)
      }
      return partial
    }
    const blocks = () => order.map(index => {
      const partial = partials.get(index)
      if (partial.block !== undefined) return blockClone(partial.block)
      if (partial.type === 'text' || partial.type === 'reasoning') {
        return { type: partial.type, text: partial.text }
      }
      if (partial.type === 'tool-call') {
        return {
          type: 'tool-call',
          ...(partial.id === undefined ? {} : { id: partial.id }),
          name: partial.name ?? '',
          arguments: partial.arguments,
        }
      }
      return undefined
    }).filter(block => block !== undefined)
    const publishProgress = () => {
      if (typeof onProgress !== 'function') return
      const current = blocks()
      onProgress({
        text: current.filter(block => block?.type === 'text' && typeof block.text === 'string')
          .map(block => block.text).join(''),
        reasoning: current.some(block => (
          block?.type === 'reasoning' && typeof block.text === 'string' && block.text !== ''
        )),
      })
    }
    try {
      const stream = llm.stream({ ...request, signal })
      for await (const chunk of stream) {
        if (signal.aborted) {
          const error = new Error('The continuation was cancelled.')
          error.code = 'continuation-aborted'
          error.partialBlocks = blocks()
          throw error
        }
        if (chunk.type === 'block-start') {
          ensure(chunk.index, chunk.blockType)
        } else if (chunk.type === 'text-delta' || chunk.type === 'reasoning-delta') {
          const partial = ensure(chunk.index, chunk.type === 'text-delta' ? 'text' : 'reasoning')
          if (partial.block === undefined) partial.text += chunk.text
        } else if (chunk.type === 'tool-call-delta') {
          const partial = ensure(chunk.index, 'tool-call')
          if (partial.block === undefined) {
            partial.id = chunk.id
            if (chunk.name !== undefined) partial.name = chunk.name
            partial.arguments += chunk.argumentsDelta
          }
        } else if (chunk.type === 'block-end') {
          const partial = ensure(chunk.index, chunk.block?.type ?? 'unknown')
          if (partial.block === undefined && chunk.block !== undefined) partial.block = blockClone(chunk.block)
        } else if (chunk.type === 'usage') {
          usage = chunk.usage
        } else if (chunk.type === 'finish') {
          finish = chunk.reason
          if (finish?.kind === 'error' || finish?.kind === 'aborted') {
            failure = finish.failure ?? new Error(`model call finished with ${finish.kind}`)
          }
        }
        publishProgress()
      }
    } catch (error) {
      if (error !== null && typeof error === 'object' && error.partialBlocks === undefined) {
        error.partialBlocks = blocks()
      }
      throw error
    }
    if (failure !== undefined) {
      const error = new Error(errorText(failure))
      error.code = finish?.kind === 'aborted' ? 'continuation-aborted' : 'continuation-failed'
      error.partialBlocks = blocks()
      throw error
    }
    const answer = blocks()
    if (answer.length === 0) {
      const error = new Error('The model returned no content for the continuation.')
      error.code = 'empty-answer'
      error.partialBlocks = []
      throw error
    }
    return { blocks: answer, usage }
  }

  function blockClone(block) {
    return block === null || typeof block !== 'object' ? block : structuredClone(block)
  }

  function buildGenerationMessages(agent, userMessageId, replacement) {
    // Find the prompt before filtering hidden placeholders: regenerating a
    // hidden version deliberately reuses its prompt to create a new visible
    // sibling, and the caller supplies that prompt as `replacement`.
    const derived = agent.session.deriveMessages()
    const promptIndex = derived.findIndex(message => String(message.id) === userMessageId)
    if (promptIndex === -1) {
      throw new HttpError(409, 'not-available', 'The prompt is no longer in the model history.')
    }
    if (replacement !== undefined) derived[promptIndex] = replacement
    let end = derived.length
    for (let i = promptIndex + 1; i < derived.length; i += 1) {
      if (derived[i].role === 'assistant') {
        end = i
        break
      }
    }
    return derived.slice(0, end).filter(message => (
      !isPluginCarrierMessage(message) && !isHiddenPlaceholderMessage(message)
    ))
  }

  function finishGeneration(sessionId, entry, error) {
    const current = generations.get(sessionId)
    if (current !== entry) return
    entry.pending = false
    entry.finishedAt = Date.now()
    entry.controller = undefined
    if (error === undefined) {
      entry.error = undefined
    } else {
      entry.error = {
        code: typeof error?.code === 'string' ? error.code : 'regenerate-failed',
        message: errorText(error),
      }
    }
    notifyContinuationProgress(sessionId)
  }

  async function finalizeDirectUnfinished(sessionId, entry, plan, partialText) {
    return withSessionLock(sessionId, async () => {
      const agent = await liveAgentFor(ctx, sessionId)
      const events = [...(await agent.session.readEvents())]
      const nodes = surfaceNodesFor(ctx, sessionId, events)
      const index = indexEvents(events)
      const messages = surfaceMessages(nodes, index)
      const prompt = messages.find(message => (
        message.role === 'user'
        && message.messageId === plan.promptMessageId
        && message.seq === plan.promptSeq
      ))
      const closing = messages.find(message => (
        message.role === 'assistant'
        && message.messageId === plan.assistantMessageId
        && message.seq === plan.assistantSeq
      ))
      if (prompt === undefined || closing === undefined
        || prompt.turn !== plan.turn
        || closingAssistantOfTurn(messages, prompt.turn)?.messageId !== closing.messageId) {
        return { preserved: false, reason: 'target-moved' }
      }
      const table = await getHydratedExchangeTable({ sessionId, events })
      const { key, previous } = await exchangeForPair({ table, sessionId, prompt, closing })
      if ((previous === undefined && plan.branch1IdAtStart !== undefined)
        || (previous !== undefined && previous.activeBranch1Id !== plan.branch1IdAtStart)) {
        return { preserved: false, reason: 'branch-changed' }
      }
      const promptText = contentForRole(prompt).text
      const closingContent = contentForRole(closing).content
      const assistantText = contentForRole(closing).text
      const base = previous ?? newExchange({
        key, sessionId, prompt, closing, userText: promptText, assistantText, assistantContent: closingContent,
      })
      const partialContent = regeneratedAssistantContent(closingContent, partialText)
      const partialImageTexts = carriedImageTexts(base, partialContent)
      let next
      if (plan.replaceBranch2 !== undefined) {
        if (previous === undefined || activeBranch1Of(previous)?.id !== plan.replaceBranch2.branch1Id) {
          return { preserved: false, reason: 'branch-changed' }
        }
        next = replaceBranch2(base, {
          ...plan.replaceBranch2,
          id: randomUUID(),
          text: partialText,
          kind: 'unfinished',
          content: partialContent,
          ...(partialImageTexts === undefined ? {} : { imageTexts: partialImageTexts }),
          now: Date.now(),
        })
      } else {
        next = addBranch2(base, {
          id: randomUUID(),
          text: partialText,
          kind: 'unfinished',
          content: partialContent,
          ...(partialImageTexts === undefined ? {} : { imageTexts: partialImageTexts }),
          now: Date.now(),
        })
      }
      await commitExchange({
        session: agent.session,
        table,
        key,
        previous,
        next,
        prompt,
        closing,
        promptText,
        assistantText,
        nodes,
        index,
      })
      const branchSync = await syncDescendantsLocked({
        sessionId,
        agent,
        table,
        target: next,
      })
      const synced = branchSync.target ?? next
      const branch1 = activeBranch1Of(next)
      entry.result = {
        messageId: synced.assistantMessageId,
        branch1: {
          index: branch1IndexOf(next) + 1,
          total: next.branch1s.length,
        },
        branch2: {
          index: branch2IndexOf(branch1) + 1,
          total: branch1.branch2s.length,
        },
      }
      return { preserved: true }
    })
  }

  async function executeGeneration(sessionId, entry, plan) {
    try {
      const answer = await generateText(ctx, plan.request, entry.signal)
      const eventsAfter = await withSessionLock(sessionId, async () => {
        const agent = await liveAgentFor(ctx, sessionId)
        await waitForIdle(agent, entry.signal)
        const events = [...(await agent.session.readEvents())]
        const nodes = surfaceNodesFor(ctx, sessionId, events)
        const index = indexEvents(events)
        const messages = surfaceMessages(nodes, index)
        const prompt = messages.find(message => message.messageId === plan.promptMessageId && message.role === 'user')
        const closing = messages.find(message => message.messageId === plan.assistantMessageId && message.role === 'assistant')
        if (prompt === undefined || closing === undefined) {
          throw new HttpError(409, 'target-gone', 'The target turn is no longer available.')
        }
        if (!closingAssistantOfTurn(messages, prompt.turn) || closingAssistantOfTurn(messages, prompt.turn).messageId !== closing.messageId) {
          throw new HttpError(409, 'target-gone', 'The target reply is no longer the closing reply of its turn.')
        }
        if (prompt.turn !== plan.turn || closing.seq !== plan.assistantSeq || prompt.seq !== plan.promptSeq) {
          throw new HttpError(409, 'target-gone', 'The target turn moved while the reply was being generated.')
        }
        const table = await getHydratedExchangeTable({ sessionId, events })
        const { key, previous } = await exchangeForPair({ table, sessionId, prompt, closing })
        if (previous !== undefined && previous.activeBranch1Id !== plan.branch1IdAtStart) {
          throw new HttpError(409, 'target-gone', 'The active branch changed while the reply was being generated.')
        }
        if (previous === undefined && plan.branch1IdAtStart !== undefined) {
          throw new HttpError(409, 'target-gone', 'The branch history disappeared while the reply was being generated.')
        }
        const promptText = contentForRole(prompt).text
        const closingContent = contentForRole(closing).content
        const assistantText = contentForRole(closing).text
        const base = previous ?? newExchange({
          key, sessionId, prompt, closing, userText: promptText, assistantText, assistantContent: closingContent,
        })
        const answerContent = regeneratedAssistantContent(closingContent, answer)
        const answerImageTexts = carriedImageTexts(base, answerContent)
        let next
        if (plan.replaceBranch2 !== undefined) {
          if (previous === undefined || activeBranch1Of(previous)?.id !== plan.replaceBranch2.branch1Id) {
            throw new HttpError(409, 'target-gone', 'The new question version moved before its automatic reply could be saved.')
          }
          next = replaceBranch2(base, {
            ...plan.replaceBranch2,
            id: randomUUID(),
            text: answer,
            kind: 'regenerate',
            content: answerContent,
            ...(answerImageTexts === undefined ? {} : { imageTexts: answerImageTexts }),
            now: Date.now(),
          })
        } else {
          next = addBranch2(base, {
            id: randomUUID(),
            text: answer,
            kind: 'regenerate',
            content: answerContent,
            ...(answerImageTexts === undefined ? {} : { imageTexts: answerImageTexts }),
            now: Date.now(),
          })
        }
        let warnings = await commitExchange({
          session: agent.session,
          table,
          key,
          previous,
          next,
          prompt,
          closing,
          promptText,
          assistantText,
          nodes,
          index,
        })
        const branchSync = await syncDescendantsLocked({
          sessionId,
          agent,
          table,
          target: next,
        })
        if (branchSync.warnings.length > 0) warnings = [...new Set([...warnings, ...branchSync.warnings])]
        return { warnings, events }
      })
      finishGeneration(sessionId, entry, undefined)
      return eventsAfter
    } catch (error) {
      if (error?.partialText !== undefined) {
        try {
          const preserved = await finalizeDirectUnfinished(sessionId, entry, plan, error.partialText)
          if (preserved?.preserved !== true) {
            entry.preserveWarning = 'unfinished-not-preserved'
            logWarn(ctx, `[${PLUGIN_ID}] could not preserve the unfinished direct reply: ${preserved?.reason ?? 'unknown reason'}`)
          }
        } catch (preserveError) {
          entry.preserveWarning = 'unfinished-not-preserved'
          logWarn(ctx, `[${PLUGIN_ID}] could not preserve the unfinished direct reply: ${errorText(preserveError)}`)
        }
      }
      finishGeneration(sessionId, entry, error)
      if (entry.signal?.aborted !== true) {
        logWarn(ctx, `[${PLUGIN_ID}] branch regeneration failed: ${errorText(error)}`)
      }
    }
  }

  async function regenerate(body, options = {}) {
    const sessionId = requireSessionId(body.sessionId)
    const messageId = requireBodyString(body.messageId, 'messageId')
    const requestedPromptRequestId = optionalPromptRequestId(body.promptRequestId)
    await ensureReady()
    const started = await withSessionLock(sessionId, async () => {
      assertNoGeneration(sessionId)
      await recoverNativeOperationsLocked(sessionId, { requireSettled: true })
      const agent = await liveAgentFor(ctx, sessionId)
      const events = [...(await agent.session.readEvents())]
      assertWritableSession(agent, events)
      const nodes = surfaceNodesFor(ctx, sessionId, events)
      const index = indexEvents(events)
      const messages = surfaceMessages(nodes, index)
      const table = await getHydratedExchangeTable({ sessionId, events })
      await ensureTreeLocked({ sessionId, table, index, messages })
      const { item, prompt, closing: primaryClosing, answer, closed } = await resolveLivePair({
        sessionId, messageId, events, nodes, index, messages,
      })
      const retryFromPrompt = item.role === 'user'
      const closing = retryFromPrompt ? answer : primaryClosing
      if (retryFromPrompt) {
        if (primaryClosing !== undefined) {
          throw new HttpError(409, 'unsupported', 'Only a reply without final text can be regenerated from its prompt.')
        }
        validatePair({ prompt, closing, closed, item, role: 'user', action: 'regenerate' })
      } else {
        validatePair({ prompt, closing, closed, item, role: 'assistant', action: 'regenerate' })
        const text = contentForRole(closing)
        if (!assistantCanRegenerateContent(text.content)) {
          throw new HttpError(409, 'not-available', 'This reply does not have a single regenerable text block.')
        }
      }
      const answerText = contentForRole(closing)
      if (!retryFromPrompt && !assistantCanRegenerateContent(answerText.content)) {
        throw new HttpError(409, 'not-available', 'This reply does not have a single regenerable text block.')
      }
      const promptText = contentForRole(prompt)
      const promptHasAttachments = Array.isArray(promptText.content)
        && promptText.content.some(block => (block?.type === 'image' || block?.type === 'file')
          && block.attachment !== undefined)
      if (promptText.text.trim() === '' && !promptHasAttachments) {
        throw new HttpError(409, 'not-available', 'This prompt has no text that can root a branch.')
      }
      const selection = sourceSelection(ctx, agent, events)
      if (selection === undefined) {
        throw new HttpError(409, 'model-unavailable', 'The session has no model selection for a new reply.')
      }
      const { key: previousKey, previous } = await exchangeForPair({ table, sessionId, prompt, closing })
      const branch1 = previous === undefined ? undefined : activeBranch1Of(previous)
      const branch1Text = branch1 === undefined ? promptText.text : branch1.text
      const replaceBranch2Target = options.replaceFirstBranch2 === true
        ? (() => {
            const active = previous === undefined ? undefined : activeBranch1Of(previous)
            const first = active?.branch2s?.[0]
            if (active === undefined || first === undefined) {
              throw new HttpError(409, 'not-available', 'The new question version has no initial reply to replace.')
            }
            return { branch1Id: active.id, branch2Id: first.id }
          })()
        : undefined
      const sessionController = ctx.get('sessionController')
      const nativeContent = typeof sessionController?.prompt === 'function'
        ? await nativePromptContent(prompt.event, branch1Text, sessionId, branch1?.attachments)
        : undefined
      if (nativeContent === undefined && Array.isArray(branch1?.attachments)) {
        throw new HttpError(409, 'attachment-failed', 'The edited prompt attachments could not be re-admitted for native regeneration.')
      }
      if (retryFromPrompt && nativeContent === undefined) {
        throw new HttpError(409, 'native-required', 'This unfinished reply can only be regenerated through the native streaming path.')
      }
      if (nativeContent !== undefined) {
        const startIndex = nodes.indexOf(prompt.seq)
        if (startIndex < 0) {
          throw new HttpError(409, 'not-on-surface', 'The prompt is no longer on the current model surface.')
        }
        const shadowed = nodes.slice(startIndex)
        const maskedTurns = [...new Set(shadowed
          .map(seq => index.turnOf.get(seq))
          .filter(turn => typeof turn === 'number' && turn > 0))]
        const prefixLastSeq = startIndex > 0 ? nodes[startIndex - 1] : null
        const operationId = randomUUID()
        const promptRequestId = requestedPromptRequestId ?? randomUUID()
        const plan = {
          sessionId,
          operationId,
          promptRequestId,
          targetPromptSeq: prompt.seq,
          targetPromptMessageId: prompt.messageId,
          targetAssistantSeq: closing.seq,
          targetAssistantMessageId: closing.messageId,
          targetTurn: prompt.turn,
          prefixLastSeq,
          shadowed,
          maskedTurns,
          previousExchange: previous === undefined ? undefined : structuredClone(previous),
          previousKey,
          branch1Text,
          previousAssistantText: answerText.text,
          requestContent: nativeContent,
          replaceBranch2: replaceBranch2Target,
        }
        try {
          await appendNativeOperationJournal(agent.session, plan)
        } catch (error) {
          throw new HttpError(
            503,
            'branch-record-failed',
            `The native regeneration could not be recorded durably before changing the conversation: ${errorText(error)}`,
          )
        }
        const carrier = shadowCarrier({
          id: randomUUID(),
          operationId,
          requestId: promptRequestId,
          targetPromptSeq: prompt.seq,
          targetAssistantSeq: closing.seq,
          targetTurn: prompt.turn,
          maskedTurns,
        })
        let carrierSeq
        try {
          const appended = appendSurfaceReplacement(agent, 'user/message', carrier, {
            surfaceOp: {
              op: 'replace',
              startSeq: shadowed[0],
              endSeq: shadowed[shadowed.length - 1],
            },
            sourceEventSeqs: shadowed,
          })
          carrierSeq = appended.replacement.seq
        } catch (error) {
          await appendNativeOperationSettlement(agent.session, operationId, 'aborted')
          if (typeof runtime.flush === 'function') {
            try { await runtime.flush(agent.session) } catch { /* best effort */ }
          }
          throw new HttpError(500, 'branch-record-failed', `The session refused the native regeneration mask: ${errorText(error)}`)
        }
        plan.carrierSeq = carrierSeq
        const controller = new AbortController()
        const entry = {
          pending: true,
          native: true,
          targetMessageId: closing.messageId,
          startedAt: Date.now(),
          controller,
          signal: controller.signal,
          branch1IdAtStart: previous?.activeBranch1Id,
          operationId,
          promptRequestId,
          phase: 'masked',
          plan,
        }
        generations.set(sessionId, entry)
        return { entry, native: true }
      }
      const requestMessages = buildGenerationMessages(
        agent,
        prompt.messageId,
        previous !== undefined && isActivePairHidden(previous)
          ? applyVariantContent(prompt.event, undefined, branch1Text) ?? prompt.event.data
          : undefined,
      )
      const request = {
        provider: selection.provider,
        model: selection.model,
        ...(selection.reasoningEffort === undefined ? {} : { reasoningEffort: selection.reasoningEffort }),
        ...(Number.isFinite(agent?.options?.maxTokens) ? { maxTokens: agent.options.maxTokens } : {}),
        messages: requestMessages,
        sessionId,
      }
      const controller = new AbortController()
      const entry = {
        pending: true,
        targetMessageId: closing.messageId,
        startedAt: Date.now(),
        controller,
        signal: controller.signal,
        branch1IdAtStart: previous?.activeBranch1Id,
      }
      generations.set(sessionId, entry)
      const plan = {
        request,
        turn: prompt.turn,
        promptSeq: prompt.seq,
        promptMessageId: prompt.messageId,
        assistantSeq: closing.seq,
        assistantMessageId: closing.messageId,
        branch1IdAtStart: previous?.activeBranch1Id,
        replaceBranch2: replaceBranch2Target,
      }
      return { entry, plan, native: false }
    })
    if (started.native) {
      void runNativeRegeneration(sessionId, started.entry)
    } else {
      void executeGeneration(sessionId, started.entry, started.plan)
    }
    const view = await state(sessionId)
    return {
      ok: true,
      pending: view.generation?.pending === true,
      targetMessageId: messageId,
      state: view,
      ...(started.native ? { native: true } : {}),
    }
  }

  async function completeContinuation(sessionId, entry, plan, addedBlocks, kind) {
    return withSessionLock(sessionId, async () => {
      const agent = await liveAgentFor(ctx, sessionId)
      const events = [...(await agent.session.readEvents())]
      const nodes = surfaceNodesFor(ctx, sessionId, events)
      const index = indexEvents(events)
      const messages = surfaceMessages(nodes, index)
      const prompt = messages.find(message => (
        message.role === 'user'
        && message.messageId === plan.promptMessageId
        && message.seq === plan.promptSeq
      ))
      const closing = messages.find(message => (
        message.role === 'assistant'
        && message.messageId === plan.assistantMessageId
        && message.seq === plan.assistantSeq
      ))
      if (prompt === undefined || closing === undefined
        || prompt.turn !== plan.turn
        || answerAnchorOfTurn(messages, prompt.turn, index)?.messageId !== closing.messageId) {
        throw new HttpError(409, 'target-gone', 'The continuation target moved while its text was being generated.')
      }
      const table = await getHydratedExchangeTable({ sessionId, events })
      const { key, previous } = await exchangeForPair({ table, sessionId, prompt, closing })
      if ((previous === undefined && plan.branch1IdAtStart !== undefined)
        || (previous !== undefined && previous.activeBranch1Id !== plan.branch1IdAtStart)) {
        throw new HttpError(409, 'target-gone', 'The active branch changed while the continuation was being generated.')
      }
      const promptText = contentForRole(prompt).text
      const closingContent = contentForRole(closing).content
      const assistantText = contentForRole(closing).text
      const base = previous ?? newExchange({
        key, sessionId, prompt, closing, userText: promptText, assistantText, assistantContent: closingContent,
      })
      const nextContent = appendContinuationBlocks(plan.sourceContent, addedBlocks)
      if (nextContent === undefined || nextContent.length === 0) {
        throw new HttpError(409, 'not-available', 'The continuation produced no content.')
      }
      const carriedTexts = carriedImageTexts(base, nextContent)
      const overwriteOldBranch2Id = plan.overwrite === true ? activeBranch2IdOf(base) : undefined
      const inheritedUsage = activeBranch2Of(activeBranch1Of(base))?.usage
      const next = addBranch2(base, {
        id: randomUUID(),
        text: extractText(nextContent),
        kind,
        ...(inheritedUsage === undefined ? {} : { usage: inheritedUsage }),
        content: nextContent,
        now: Date.now(),
        ...(carriedTexts === undefined ? {} : { imageTexts: carriedTexts }),
      })
      const overwriteNewBranch2Id = plan.overwrite === true ? activeBranch2IdOf(next) : undefined
      let warnings = await commitExchange({
        session: agent.session,
        table,
        key,
        previous,
        next,
        prompt,
        closing,
        promptText,
        assistantText,
        nodes,
        index,
      })
      if (overwriteOldBranch2Id !== undefined && overwriteNewBranch2Id !== undefined) {
        await reparentBranch2Children(table, sessionId, overwriteOldBranch2Id, overwriteNewBranch2Id)
      }
      const branchSync = await syncDescendantsLocked({
        sessionId,
        agent,
        table,
        target: next,
      })
      if (branchSync.warnings.length > 0) warnings = [...new Set([...warnings, ...branchSync.warnings])]
      let synced = branchSync.target ?? next
      if (overwriteOldBranch2Id !== undefined && overwriteNewBranch2Id !== undefined) {
        synced = moveNewBranch2IntoOldSlot(synced, overwriteOldBranch2Id, overwriteNewBranch2Id)
        await table.put(synced.id, synced)
      }
      const branch1 = activeBranch1Of(synced)
      entry.result = {
        messageId: synced.assistantMessageId,
        branch1: {
          index: branch1IndexOf(next) + 1,
          total: next.branch1s.length,
        },
        branch2: {
          index: branch2IndexOf(branch1) + 1,
          total: branch1.branch2s.length,
        },
      }
      return { warnings, events }
    })
  }

  /**
   * Turn the currently displayed reply version into the continuation and keep
   * its previous content as a sibling immediately before it. Keeping the
   * active branch's id and surface anchors means no path replay is needed
   * when generation starts or ends.
   */
  async function beginContinuationBranch({
    sessionId, agent, table, previous, key, prompt, closing, sourceContent, nodes, index, overwrite = false,
  }) {
    const promptText = contentForRole(prompt).text
    const closingContent = contentForRole(closing).content
    const assistantText = contentForRole(closing).text
    const base = previous ?? newExchange({
      key, sessionId, prompt, closing, userText: promptText, assistantText, assistantContent: closingContent,
    })
    const priorImageTexts = carriedImageTexts(base, sourceContent)
    const next = structuredClone(base)
    const branch1 = activeBranch1Of(next)
    const active = activeBranch2Of(branch1)
    if (branch1 === undefined || active === undefined) {
      throw new HttpError(409, 'not-available', 'The displayed reply has no branch record to continue.')
    }
    const previousBranch2Id = randomUUID()
    const previousBranch = structuredClone(active)
    previousBranch.id = previousBranch2Id
    previousBranch.messageId = previousBranch2Id
    const activeIndex = branch1.branch2s.findIndex(entry => entry.id === active.id)
    if (activeIndex < 0) {
      throw new HttpError(409, 'not-available', 'The displayed reply is not in its branch record.')
    }
    branch1.branch2s.splice(activeIndex, 0, previousBranch)
    branch1.activeBranch2Id = active.id
    active.kind = 'continue'
    active.createdAt = Date.now()
    active.text = extractText(sourceContent)
    active.content = structuredClone(sourceContent)
    if (priorImageTexts === undefined) delete active.imageTexts
    else active.imageTexts = [...priorImageTexts]
    next.updatedAt = Date.now()
    const record = parseExchangeRecord(next)
    const warnings = await commitExchange({
      session: agent.session, table, key, previous, next: record, prompt, closing, promptText, assistantText,
      nodes, index,
    })
    let detachedDescendants = false
    if (overwrite !== true) {
      for (const entry of exchangeEntriesForSession(table, sessionId)) {
        if (entry.record.parentBranch2Id !== active.id) continue
        detachedDescendants = true
        await table.put(entry.key, parseExchangeRecord({
          ...entry.record,
          parentBranch2Id: previousBranch2Id,
          updatedAt: Date.now(),
        }))
      }
    }
    const syncedBranch1 = activeBranch1Of(record)
    const syncedBranch2 = activeBranch2Of(syncedBranch1)
    if (syncedBranch1 === undefined || syncedBranch2 === undefined) {
      throw new HttpError(409, 'target-gone', 'The continuation branch could not be materialized.')
    }
    return {
      branch1Id: syncedBranch1.id,
      branch2Id: syncedBranch2.id,
      branch1: syncedBranch1,
      previousBranch2Id,
      detachedDescendants,
      warnings,
      record,
    }
  }

  async function finishContinuationBranch(sessionId, entry, plan, addedBlocks, kind) {
    return withSessionLock(sessionId, async () => {
      const agent = await liveAgentFor(ctx, sessionId)
      const events = [...(await agent.session.readEvents())]
      const table = await getHydratedExchangeTable({ sessionId, events })
      const record = await table.get(plan.exchangeKey)
      if (record === undefined || record.sessionId !== sessionId
        || record.activeBranch1Id !== plan.branch1Id) {
        throw new HttpError(409, 'target-gone', 'The continuation branch moved while its text was being generated.')
      }
      const branch1 = activeBranch1Of(record)
      const active = activeBranch2Of(branch1)
      if (active === undefined || active.id !== plan.branch2Id) {
        throw new HttpError(409, 'target-gone', 'The continuation branch moved while its text was being generated.')
      }
      const nextContent = appendContinuationBlocks(plan.sourceContent, addedBlocks)
      if (nextContent === undefined || nextContent.length === 0) {
        throw new HttpError(409, 'not-available', 'The continuation produced no content.')
      }
      const carried = carriedImageTexts(record, nextContent)
      const updated = structuredClone(record)
      const updatedBranch1 = activeBranch1Of(updated)
      const updatedActive = activeBranch2Of(updatedBranch1)
      updatedActive.text = extractText(nextContent)
      updatedActive.content = structuredClone(nextContent)
      updatedActive.kind = kind
      if (carried === undefined) delete updatedActive.imageTexts
      else updatedActive.imageTexts = [...carried]
      updated.updatedAt = Date.now()
      let parsed = parseExchangeRecord(updated)
      await table.put(plan.exchangeKey, parsed)
      await runtime.appendVariant(agent.session, buildVariantRecordData([
        { seq: plan.promptSeq, messageId: plan.promptMessageId, text: updatedBranch1.text },
        {
          seq: plan.assistantSeq,
          messageId: plan.assistantMessageId,
          text: updatedActive.text,
          content: nextContent,
        },
      ]))
      let warnings = []
      if (typeof runtime.flush === 'function') {
        const flushed = await runtime.flush(agent.session)
        if (!flushed.flushed) warnings = ['branch-flush-failed']
      }
      if (plan.replayDetachedDescendants === true) {
        const branchSync = await syncDescendantsLocked({ sessionId, agent, table, target: parsed })
        if (branchSync.warnings.length > 0) warnings = [...new Set([...warnings, ...branchSync.warnings])]
        parsed = branchSync.target ?? parsed
      }
      try {
        const log = await readLog(ctx, sessionId)
        await syncLineageBranchState({
          sessionId,
          events: [...log.events],
          table,
          allowAnchors: true,
        })
      } catch (error) {
        logWarn(ctx, `[${PLUGIN_ID}] could not mirror a completed continuation into the lineage store: ${errorText(error)}`)
      }
      const finalBranch1 = activeBranch1Of(parsed)
      entry.result = {
        messageId: parsed.assistantMessageId,
        branch1: { index: branch1IndexOf(parsed) + 1, total: parsed.branch1s.length },
        branch2: { index: branch2IndexOf(finalBranch1) + 1, total: finalBranch1.branch2s.length },
      }
      return { warnings }
    })
  }

  async function alignDetachedContinuation(sessionId, plan) {
    if (plan.replayDetachedDescendants !== true) return
    await withSessionLock(sessionId, async () => {
      const agent = await liveAgentFor(ctx, sessionId)
      const events = [...(await agent.session.readEvents())]
      const table = await getHydratedExchangeTable({ sessionId, events })
      const record = await table.get(plan.exchangeKey)
      if (record === undefined || record.activeBranch1Id !== plan.branch1Id) return
      const branch1 = activeBranch1Of(record)
      if (branch1?.activeBranch2Id !== plan.branch2Id) return
      await syncDescendantsLocked({ sessionId, agent, table, target: record })
    })
  }

  async function executeContinuation(sessionId, entry, plan) {
    const publishProgress = (progress) => {
      if (entry.pending !== true) return
      const text = typeof progress?.text === 'string' ? progress.text : ''
      const reasoning = progress?.reasoning === true
      if (entry.continuationText === text && entry.continuationReasoning === reasoning) return
      entry.continuationText = text
      entry.continuationReasoning = reasoning
      notifyContinuationProgress(sessionId)
    }
    const announceLegacyFinalize = async () => {
      if (plan.replayAtFinish === true) await waitForContinuationFinalizeWindow(sessionId, entry)
    }
    try {
      const generated = plan.prefixCompletion === undefined
        ? await generateContinuation(ctx, plan.request, entry.signal, publishProgress)
        : await generateDeepSeekPrefixContinuation(plan.prefixCompletion, entry.signal, publishProgress)
      if (entry.signal?.aborted === true) {
        const cancelled = new Error('The continuation was cancelled.')
        cancelled.code = 'continuation-aborted'
        cancelled.partialBlocks = generated.blocks
        throw cancelled
      }
      if (plan.replayAtFinish === true) {
        await announceLegacyFinalize()
        await completeContinuation(sessionId, entry, plan, generated.blocks, 'continue')
      } else {
        await finishContinuationBranch(sessionId, entry, plan, generated.blocks, 'continue')
      }
      entry.finalizing = false
      finishGeneration(sessionId, entry, undefined)
    } catch (error) {
      const aborted = entry.signal?.aborted === true || error?.code === 'continuation-aborted'
      const partialBlocks = Array.isArray(error?.partialBlocks)
        ? error.partialBlocks.filter(block => (
          (block?.type === 'text' || block?.type === 'reasoning')
          && typeof block.text === 'string' && block.text.trim() !== ''
        ))
        : []
      if (aborted || partialBlocks.length > 0) {
        try {
          if (plan.replayAtFinish === true) {
            await announceLegacyFinalize()
            await completeContinuation(sessionId, entry, plan, partialBlocks, 'unfinished')
          } else {
            await finishContinuationBranch(sessionId, entry, plan, partialBlocks, 'unfinished')
          }
        } catch (preserveError) {
          logWarn(ctx, `[${PLUGIN_ID}] could not preserve the unfinished continuation: ${errorText(preserveError)}`)
        }
      }
      try {
        await alignDetachedContinuation(sessionId, plan)
      } catch (alignError) {
        logWarn(ctx, `[${PLUGIN_ID}] could not align continuation descendants: ${errorText(alignError)}`)
      }
      entry.finalizing = false
      if (aborted) {
        const cancelled = new Error('The continuation was cancelled.')
        cancelled.code = 'continuation-aborted'
        finishGeneration(sessionId, entry, cancelled)
      } else if (typeof error?.code !== 'string') {
        finishGeneration(sessionId, entry, Object.assign(new Error(errorText(error)), {
          code: 'continuation-failed',
        }))
      } else {
        finishGeneration(sessionId, entry, error)
      }
      if (!aborted) {
        logWarn(ctx, `[${PLUGIN_ID}] continuation failed: ${errorText(error)}`)
      }
    }
  }

  /**
   * Continue the selected assistant reply from its complete content prefix.
   * This is a direct model request: the preceding messages plus the target
   * assistant message are sent again, with no synthetic user prompt.
   */
  async function continueReply(body) {
    const sessionId = requireSessionId(body.sessionId)
    const messageId = requireBodyString(body.messageId, 'messageId')
    await ensureReady()
    const started = await withSessionLock(sessionId, async () => {
      assertNoGeneration(sessionId)
      await recoverNativeOperationsLocked(sessionId, { requireSettled: true })
      const agent = await liveAgentFor(ctx, sessionId)
      const events = [...(await agent.session.readEvents())]
      assertWritableSession(agent, events)
      const nodes = surfaceNodesFor(ctx, sessionId, events)
      const index = indexEvents(events)
      const messages = surfaceMessages(nodes, index)
      const table = await getHydratedExchangeTable({ sessionId, events })
      await ensureTreeLocked({ sessionId, table, index, messages })
      const { item, prompt, closing: primaryClosing, answer, closed } = await resolveLivePair({
        sessionId, messageId, events, nodes, index, messages,
      })
      if (!closed) throw new HttpError(409, 'busy', 'This turn has not finished yet. Try again when it is idle.')
      if (item.role === 'user') {
        if (primaryClosing !== undefined) {
          throw new HttpError(409, 'not-available', 'Choose the reply message to continue an existing answer.')
        }
        validatePair({ prompt, closing: answer, closed, item, role: 'user', action: 'regenerate' })
      } else {
        validatePair({ prompt, closing: primaryClosing, closed, item, role: 'assistant', action: 'regenerate' })
      }
      const target = item.role === 'assistant' ? item : answer
      if (target === undefined || target.virtual === true) {
        throw new HttpError(409, 'not-available', 'This unfinished reply has no message content to continue.')
      }
      if (prompt === undefined) throw new HttpError(409, 'not-available', 'This reply has no prompt to continue from.')
      const { key: previousKey, previous } = await exchangeForPair({ table, sessionId, prompt, closing: target })
      if (previous !== undefined && isActivePairHidden(previous)) {
        throw new HttpError(409, 'not-available', 'Show this version before continuing it.')
      }
      const branch1 = previous === undefined ? undefined : activeBranch1Of(previous)
      const branch2 = branch1 === undefined ? undefined : activeBranch2Of(branch1)
      const sourceContent = branch2?.content ?? contentForRole(target).content
      if (!Array.isArray(sourceContent) || sourceContent.length === 0) {
        throw new HttpError(409, 'not-available', 'This reply has no content that can be continued.')
      }
      const selection = sourceSelection(ctx, agent, events)
      if (selection === undefined) {
        throw new HttpError(409, 'model-unavailable', 'The session has no model selection for a new reply.')
      }
      const constructed = continuationMessagesFor(agent, target.messageId, sourceContent)
      const request = {
        provider: selection.provider,
        model: selection.model,
        ...(selection.reasoningEffort === undefined ? {} : { reasoningEffort: selection.reasoningEffort }),
        ...(Number.isFinite(agent?.options?.maxTokens) ? { maxTokens: agent.options.maxTokens } : {}),
        messages: constructed.messages,
        sessionId,
      }
      const controller = new AbortController()
      let prefixCompletion
      if (selection.provider === 'deepseek-account' || selection.provider === 'deepseek-official') {
        let prefixMessages = constructed.messages
        const hasAssistantImages = constructed.messages.some(message => (
          message?.role === 'assistant' && Array.isArray(message.content)
          && message.content.some(block => block?.type === 'image')
        ))
        if (hasAssistantImages && readPluginSetting('assistantImageTextEnabled') !== false) {
          prefixMessages = projectAssistantImagesForModel(
            constructed.messages,
            await imageTextsByMessage(sessionId),
          )
        }
        const body = deepseekPrefixRequestBody(request, prefixMessages)
        const deepseekAuth = typeof ctx.get === 'function' ? ctx.get('deepseekAuth') : undefined
        if (body !== undefined && deepseekAuth !== undefined && typeof deepseekAuth.authorize === 'function') {
          try {
            const authorization = await deepseekAuth.authorize({
              consumer: PLUGIN_ID,
              accepts: ['account', 'api-key'],
              billing: 'auto',
              route: selection.provider,
              destination: { path: '/beta/chat/completions' },
            }, controller.signal)
            if (authorization !== undefined) {
              prefixCompletion = {
                endpoint: authorization.endpoint,
                headers: authorization.headers,
                body,
                ...(typeof authorization.reject === 'function' ? { reject: () => authorization.reject() } : {}),
              }
            }
          } catch (error) {
            logWarn(ctx, `[${PLUGIN_ID}] could not authorize DeepSeek prefix continuation: ${errorText(error)}`)
          }
        }
      }
      const continuationSource = structuredClone(constructed.content)
      const legacyContinuationReplay = primaryClosing === undefined
      const overwriteContinuation = readPluginSetting('continueOverwrite') === true
      const branchStart = legacyContinuationReplay ? undefined : await beginContinuationBranch({
        sessionId, agent, table, previous, key: previousKey, prompt, closing: target,
        sourceContent: continuationSource, nodes, index, overwrite: overwriteContinuation,
      })
      if (branchStart !== undefined && overwriteContinuation) {
        // The normal continuation path first saves the old text as a sibling.
        // Retire that sibling before returning the pending state so the visible
        // answer keeps its old version number for the whole continuation.
        branchStart.record = moveNewBranch2IntoOldSlot(
          branchStart.record, branchStart.previousBranch2Id, branchStart.branch2Id,
        )
        await table.put(branchStart.record.id, branchStart.record)
        if (typeof runtime.flush === 'function') await runtime.flush(agent.session)
      }
      const continuationTarget = branchStart?.record
      const entry = {
        pending: true,
        continuation: true,
        continuationText: '',
        continuationReasoning: false,
        // The Web acknowledgement looks this up in the current message map;
        // for an unfinished reasoning-only turn the actionable id is the
        // user prompt's, not the durable assistant anchor's.
        targetMessageId: continuationTarget?.assistantMessageId ?? messageId,
        startedAt: Date.now(),
        controller,
        signal: controller.signal,
        branch1IdAtStart: previous?.activeBranch1Id,
      }
      generations.set(sessionId, entry)
      const plan = {
        request,
        turn: continuationTarget?.turn ?? prompt.turn,
        promptSeq: continuationTarget?.userSeq ?? prompt.seq,
        promptMessageId: continuationTarget?.userMessageId ?? prompt.messageId,
        assistantSeq: continuationTarget?.assistantSeq ?? target.seq,
        assistantMessageId: continuationTarget?.assistantMessageId ?? target.messageId,
        overwrite: overwriteContinuation,
        ...(legacyContinuationReplay
          ? { branch1IdAtStart: previous?.activeBranch1Id, replayAtFinish: true }
          : {
            branch1Id: branchStart.branch1Id,
            branch2Id: branchStart.branch2Id,
            exchangeKey: continuationTarget.id,
            replayDetachedDescendants: branchStart.detachedDescendants === true,
          }),
        sourceContent: continuationSource,
        ...(prefixCompletion === undefined ? {} : { prefixCompletion }),
        previousKey,
      }
      return { entry, plan }
    })
    void executeContinuation(sessionId, started.entry, started.plan)
    const view = await state(sessionId)
    return {
      ok: true,
      pending: view.generation?.pending === true,
      targetMessageId: messageId,
      state: view,
    }
  }

  async function abortContinuation(body) {
    const sessionId = requireSessionId(body.sessionId)
    await ensureReady()
    const entry = generations.get(sessionId)
    if (entry?.continuation !== true || entry.pending !== true) {
      return { ok: true, pending: false }
    }
    try {
      entry.controller?.abort()
    } catch {
      // The generation may have just settled; the state poll is authoritative.
    }
    return { ok: true, pending: true }
  }

  async function setVisibility(body) {
    const sessionId = requireSessionId(body.sessionId)
    if (!Number.isInteger(body.turn) || body.turn < 1) {
      throw new HttpError(400, 'invalid', 'turn must be a positive integer')
    }
    if (typeof body.hidden !== 'boolean') {
      throw new HttpError(400, 'invalid', 'hidden must be a boolean')
    }
    const turn = body.turn
    const hidden = body.hidden
    await ensureReady()
    return withSessionLock(sessionId, async () => {
      assertNoGeneration(sessionId)
      await recoverNativeOperationsLocked(sessionId, { requireSettled: true })
      const agent = await liveAgentFor(ctx, sessionId)
      const events = [...(await agent.session.readEvents())]
      assertWritableSession(agent, events)
      const nodes = surfaceNodesFor(ctx, sessionId, events)
      const index = indexEvents(events)
      const messages = messagesOf(nodes, index)
      const table = await getHydratedExchangeTable({ sessionId, events })
      await ensureTreeLocked({ sessionId, table, index, messages })
      const prompt = messages.find(message => message.role === 'user' && message.turn === turn)
      if (prompt?.goalLocked === true) assertGoalActionAllowed(prompt, 'hide')
      const closed = prompt !== undefined && bracketFor(index, prompt.seq, turn)?.endSeq !== undefined
      const answer = closed ? answerAnchorOfTurn(messages, turn, index) : undefined
      if (prompt === undefined || answer === undefined) {
        throw new HttpError(409, 'not-available', 'This turn does not have a completed question and reply to hide.')
      }
      const { key, previous } = await exchangeForPair({ table, sessionId, prompt, closing: answer })
      if (previous === undefined) {
        throw new HttpError(409, 'not-available', 'This turn has no branch history to hide.')
      }
      if (isActivePairHidden(previous) === hidden) {
        return { ok: true, turn, hidden, warnings: [] }
      }
      const targets = hiddenTargetsOrThrow(nodes, index, previous)
      try {
        if (hidden) {
          await runtime.appendVariant(agent.session, buildVisibilityRecordData('hide', targets))
        } else {
          await runtime.appendVariant(agent.session, buildVisibilityRecordData('show', targets))
          await runtime.appendVariant(agent.session, buildVariantRecordData(projectionTargets(previous)))
        }
      } catch (error) {
        if (!hidden) {
          try {
            await runtime.appendVariant(agent.session, buildVisibilityRecordData('hide', targets))
          } catch (revertError) {
            logWarn(ctx, `[${PLUGIN_ID}] could not restore hidden model state after a visibility failure: ${errorText(revertError)}`)
          }
        }
        throw new HttpError(503, 'branch-record-failed', `Cannot change the model visibility in the session log: ${errorText(error)}`)
      }
      const next = setActivePairHidden(previous, hidden, Date.now())
      try {
        await table.put(key, next)
      } catch (error) {
        try {
          if (hidden) {
            await runtime.appendVariant(agent.session, buildVisibilityRecordData('show', targets))
            await runtime.appendVariant(agent.session, buildVariantRecordData(projectionTargets(previous)))
          } else {
            await runtime.appendVariant(agent.session, buildVisibilityRecordData('hide', targets))
          }
        } catch (correctionError) {
          logWarn(ctx, `[${PLUGIN_ID}] could not restore visibility after a branch-store failure: ${errorText(correctionError)}`)
        }
        throw new HttpError(503, 'branch-store-failed', `Cannot save the branch tree: ${errorText(error)}`)
      }
      try {
        await syncLineageBranchState({ sessionId, events, table })
      } catch (error) {
        logWarn(ctx, `[${PLUGIN_ID}] could not sync visibility into the lineage store: ${errorText(error)}`)
      }
      let warnings = []
      if (typeof runtime.flush === 'function') {
        const flushed = await runtime.flush(agent.session)
        if (!flushed.flushed) {
          warnings = ['branch-flush-failed']
          logWarn(ctx, `${flushed.warning ?? 'The visibility change could not be flushed.'}`)
        }
      } else {
        warnings = ['branch-flush-failed']
      }
      return { ok: true, turn, hidden, warnings }
    }).then(async result => ({
      ...result,
      state: await state(sessionId),
    }))
  }

  function appendDeleteCarrier(agent, plan) {
    const carrier = deleteTurnsCarrier(plan.deletedTurns, randomUUID())
    try {
      return appendSurfaceReplacement(agent, 'user/message', carrier, {
        surfaceOp: { op: 'replace', startSeq: plan.startSeq, endSeq: plan.endSeq },
        sourceEventSeqs: plan.shadowedSeqs,
      }).replacement
    } catch (error) {
      throw new HttpError(500, 'delete-failed', `The session refused the delete carrier: ${errorText(error)}`)
    }
  }

  async function flushDelete(session) {
    if (typeof runtime.flush !== 'function') {
      return { flushed: false, warning: 'No session durability service was available.' }
    }
    const flushResult = await runtime.flush(session)
    if (flushResult.flushed === true) return { flushed: true }
    return { flushed: false, warning: flushResult.warning }
  }

  async function deleteStayingTarget({ agent, sessionId, table, key, previous, next, prompt, closing, nodes, index }) {
    const promptText = contentForRole(prompt).text
    const assistantText = contentForRole(closing).text
    await commitExchange({
      session: agent.session,
      table,
      key,
      previous,
      next,
      prompt,
      closing,
      promptText,
      assistantText,
      nodes,
      index,
    })
    const branchSync = await syncDescendantsLocked({
      sessionId,
      agent,
      table,
      target: next,
    })
    return branchSync.warnings
  }

  async function deleteTurn(body) {
    const sessionId = requireSessionId(body.sessionId)
    if (!Number.isInteger(body.turn) || body.turn < 1) {
      throw new HttpError(400, 'invalid', 'turn must be a positive integer')
    }
    const mode = body.mode === undefined ? 'only' : body.mode
    if (mode !== 'only' && mode !== 'subtree') {
      throw new HttpError(400, 'invalid', 'mode must be "only" or "subtree"')
    }
    const turn = body.turn
    await ensureReady()
    const result = await withSessionLock(sessionId, async () => {
      assertNoGeneration(sessionId)
      await recoverNativeOperationsLocked(sessionId, { requireSettled: true })
      const agent = await liveAgentFor(ctx, sessionId)
      const events = [...(await agent.session.readEvents())]
      assertWritableSession(agent, events)
      const nodes = surfaceNodesFor(ctx, sessionId, events)
      const index = indexEvents(events)
      const messages = messagesOf(nodes, index)
      const table = await getHydratedExchangeTable({ sessionId, events })
      await ensureTreeLocked({ sessionId, table, index, messages })
      const prompt = messages.find(message => message.role === 'user' && message.turn === turn)
      if (prompt === undefined) {
        throw new HttpError(409, 'not-available', 'This turn has no prompt on the current model surface.')
      }
      if (prompt.goalLocked === true) assertGoalActionAllowed(prompt, 'delete')
      if (mode === 'subtree') {
        for (const message of messages) {
          if (message.goalLocked === true && message.turn >= turn) assertGoalActionAllowed(message, 'delete')
        }
      }
      const closed = bracketFor(index, prompt.seq, turn)?.endSeq !== undefined
      const answer = closed ? answerAnchorOfTurn(messages, turn, index) : undefined
      const entries = exchangeEntriesForSession(table, sessionId)
      let previous
      let targetKey
      if (answer !== undefined) {
        const pair = await exchangeForPair({ table, sessionId, prompt, closing: answer })
        previous = pair.previous
        targetKey = pair.key
      }

      // A turn without a stored exchange has no versions to address. Keep the
      // original raw-surface deletion behavior for incomplete legacy turns.
      if (previous === undefined) {
        let plan
        try {
          plan = mode === 'subtree'
            ? planSubtreeDelete(nodes, turn, index)
            : planSingleTurnDelete(nodes, turn, index)
        } catch (error) {
          throw serviceError(error)
        }
        const appended = appendDeleteCarrier(agent, plan)
        if (mode === 'subtree') {
          const suffix = new Set(plan.shadowedSeqs)
          const roots = entries.filter(entry => suffix.has(entry.record.userSeq))
          const subtree = exchangeSubtreeEntries(entries, roots)
          try {
            for (const entry of subtree) await table.delete(entry.key)
          } catch (error) {
            logWarn(ctx, `[${PLUGIN_ID}] could not remove all deleted branch history: ${errorText(error)}`)
          }
        }
        await syncLineageAfterDelete(sessionId, table)
        const flush = await flushDelete(agent.session)
        return {
          ok: true,
          turn,
          mode,
          promptOnly: answer === undefined,
          ...(answer === undefined ? {} : { questionRemoved: true }),
          merged: false,
          reparented: false,
          replacementSeq: appended.seq,
          ...flush,
        }
      }

      const branch1 = activeBranch1Of(previous)
      const branch2 = activeBranch2Of(branch1)
      if (branch1 === undefined || branch2 === undefined) {
        throw new HttpError(409, 'not-available', 'This turn has no selected question+answer version.')
      }
      const child = childExchangeOf(entries, branch2.id)
      const childSubtree = child === undefined ? [] : exchangeSubtreeEntries(entries, [child])
      const now = Date.now()
      let removed
      try {
        removed = removeActivePair(previous, now)
      } catch (error) {
        throw serviceError(error)
      }
      const surviving = removed.record
      const questionRemoved = removed.removedBranch1Id === branch1.id
      let replacementSeq
      let merged = false
      let reparented = false

      if (mode === 'only') {
        if (child !== undefined) {
          let plan
          try {
            plan = planSingleTurnDelete(nodes, turn, index)
          } catch (error) {
            throw serviceError(error)
          }
          // Remove the selected turn from the surface but keep the following
          // turn's raw events. It is reparented below.
          replacementSeq = appendDeleteCarrier(agent, plan).seq
          let movedChild = child.record
          if (surviving !== null) {
            // Promoting the following exchange replaces the deleted version's
            // slot instead of always prepending the child's branch1s. When a
            // whole question version disappeared, its exact old index is used.
            // When only an answer inside the question version disappeared, the
            // following exchange goes directly after the surviving question.
            const childInsertAt = removed.removedBranch1Id === undefined
              ? branch1IndexOf(previous) + 1
              : branch1IndexOf(previous)
            try {
              movedChild = mergeExchangeVersions(child.record, surviving, now, childInsertAt)
            } catch (error) {
              throw new HttpError(500, 'delete-failed', `Cannot merge remaining versions into the reattached turn: ${errorText(error)}`)
            }
            merged = true
          }
          let nextChild
          try {
            nextChild = parseExchangeRecord({
              ...movedChild,
              parentBranch2Id: previous.parentBranch2Id,
              updatedAt: now,
            })
          } catch (error) {
            throw new HttpError(500, 'delete-failed', `Cannot rebuild the reattached branch tree: ${errorText(error)}`)
          }
          try {
            await table.put(child.key, nextChild)
          } catch (error) {
            throw new HttpError(503, 'delete-failed', `Cannot save the reattached branch tree: ${errorText(error)}`)
          }
          try {
            await table.delete(targetKey)
          } catch (error) {
            logWarn(ctx, `[${PLUGIN_ID}] could not remove the deleted exchange after reattaching its child: ${errorText(error)}`)
          }
          reparented = true
        } else if (surviving === null) {
          let plan
          try {
            plan = planSingleTurnDelete(nodes, turn, index)
          } catch (error) {
            throw serviceError(error)
          }
          replacementSeq = appendDeleteCarrier(agent, plan).seq
          try {
            await table.delete(targetKey)
          } catch (error) {
            logWarn(ctx, `[${PLUGIN_ID}] could not remove the deleted exchange: ${errorText(error)}`)
          }
        } else {
          await deleteStayingTarget({
            agent,
            sessionId,
            table,
            key: targetKey,
            previous,
            next: surviving,
            prompt,
            closing: answer,
            nodes,
            index,
          })
        }
      } else if (surviving === null) {
        let plan
        try {
          plan = planSubtreeDelete(nodes, turn, index)
        } catch (error) {
          throw serviceError(error)
        }
        replacementSeq = appendDeleteCarrier(agent, plan).seq
        try {
          await table.delete(targetKey)
        } catch (error) {
          logWarn(ctx, `[${PLUGIN_ID}] could not remove the deleted exchange: ${errorText(error)}`)
        }
        try {
          for (const entry of childSubtree) await table.delete(entry.key)
        } catch (error) {
          logWarn(ctx, `[${PLUGIN_ID}] could not remove all deleted descendant history: ${errorText(error)}`)
        }
      } else {
        await deleteStayingTarget({
          agent,
          sessionId,
          table,
          key: targetKey,
          previous,
            next: surviving,
            prompt,
            closing: answer,
          nodes,
          index,
        })
        try {
          for (const entry of childSubtree) await table.delete(entry.key)
        } catch (error) {
          logWarn(ctx, `[${PLUGIN_ID}] could not remove all deleted descendant history: ${errorText(error)}`)
        }
      }

      await syncLineageAfterDelete(sessionId, table)
      const flush = await flushDelete(agent.session)
      return {
        ok: true,
        turn,
        mode,
        promptOnly: false,
        questionRemoved,
        merged,
        reparented,
        ...(replacementSeq === undefined ? {} : { replacementSeq }),
        ...flush,
      }
    })
    const finalState = await state(sessionId)
    return { ...result, hiddenTurns: finalState.hiddenTurns, state: finalState }
  }

  function sourceTitleOf(events) {
    for (let i = events.length - 1; i >= 0; i -= 1) {
      const title = events[i].type === 'session/title' ? events[i].data?.title : undefined
      if (typeof title === 'string' && title.trim() !== '') return title.trim()
    }
    return `${PLUGIN_ID} exported version`
  }

  /**
   * Manual export: every leaf path of every versioned Session becomes its own
   * ordinary DSH Session. We rebuild a clean transcript (no superseded
   * branches, path-switch carriers or plugin records) from a snapshot where
   * that leaf was the visible conversation.
   */
  async function exportVersionsNow() {
    const recordsBySession = new Map()
    if (testLegacyBranchBackend) {
      const table = await getExchangeTable()
      for (const [, record] of table.entries()) {
        if (record === null || typeof record !== 'object' || typeof record.sessionId !== 'string') continue
        const list = recordsBySession.get(record.sessionId)
        if (list === undefined) recordsBySession.set(record.sessionId, [record])
        else list.push(record)
      }
    }
    const lineageTables = await getLineageTables()
    for (const [, state] of lineageTables.sessions.entries()) {
      const sessionId = state.sessionId
      let log
      try {
        log = await readLog(ctx, sessionId)
      } catch {
        continue
      }
      const records = lineageLegacyExchangeRecords({
        sessionId,
        events: [...log.events],
        tables: lineageTables,
      }).map(entry => entry.record)
      if (records.length > 0) recordsBySession.set(sessionId, records)
    }
    const controller = ctx.get('sessionController')
    const workspaceRegistry = ctx.get('workspaceRegistry')
    const agents = ctx.get('agents')
    const titleService = ctx.get('sessionTitle')
    if (typeof controller?.create !== 'function') {
      logWarn(ctx, `${PLUGIN_ID}: version export skipped: sessionController.create is unavailable.`)
      return { exported: [], skipped: recordsBySession.size }
    }
    let workspaces = []
    try {
      if (typeof workspaceRegistry?.list === 'function') workspaces = workspaceRegistry.list()
    } catch (error) {
      logWarn(ctx, `${PLUGIN_ID}: version export could not list workspaces: ${errorText(error)}`)
    }
    const exported = []
    let skipped = 0
    for (const [sessionId, records] of recordsBySession) {
      let leaves
      try {
        leaves = leafVersionPaths(records)
      } catch (error) {
        logWarn(ctx, `${PLUGIN_ID}: version export could not enumerate "${sessionId}": ${errorText(error)}`)
        continue
      }
      if (leaves.length <= 1) continue
      let log
      try {
        log = await readLog(ctx, sessionId)
      } catch (error) {
        skipped += leaves.length
        logWarn(ctx, `${PLUGIN_ID}: version export could not read Session "${sessionId}": ${errorText(error)}`)
        continue
      }
      const events = log.events
      const exportIndex = indexEvents(events)
      const sourceTitle = sourceTitleOf(events)
      let workspace = workspaces.find(entry => Array.isArray(entry?.sessionIds)
        && entry.sessionIds.includes(sessionId))
      if (workspace === undefined && typeof workspaceRegistry?.resolveByPath === 'function'
        && typeof log.header.cwd === 'string') {
        try { workspace = await workspaceRegistry.resolveByPath(log.header.cwd) } catch { /* optional */ }
      }
      let ordinal = 0
      for (const path of leaves) {
        const leaf = path[path.length - 1]
        const snapshot = findLeafSnapshot(events, leaf.branch2MessageId, exportIndex)
        if (snapshot === undefined) {
          skipped += 1
          logWarn(ctx, `${PLUGIN_ID}: version export skipped a version of "${sessionId}" because no completed snapshot exists.`)
          continue
        }
        ordinal += 1
        const session = `session-${randomUUID()}`
        try {
          const request = { sessionId: session, ...(log.header.agentPreset === undefined ? {} : { agentPreset: log.header.agentPreset }) }
          if (workspace !== undefined) request.workspaceId = workspace.id
          else if (typeof log.header.cwd === 'string') request.cwd = log.header.cwd
          await controller.create(request)
          let agent = agents?.get?.(session)
          if (agent === undefined && typeof controller.resolveAgent === 'function') {
            const resolved = await controller.resolveAgent(session)
            if (resolved?.agent !== undefined) agent = resolved.agent
          }
          if (agent?.session === undefined) throw new Error('the exported Session did not become writable')
          const before = typeof agent.session.snapshotEvents === 'function'
            ? agent.session.snapshotEvents()
            : await agent.session.readEvents()
          const writes = buildCleanConversationWrites({
            events,
            snapshot,
            startSeq: nextSeqOf(before),
            baseTurn: lastTurnOf(before) + 1,
            operationId: `chatlike-export:${leaf.branch2Id}`,
          })
          if (writes.length === 0) throw new Error('the version snapshot produced no messages')
          const sourceIndex = indexEvents(events.filter(event => event.seq <= snapshot.seq))
          for (const write of writes) {
            if (write.type !== 'assistant/message' || typeof write.replayOf !== 'number') continue
            const originalUsage = sourceIndex.bySeq.get(write.replayOf)?.data?.usage
            if (originalUsage !== undefined) write.data.usage = structuredClone(originalUsage)
          }
          appendReplayWrites(agent.session, writes)
          const synced = syncAgentTurn(agent, maxWriteTurn(writes))
          if (synced === 'unavailable') logWarn(ctx, `${PLUGIN_ID}: version export could not re-point the agent loop for "${session}".`)
          const title = `${sourceTitle.slice(0, 80)} · 版本 ${ordinal}`
          try {
            if (typeof titleService?.rename === 'function') titleService.rename(agent.session, title)
          } catch (error) {
            logWarn(ctx, `${PLUGIN_ID}: version export could not title "${session}": ${errorText(error)}`)
          }
          if (typeof runtime.flush === 'function') {
            try {
              const flushed = await runtime.flush(agent.session)
              if (flushed?.flushed !== true) logWarn(ctx, `${PLUGIN_ID}: version export could not flush "${session}".`)
            } catch (error) {
              logWarn(ctx, `${PLUGIN_ID}: version export could not flush "${session}": ${errorText(error)}`)
            }
          }
          exported.push({ sourceSessionId: sessionId, sessionId: session, title })
        } catch (error) {
          skipped += 1
          logWarn(ctx, `${PLUGIN_ID}: version export failed for a version of "${sessionId}": ${errorText(error)}`)
        }
      }
    }
    return { exported, skipped }
  }

  function exportVersions() {
    if (exportInFlight !== null) return exportInFlight
    exportInFlight = exportVersionsNow().finally(() => { exportInFlight = null })
    return exportInFlight
  }

  const sessionRepair = createSessionRepair({
    ctx,
    runtime,
    getExchangeTable,
    getLegacyRepairTable,
    withSessionLock,
    liveAgentFor: sessionId => liveAgentFor(ctx, sessionId),
    generations,
    ensureTreeLocked,
    syncDescendantsLocked,
    exchangeEntriesForSession,
    surfaceNodesFor: (sessionId, events) => surfaceNodesFor(ctx, sessionId, events),
    pendingNativeOperations,
    hasPendingInput,
    importLegacyTree: args => importLegacyTreeToLineage(args),
    isLegacyTreeMigrated: async sessionId => (
      (await getLineageTables()).modes.get(sessionId)?.legacyMigratedAt !== undefined
    ),
    legacyRepairSteps: testLegacyBranchBackend,
    tagSessionV2: async sessionId => {
      const row = await writeBranchMode(sessionId, 'v2', {
        legacyMigratedAt: Date.now(),
        force: true,
      })
      try {
        const legacy = await getExchangeTable()
        const log = await readLog(ctx, sessionId)
        const tables = await getLineageTables()
        const contentIndex = buildLegacyContentIndex({
          sessionId,
          events: log.events,
          tables,
        })
        await compactLegacyExchangeContent({
          sessionId,
          events: log.events,
          table: legacy,
          index: contentIndex,
        })
      } catch (error) {
        logWarn(ctx, `[${PLUGIN_ID}] could not strip migrated branch bodies for "${sessionId}": ${errorText(error)}`)
      }
      return row
    },
    logWarn,
  })

  function repairSessions() {
    return sessionRepair.repairSessions()
  }

  /**
   * Read every exchange record of one Session for the tree preview. This is
   * intentionally separate from state polling: trees are opened on demand.
   */
  async function tree(body) {
    const sessionId = requireSessionId(body.sessionId)
    await ensureReady()
    const view = await state(sessionId)
    const log = await readLog(ctx, sessionId)
    const events = [...log.events]
    const index = indexEvents(events)
    const surfaceUserMessageIds = new Set()
    const surfaceAssistantMessageIds = new Set()
    for (const [messageId, message] of Object.entries(view.messages ?? {})) {
      if (message?.role === 'user') surfaceUserMessageIds.add(messageId)
      else if (message?.role === 'assistant') surfaceAssistantMessageIds.add(messageId)
    }
    const durableAssistantMessageIds = new Set()
    for (const event of events) {
      if (event.type !== 'assistant/message') continue
      const messageId = event.data?.message?.id
      if (typeof messageId === 'string' && messageId !== '') durableAssistantMessageIds.add(messageId)
    }
    let records
    let activeMessageIds
    if (await getBranchStoreMode(sessionId) === 'v2') {
      const lineageTables = await getLineageTables()
      const lineageState = lineageTables.sessions.get(sessionId)
      if (lineageState === undefined) {
        records = []
        activeMessageIds = new Set()
      } else {
        const lineage = lineageTreeRecords({
          sessionId,
          events,
          tables: lineageTables,
          state: lineageState,
        })
        records = lineage?.records ?? []
        activeMessageIds = lineage?.activeUserMessageIds ?? new Set()
      }
    } else {
      const table = await getExchangeTable()
      records = exchangeEntriesForSession(table, sessionId).map(entry => entry.record)
      activeMessageIds = new Set(Object.keys(view.messages ?? {}))
    }
    const goalLocked = branchTreeGoalLockedIds(records, events, index, Object.values(view.messages ?? {}))
    const locateAnchors = branchTreeLocateAnchors(events, index)
    const projected = branchTreeRecords(records, activeMessageIds, goalLocked, {
      userMessageIds: surfaceUserMessageIds,
      assistantMessageIds: surfaceAssistantMessageIds,
      durableAssistantMessageIds,
    }, locateAnchors)
    const includeHistoryShare = body !== null && typeof body === 'object' && body.share === true
    return {
      ok: true,
      sessionId,
      writable: view.writable === true,
      busy: view.busy === true,
      roots: projected.records.filter(record => typeof record.parentBranch2Id !== 'string').map(record => record.id),
      records: projected.records,
      totals: projected.totals,
      ...(includeHistoryShare
        ? { historicalShareMessages: historicalShareMessages(records, activeMessageIds) }
        : {}),
    }
  }

  /**
   * Switch to one reply version anywhere in the current visible tree. The
   * chosen path may cross several exchanges, so every active branch selection
   * is updated before one replay of the common prefix. Detached history
   * islands (for example, rounds before a compaction) stay read-only.
   */
  async function selectTreePath(body, options = {}) {
    const sessionId = requireSessionId(body.sessionId)
    const branch2Id = requireBodyString(body.branch2Id, 'branch2Id')
    const goalAction = options?.goalAction === 'delete' ? 'delete' : 'branch'
    await ensureReady()
    return withSessionLock(sessionId, async () => {
      assertNoGeneration(sessionId)
      await recoverNativeOperationsLocked(sessionId, { requireSettled: true })
      const agent = await liveAgentFor(ctx, sessionId)
      const events = [...(await agent.session.readEvents())]
      assertWritableSession(agent, events)
      const nodes = surfaceNodesFor(ctx, sessionId, events)
      const index = indexEvents(events)
      const messages = surfaceMessages(nodes, index)
      const table = await getHydratedExchangeTable({ sessionId, events })
      await ensureTreeLocked({ sessionId, table, index, messages })
      const entries = exchangeEntriesForSession(table, sessionId)
      const locate = branch2 => {
        for (const entry of entries) {
          for (const branch1 of entry.record.branch1s) {
            if (branch1.branch2s.some(candidate => candidate.id === branch2)) {
              return { entry, branch1, branch2: branch1.branch2s.find(candidate => candidate.id === branch2) }
            }
          }
        }
        return undefined
      }
      const target = locate(branch2Id)
      if (target === undefined) {
        throw new HttpError(404, 'not-found', 'The selected reply version no longer exists.')
      }
      const path = []
      const seen = new Set()
      let current = target
      while (true) {
        if (seen.has(current.entry.key)) {
          throw new HttpError(409, 'tree-inconsistent', 'The branch path contains a cycle.')
        }
        seen.add(current.entry.key)
        path.unshift(current)
        const parentBranch2Id = current.entry.record.parentBranch2Id
        if (typeof parentBranch2Id !== 'string') break
        current = locate(parentBranch2Id)
        if (current === undefined) {
          throw new HttpError(409, 'tree-inconsistent', 'The branch path has no parent exchange.')
        }
      }
      const goalLocked = branchTreeGoalLockedIds(entries.map(entry => entry.record), events, index, messages)
      for (const step of path) {
        if (!goalLocked.has(step.branch2.id)) continue
        assertGoalActionAllowed({
          goalLocked: true,
          messageId: step.branch1.messageId ?? step.entry.record.userMessageId,
          role: 'user',
          turn: step.entry.record.turn,
        }, goalAction)
      }
      const root = path[0].entry.record
      const prompt = messages.find(item => (
        item.role === 'user' && item.seq === root.userSeq && item.messageId === root.userMessageId
      ))
      const detached = prompt === undefined
      if (prompt?.goalLocked === true) assertGoalActionAllowed(prompt, goalAction)
      const now = Date.now()
      let changed = false
      const updates = []
      for (const step of path) {
        let next = step.entry.record
        const branch1Index = next.branch1s.findIndex(candidate => candidate.id === step.branch1.id)
        if (branch1Index < 0) throw new HttpError(409, 'tree-inconsistent', 'A branch path prompt no longer exists.')
        if (next.activeBranch1Id !== step.branch1.id) {
          next = selectBranch1(next, branch1Index + 1, now)
          changed = true
        }
        const branch1 = activeBranch1Of(next)
        const branch2Index = branch1?.branch2s.findIndex(candidate => candidate.id === step.branch2.id) ?? -1
        if (branch2Index < 0) throw new HttpError(409, 'tree-inconsistent', 'A branch path reply no longer exists.')
        if (branch1.activeBranch2Id !== step.branch2.id) {
          next = selectBranch2(next, branch2Index + 1, now)
          changed = true
        }
        updates.push({ key: step.entry.key, record: step.entry.record, next })
      }
      let warnings = []
      const targetRecordId = path[path.length - 1].entry.record.id
      let selectedTurn = path[path.length - 1].entry.record.turn
      if (changed) {
        for (const update of updates) {
          if (update.next !== update.record) await table.put(update.key, update.next)
        }
      }
      if (changed || detached) {
        const synced = await syncDescendantsLocked({
          sessionId,
          agent,
          table,
          target: updates[0].next,
          now,
          detached,
          detachedTargetBranch2Id: detached ? branch2Id : null,
        })
        warnings = synced.warnings ?? []
        const migratedTarget = synced.migrated?.find(entry => entry.oldKey === targetRecordId)?.record
        if (Number.isInteger(migratedTarget?.turn)) selectedTurn = migratedTarget.turn
      }
      return { ok: true, changed, branch2Id, turn: selectedTurn, warnings, ...(detached ? { detached: true } : {}) }
    }).then(async result => ({ ...result, state: await state(sessionId) }))
  }

  /**
   * Toggle hiddenPairs for any reply version. A visible version must also
   * update the DSH visibility projection; an off-path version only needs its
   * saved flag because the next path replay applies the projection.
   */
  async function setTreeVisibility(body) {
    const sessionId = requireSessionId(body.sessionId)
    const branch2Id = requireBodyString(body.branch2Id, 'branch2Id')
    if (typeof body.hidden !== 'boolean') throw new HttpError(400, 'invalid', 'hidden must be a boolean')
    await ensureReady()
    return withSessionLock(sessionId, async () => {
      assertNoGeneration(sessionId)
      await recoverNativeOperationsLocked(sessionId, { requireSettled: true })
      const agent = await liveAgentFor(ctx, sessionId)
      const events = [...(await agent.session.readEvents())]
      assertWritableSession(agent, events)
      const nodes = surfaceNodesFor(ctx, sessionId, events)
      const index = indexEvents(events)
      const messages = surfaceMessages(nodes, index)
      const table = await getHydratedExchangeTable({ sessionId, events })
      await ensureTreeLocked({ sessionId, table, index, messages })
      const entries = exchangeEntriesForSession(table, sessionId)
      let target
      for (const entry of entries) {
        for (const branch1 of entry.record.branch1s) {
          for (const branch2 of branch1.branch2s) {
            if (branch2.id === branch2Id) target = { entry, branch1, branch2 }
          }
        }
        if (target !== undefined) break
      }
      if (target === undefined) throw new HttpError(404, 'not-found', 'The selected reply version no longer exists.')
      const goalLocked = branchTreeGoalLockedIds(entries.map(entry => entry.record), events, index, messages)
      if (goalLocked.has(branch2Id)) {
        assertGoalActionAllowed({
          goalLocked: true,
          messageId: target.branch1.messageId,
          role: 'user',
          turn: target.entry.record.turn,
        }, 'hide')
      }
      const hidden = body.hidden
      const currentlyHidden = hiddenPairsOf(target.entry.record).some(pair => (
        pair.branch1Id === target.branch1.id && pair.branch2Id === branch2Id
      ))
      if (currentlyHidden === hidden) {
        return { ok: true, changed: false, branch2Id, hidden, warnings: [] }
      }
      const isActive = messages.some(message => (
        message.role === 'user' && message.messageId === target.entry.record.userMessageId
      ))
      const targets = isActive ? hiddenTargetsOrThrow(nodes, index, target.entry.record) : undefined
      if (isActive) {
        try {
          if (hidden) {
            await runtime.appendVariant(agent.session, buildVisibilityRecordData('hide', targets))
          } else {
            await runtime.appendVariant(agent.session, buildVisibilityRecordData('show', targets))
            await runtime.appendVariant(agent.session, buildVariantRecordData(projectionTargets(target.entry.record)))
          }
        } catch (error) {
          throw new HttpError(503, 'branch-record-failed', `Cannot change the model visibility in the session log: ${errorText(error)}`)
        }
      }
      const next = structuredClone(target.entry.record)
      const pairs = hiddenPairsOf(next).filter(pair => !(
        pair.branch1Id === target.branch1.id && pair.branch2Id === branch2Id
      ))
      if (hidden) pairs.push({ branch1Id: target.branch1.id, branch2Id })
      next.version = EXCHANGE_VERSION
      next.hiddenPairs = pairs
      next.updatedAt = Date.now()
      try {
        await table.put(target.entry.key, parseExchangeRecord(next))
      } catch (error) {
        throw new HttpError(503, 'branch-store-failed', `Cannot save the visibility flag: ${errorText(error)}`)
      }
      try {
        await syncLineageBranchState({ sessionId, events, table })
      } catch (error) {
        logWarn(ctx, `[${PLUGIN_ID}] could not sync tree visibility into the lineage store: ${errorText(error)}`)
      }
      let warnings = []
      if (typeof runtime.flush === 'function') {
        const flushed = await runtime.flush(agent.session)
        if (!flushed.flushed) {
          warnings = ['branch-flush-failed']
          logWarn(ctx, `${flushed.warning ?? 'The visibility change could not be flushed.'}`)
        }
      } else {
        warnings = ['branch-flush-failed']
      }
      return { ok: true, changed: true, branch2Id, hidden, warnings }
    }).then(async result => ({ ...result, state: await state(sessionId) }))
  }

  /**
   * Set or clear the short name and note of one prompt version (branch1) or
   * reply version (branch2). This is local tree metadata only: it never changes
   * active branches, hiddenPairs, the session log, or the model surface.
   */
  async function setTreeAnnotation(body) {
    const sessionId = requireSessionId(body.sessionId)
    const branch1Id = requireBodyString(body.branch1Id, 'branch1Id')
    const hasBranch2 = body.branch2Id !== undefined && body.branch2Id !== null
    const branch2Id = hasBranch2 ? requireBodyString(body.branch2Id, 'branch2Id') : null
    if (typeof body.name !== 'string') throw new HttpError(400, 'invalid', 'name must be a string')
    if (typeof body.note !== 'string') throw new HttpError(400, 'invalid', 'note must be a string')
    await ensureReady()
    return withSessionLock(sessionId, async () => {
      const log = await readLog(ctx, sessionId)
      const table = await getHydratedExchangeTable({ sessionId, events: log.events })
      let target
      for (const entry of exchangeEntriesForSession(table, sessionId)) {
        const branch1 = entry.record.branch1s.find(candidate => candidate.id === branch1Id)
        if (branch1 === undefined) continue
        if (branch2Id === null) {
          target = { entry, branch1 }
        } else {
          const branch2 = branch1.branch2s.find(candidate => candidate.id === branch2Id)
          if (branch2 !== undefined) target = { entry, branch1, branch2 }
        }
        break
      }
      if (target === undefined) {
        throw new HttpError(404, 'not-found', 'The selected prompt or reply version no longer exists.')
      }
      const next = structuredClone(target.entry.record)
      const nextBranch1 = next.branch1s.find(candidate => candidate.id === branch1Id)
      const nextBranch2 = branch2Id === null
        ? undefined
        : nextBranch1.branch2s.find(candidate => candidate.id === branch2Id)
      const subject = nextBranch2 ?? nextBranch1
      const name = body.name.replace(/\s+/g, ' ').trim()
      const note = body.note.trim()
      if ((subject.name ?? '') === name && (subject.note ?? '') === note) {
        return { ok: true, changed: false, branch1Id, branch2Id, name, note }
      }
      if (name === '') delete subject.name
      else subject.name = name
      if (note === '') delete subject.note
      else subject.note = note
      next.updatedAt = Date.now()
      const parsed = parseExchangeRecord(next)
      try {
        await table.put(target.entry.key, parsed)
      } catch (error) {
        throw new HttpError(503, 'branch-store-failed', `Cannot save the version annotation: ${errorText(error)}`)
      }
      try {
        const latestLog = await readLog(ctx, sessionId)
        await syncLineageBranchState({ sessionId, events: [...latestLog.events], table })
      } catch (error) {
        logWarn(ctx, `[${PLUGIN_ID}] could not sync the version annotation into the lineage store: ${errorText(error)}`)
      }
      return { ok: true, changed: true, branch1Id, branch2Id, name, note }
    })
  }

  /**
   * Resolve the user-selected Git references before taking the session lock.
   * This intentionally checks only that the chosen local repository and commit
   * exist; it never checks the session workspace or the message association.
   */
  async function resolveRequestedGitRefs(rawRefs) {
    if (!Array.isArray(rawRefs)) {
      throw new HttpError(400, 'invalid', 'refs must be an array')
    }
    const ids = new Set()
    const pending = []
    for (let index = 0; index < rawRefs.length; index += 1) {
      const raw = rawRefs[index]
      if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
        throw new HttpError(400, 'invalid', `refs[${index}] must be an object`)
      }
      const repo = requireBodyString(raw.repo, `refs[${index}].repo`)
      const commit = requireBodyString(raw.commit, `refs[${index}].commit`)
      const id = raw.id === undefined || raw.id === null
        ? randomUUID()
        : requireBodyString(raw.id, `refs[${index}].id`)
      if (ids.has(id)) {
        throw new HttpError(400, 'invalid', `refs[${index}].id duplicates another Git reference`)
      }
      ids.add(id)
      const name = raw.name === undefined || raw.name === null ? undefined : raw.name
      const note = raw.note === undefined || raw.note === null ? undefined : raw.note
      if (name !== undefined && typeof name !== 'string') {
        throw new HttpError(400, 'invalid', `refs[${index}].name must be a string`)
      }
      if (note !== undefined && typeof note !== 'string') {
        throw new HttpError(400, 'invalid', `refs[${index}].note must be a string`)
      }
      pending.push({ id, repo, commit, name, note })
    }

    const resolved = []
    for (const ref of pending) {
      let commit
      try {
        commit = await resolveGitReference({ repo: ref.repo, commit: ref.commit })
      } catch (error) {
        if (error instanceof GitReferenceError) {
          if (error.kind === 'unavailable') {
            throw new HttpError(503, 'git-unavailable', error.message)
          }
          throw new HttpError(400, 'invalid-git-reference', error.message)
        }
        throw error
      }
      resolved.push({
        id: ref.id,
        repo: commit.repo,
        commit: commit.commit,
        subject: commit.subject,
        committedAt: commit.committedAt,
        ...(ref.name === undefined ? {} : { name: ref.name }),
        ...(ref.note === undefined ? {} : { note: ref.note }),
      })
    }
    return resolved
  }

  /**
   * Replace the Git references attached to one reply version. This is explicit
   * local metadata: it never reads the workspace, changes branches, writes the
   * session log, or touches any Git object.
   */
  async function setGitRefs(body) {
    const sessionId = requireSessionId(body.sessionId)
    const branch2Id = requireBodyString(body.branch2Id, 'branch2Id')
    const refs = await resolveRequestedGitRefs(body.refs)
    await ensureReady()
    return withSessionLock(sessionId, async () => {
      const log = await readLog(ctx, sessionId)
      const table = await getHydratedExchangeTable({ sessionId, events: log.events })
      let target
      for (const entry of exchangeEntriesForSession(table, sessionId)) {
        for (const branch1 of entry.record.branch1s) {
          const branch2 = branch1.branch2s.find(candidate => candidate.id === branch2Id)
          if (branch2 !== undefined) {
            target = { entry, branch1, branch2 }
            break
          }
        }
        if (target !== undefined) break
      }
      if (target === undefined) {
        throw new HttpError(404, 'not-found', 'The selected reply version no longer exists.')
      }
      const previousRefs = target.branch2.gitRefs ?? []
      const next = structuredClone(target.entry.record)
      const nextBranch1 = next.branch1s.find(candidate => candidate.id === target.branch1.id)
      const nextBranch2 = nextBranch1.branch2s.find(candidate => candidate.id === branch2Id)
      if (refs.length === 0) {
        delete nextBranch2.gitRefs
      } else {
        nextBranch2.gitRefs = structuredClone(refs)
      }
      if (JSON.stringify(previousRefs) === JSON.stringify(nextBranch2.gitRefs ?? [])) {
        return {
          ok: true,
          changed: false,
          branch2Id,
          gitRefs: structuredClone(previousRefs),
        }
      }
      next.updatedAt = Date.now()
      let parsed
      try {
        parsed = parseExchangeRecord(next)
      } catch (error) {
        throw serviceError(error)
      }
      const parsedBranch1 = parsed.branch1s.find(candidate => candidate.id === target.branch1.id)
      const parsedBranch2 = parsedBranch1.branch2s.find(candidate => candidate.id === branch2Id)
      const parsedRefs = parsedBranch2.gitRefs ?? []
      if (JSON.stringify(previousRefs) === JSON.stringify(parsedRefs)) {
        return {
          ok: true,
          changed: false,
          branch2Id,
          gitRefs: structuredClone(parsedRefs),
        }
      }
      try {
        await table.put(target.entry.key, parsed)
      } catch (error) {
        throw new HttpError(503, 'branch-store-failed', `Cannot save the Git references: ${errorText(error)}`)
      }
      try {
        const log = await readLog(ctx, sessionId)
        await syncLineageBranchState({ sessionId, events: [...log.events], table })
      } catch (error) {
        logWarn(ctx, `[${PLUGIN_ID}] could not sync Git references into the lineage store: ${errorText(error)}`)
      }
      return {
        ok: true,
        changed: true,
        branch2Id,
        gitRefs: structuredClone(parsedRefs),
      }
    })
  }

  /**
   * Return Git repositories that can be suggested to the user when adding a
   * message reference. This only pre-fills the repository input; users may
   * still enter any other local Git repository.
   */
  async function workspaceRepos(body) {
    const sessionId = requireSessionId(body.sessionId)
    await ensureReady()
    const log = await readLog(ctx, sessionId)
    const workspace = typeof log.header?.cwd === 'string' && log.header.cwd.trim() !== ''
      ? log.header.cwd.trim()
      : null
    const repos = workspace === null ? [] : await findWorkspaceGitRepos(workspace)
    return { ok: true, workspace, repos }
  }

  /**
   * Select a tree node (when needed), then use the existing whole-turn delete
   * implementation so both scopes and all merge/reparent behavior stay shared.
   */
  async function deleteTreeBranch(body) {
    const sessionId = requireSessionId(body.sessionId)
    const branch2Id = requireBodyString(body.branch2Id, 'branch2Id')
    const mode = body.mode === undefined ? 'only' : body.mode
    if (mode !== 'only' && mode !== 'subtree') {
      throw new HttpError(400, 'invalid', 'mode must be "only" or "subtree"')
    }
    const selected = await selectTreePath({ sessionId, branch2Id }, { goalAction: 'delete' })
    if (!Number.isInteger(selected?.turn)) {
      throw new HttpError(409, 'not-available', 'The selected reply has no turn on the conversation surface.')
    }
    const result = await deleteTurn({ sessionId, turn: selected.turn, mode })
    return { ...result, branch2Id, switched: selected.changed === true }
  }

  async function imageTextsByMessage(sessionId) {
    const log = await readLog(ctx, sessionId)
    const table = await getHydratedExchangeTable({ sessionId, events: log.events })
    const byMessage = new Map()
    for (const { record } of exchangeEntriesForSession(table, sessionId)) {
      for (const branch1 of record.branch1s) {
        for (const branch2 of branch1.branch2s) {
          if (!Array.isArray(branch2.imageTexts)) continue
          byMessage.set(branch2MessageId(branch2), [...branch2.imageTexts])
        }
      }
    }
    return byMessage
  }

  function deepseekImportLimits() {
    return {
      maxUploadBytes: MAX_IMPORT_UPLOAD_BYTES,
      maxSessions: MAX_IMPORT_SESSIONS,
    }
  }

  /** Reserve the one import slot for one upload-and-import route call. */
  function claimDeepseekImport() {
    if (deepseekImportClaim !== null) return undefined
    const controller = new AbortController()
    const claim = {
      controller,
      signal: controller.signal,
      release() {
        if (deepseekImportClaim === claim) deepseekImportClaim = null
      },
    }
    deepseekImportClaim = claim
    return claim
  }

  async function importDeepseek({ archivePath, workspaceId, selectedIndexes, signal, onProgress }) {
    const workspaceRegistry = requireService(ctx, 'workspaceRegistry')
    const sessionData = requireService(ctx, 'sessionData')
    const agents = requireService(ctx, 'agents')
    const attachments = ctx.get('attachments')
    const currentWorkspace = () => {
      const workspace = workspaceRegistry.get(workspaceId)
      if (workspace === undefined) {
        throw new DeepseekImportError('workspace-not-found', 'the chosen workspace no longer exists')
      }
      return workspace
    }
    const initialWorkspace = currentWorkspace()
    const workspaceDirectory = workspace => {
      const environments = workspaceRegistry.environments
      if (environments !== undefined && environments !== null
        && typeof environments.mainDirectory === 'function'
        && typeof workspace.defaultEnvironmentId === 'string') {
        try {
          const directory = environments.mainDirectory(workspace.defaultEnvironmentId)
          if (typeof directory === 'string' && directory !== '') return directory
        } catch {
          // Fall back to workspace.path for older hosts.
        }
      }
      return typeof workspace.path === 'string' ? workspace.path : undefined
    }
    const result = await importDeepseekExport({
      archivePath,
      workspaceId,
      maxSessions: MAX_IMPORT_SESSIONS,
      maxEntryBytes: MAX_IMPORT_ENTRY_BYTES,
      maxTitleBytes: MAX_IMPORT_TITLE_BYTES,
      createId: () => randomUUID(),
      saveImage: typeof attachments?.saveImage === 'function'
        ? input => attachments.saveImage(input)
        : undefined,
      workspaceRegistered: id => workspaceRegistry.get(id) !== undefined,
      selectedIndexes,
      persistConversation: async ({ sessionId, createdAt, events, lineage }) => {
        signal?.throwIfAborted?.()
        const workspace = currentWorkspace()
        const tables = await getLineageTables()
        const removeLineage = async () => {
          try {
            for (const row of lineage.replies) await tables.replies.delete(row.id)
            for (const row of lineage.prompts) await tables.prompts.delete(row.id)
            for (const row of lineage.exchanges) await tables.exchanges.delete(row.id)
            await tables.sessions.delete(sessionId)
            await tables.modes.delete(sessionId)
            branchModeCache.delete(sessionId)
          } catch (error) {
            logWarn(ctx, `[${PLUGIN_ID}] could not remove imported lineage rows for ${sessionId}: ${errorText(error)}`)
          }
        }
        await writeBranchMode(sessionId, 'v2')
        try {
          await tables.sessions.put(sessionId, lineage.session)
          for (const row of lineage.exchanges) await tables.exchanges.put(row.id, row)
          for (const row of lineage.prompts) await tables.prompts.put(row.id, row)
          for (const row of lineage.replies) await tables.replies.put(row.id, row)
        } catch (error) {
          await removeLineage()
          throw error
        }
        let data
        let sessionCreated = false
        try {
          signal?.throwIfAborted?.()
          const cwd = workspaceDirectory(workspace)
          data = await sessionData.create(
            sessionId,
            {
              ...(cwd === undefined ? {} : { cwd }),
              createdAt,
            },
            { seed: events, signal },
          )
          const handle = await agents.createFromData(data, { mode: 'create', signal })
          await handle.dispose()
          sessionCreated = true
          await workspace.attachSession(sessionId)
        } catch (error) {
          if (!sessionCreated) {
            try {
              await data?.close?.()
            } catch {
              // The factory may already have closed the data.
            }
            await removeLineage()
          }
          throw error
        }
      },
      onProgress,
      warn: message => logWarn(ctx, `[${PLUGIN_ID}] ${message}`),
      signal,
    })
    return {
      ok: true,
      workspaceId,
      workspacePath: typeof initialWorkspace.path === 'string' ? initialWorkspace.path : '',
      ...result,
    }
  }

  function dispose() {
    try {
      deepseekImportClaim?.controller.abort()
    } catch {
      // Ignore cancellation failures while the plugin is disposing.
    }
    for (const entry of generations.values()) {
      try {
        entry.controller?.abort()
      } catch {
        // Ignore cancellation failures while the plugin is disposing.
      }
    }
    for (const listeners of continuationProgressSubscribers.values()) {
      for (const listener of [...listeners]) {
        try {
          listener({ ok: true, pending: false, disposed: true })
        } catch {
          // The response is already closing.
        }
      }
    }
    continuationProgressSubscribers.clear()
    generations.clear()
    sessionQueues.clear()
    const domain = exchangeDomain
    exchangeDomain = undefined
    exchangeTablePromise = undefined
    if (domain !== undefined) void domain.close().catch(() => {})
    const lineage = lineageDomain
    lineageDomain = undefined
    lineageTablesPromise = undefined
    if (lineage !== undefined) void lineage.close().catch(() => {})
  }

  return {
    deepseekImportLimits,
    claimDeepseekImport,
    importDeepseek,
    state,
    continuationProgress,
    subscribeContinuationProgress,
    tree,
    selectTreePath,
    setTreeVisibility,
    setTreeAnnotation,
    setGitRefs,
    workspaceRepos,
    deleteTreeBranch,
    edit,
    readPromptAttachment,
    selectBranch,
    regenerate,
    continueReply,
    abortContinuation,
    setVisibility,
    deleteTurn,
    exportVersions,
    repairSessions,
    captureLineageTurn,
    imageTextsByMessage,
    dispose,
  }
}

function messagesOf(nodes, index) {
  return surfaceMessages(nodes, index)
}

function messagesHavePrompt(messages, turn) {
  return messages.some(message => message.role === 'user' && message.turn === turn)
}

function requireBodyString(value, name) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(400, 'invalid', `${name} must be a non-empty string`)
  }
  return value.trim()
}

function optionalPromptRequestId(value) {
  if (value === undefined) return undefined
  if (typeof value !== 'string'
    || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value)) {
    throw new HttpError(400, 'invalid', 'promptRequestId must be a UUID')
  }
  return value
}

function requireSessionId(value) {
  if (typeof value !== 'string' || !SESSION_ID_RE.test(value)) {
    throw new HttpError(400, 'invalid', 'sessionId is invalid')
  }
  return value
}

function sendJson(res, status, body) {
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(payload),
    'cache-control': 'no-store',
  })
  res.end(payload)
}

function hostNameOf(host) {
  if (typeof host !== 'string' || host.length === 0) return undefined
  if (host.startsWith('[')) {
    const end = host.indexOf(']')
    return end <= 0 ? undefined : host.slice(1, end).toLowerCase()
  }
  return host.split(':')[0].toLowerCase()
}

function isLoopbackAddress(address) {
  if (typeof address !== 'string' || address.length === 0) return false
  return address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1' || address.startsWith('127.')
}

function guard(req, res) {
  if (!isLoopbackAddress(req.socket?.remoteAddress)) {
    sendJson(res, 403, { ok: false, code: 'forbidden', error: 'This route only accepts loopback connections.' })
    return false
  }
  const host = req.headers.host
  const name = hostNameOf(host)
  if (name !== 'localhost' && name !== '127.0.0.1' && name !== '::1') {
    sendJson(res, 403, { ok: false, code: 'forbidden', error: 'Unexpected Host header.' })
    return false
  }
  const origin = req.headers.origin
  if (typeof origin === 'string' && origin.length > 0) {
    let originHost
    try {
      originHost = new URL(origin).host
    } catch {
      originHost = undefined
    }
    if (originHost !== host) {
      sendJson(res, 403, { ok: false, code: 'forbidden', error: 'Cross-origin requests are refused.' })
      return false
    }
  }
  return true
}

function readJsonBody(req, maxBytes = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > maxBytes) {
        reject(new HttpError(413, 'too-large', 'The request body is too large.'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('error', () => reject(new HttpError(400, 'invalid', 'The request body could not be read.')))
    req.on('aborted', () => reject(new HttpError(400, 'invalid', 'The request was aborted.')))
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({})
        return
      }
      let parsed
      try {
        parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'))
      } catch {
        reject(new HttpError(400, 'invalid', 'Malformed JSON body.'))
        return
      }
      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        reject(new HttpError(400, 'invalid', 'The JSON body must be an object.'))
        return
      }
      resolve(parsed)
    })
  })
}

function sendError(ctx, res, error) {
  const http = serviceError(error)
  if (http.status >= 500) logWarn(ctx, `[${PLUGIN_ID}] ${http.code}: ${http.message}`)
  sendJson(res, http.status, {
    ok: false,
    code: http.code,
    error: http.message,
    ...(http.details === undefined ? {} : { details: http.details }),
  })
}

function branchTreePreview(value) {
  const raw = typeof value === 'string' ? value : ''
  const normalized = raw.replace(/\s+/g, ' ').trim()
  return {
    text: normalized,
    chars: raw.length,
    fullText: raw,
  }
}

/**
 * Locate the earliest raw assistant occurrence of each reply version. The
 * tree uses that occurrence only as a read-only history anchor: it never
 * writes a turn, and a version that exists only in the branch store has no
 * anchor. The turn/start seq is preferred because DSH history paging cuts at
 * turn boundaries.
 */
function branchTreeLocateAnchors(events, index) {
  const turnStartSeq = new Map()
  for (const event of events) {
    if (event.type !== 'turn/start') continue
    const turn = event.data?.turn
    if (!Number.isInteger(turn) || turnStartSeq.has(turn)) continue
    turnStartSeq.set(turn, event.seq)
  }
  const anchors = new Map()
  for (const event of events) {
    if (event.type !== 'assistant/message') continue
    const messageId = event.data?.message?.id
    if (typeof messageId !== 'string' || messageId === '' || anchors.has(messageId)) continue
    const turn = index.turnOf.get(event.seq)
    if (!Number.isInteger(turn)) continue
    anchors.set(messageId, { turn, seq: turnStartSeq.get(turn) ?? event.seq })
  }
  return anchors
}

/**
 * Project exchange records into a small read-only snapshot for the tree view.
 * The snapshot carries branch ids, previews, state marks, counters and raw
 * history anchors for locating a version without replaying it.
 */
function branchTreeRecords(
  records, activeMessageIds, goalLockedBranch2Ids = new Set(), surface = {}, locateAnchors = new Map(),
) {
  const active = activeMessageIds instanceof Set ? activeMessageIds : new Set(activeMessageIds ?? [])
  const surfaceUserIds = surface?.userMessageIds instanceof Set ? surface.userMessageIds : undefined
  const surfaceAssistantIds = surface?.assistantMessageIds instanceof Set
    ? surface.assistantMessageIds
    : undefined
  const durableAssistantIds = surface?.durableAssistantMessageIds instanceof Set
    ? surface.durableAssistantMessageIds
    : undefined
  const recordByBranch2 = new Map()
  for (const record of records) {
    for (const branch1 of record.branch1s) {
      for (const branch2 of branch1.branch2s) recordByBranch2.set(branch2.id, record)
    }
  }
  const rootByRecordId = new Map()
  const rootRecordOf = record => {
    if (rootByRecordId.has(record.id)) return rootByRecordId.get(record.id)
    let current = record
    let root
    const seen = new Set()
    while (true) {
      if (seen.has(current.id)) {
        root = undefined
        break
      }
      seen.add(current.id)
      if (typeof current.parentBranch2Id !== 'string') {
        root = current
        break
      }
      const parent = recordByBranch2.get(current.parentBranch2Id)
      if (parent === undefined) {
        root = undefined
        break
      }
      current = parent
    }
    rootByRecordId.set(record.id, root)
    return root
  }
  const totals = { exchanges: records.length, branch1s: 0, branch2s: 0 }
  const projected = records.map(record => {
    const isActive = active.has(record.userMessageId)
    const root = rootRecordOf(record)
    const selectable = surfaceUserIds === undefined
      ? true
      : root !== undefined && typeof root.userMessageId === 'string'
        && surfaceUserIds.has(root.userMessageId)
    const activeBranch1 = record.branch1s.find(branch1 => branch1.id === record.activeBranch1Id)
    const activeReply = activeBranch1?.branch2s.find(branch2 => (
      branch2.id === activeBranch1.activeBranch2Id
    ))
    const activeReplyId = activeReply === undefined ? undefined : branch2MessageId(activeReply)
    const promptRemoved = isActive && surfaceUserIds !== undefined
      && typeof record.userMessageId === 'string'
      && !surfaceUserIds.has(record.userMessageId)
    const replyRemoved = isActive && surfaceAssistantIds !== undefined
      && durableAssistantIds !== undefined
      && typeof activeReplyId === 'string'
      && durableAssistantIds.has(activeReplyId)
      && !surfaceAssistantIds.has(activeReplyId)
    const hidden = new Set(hiddenPairsOf(record).map(pair => `${pair.branch1Id}:${pair.branch2Id}`))
    const branch1s = record.branch1s.map(branch1 => {
      totals.branch1s += 1
      const branch1Active = isActive && record.activeBranch1Id === branch1.id
      const prompt = branchTreePreview(branch1.text)
      const branch2s = branch1.branch2s.map(branch2 => {
        totals.branch2s += 1
        const reply = branchTreePreview(branch2.text)
        const locate = locateAnchors.get(branch2MessageId(branch2))
        return {
          id: branch2.id,
          messageId: branch2MessageId(branch2),
          kind: branch2.kind,
          text: reply.text,
          chars: reply.chars,
          fullText: reply.fullText,
          ...(branch2.name === undefined ? {} : { name: branch2.name }),
          ...(branch2.note === undefined ? {} : { note: branch2.note }),
          ...(Array.isArray(branch2.gitRefs) ? { gitRefs: structuredClone(branch2.gitRefs) } : {}),
          createdAt: branch2.createdAt,
          active: branch1Active && branch1.activeBranch2Id === branch2.id,
          hidden: hidden.has(`${branch1.id}:${branch2.id}`),
          goalLocked: goalLockedBranch2Ids.has(branch2.id),
          unfinished: branch2.kind === 'unfinished',
          tokens: Number.isFinite(branch2.usage?.totalTokens) ? branch2.usage.totalTokens : null,
          ...(locate === undefined ? {} : { locateTurn: locate.turn, locateSeq: locate.seq }),
        }
      })
      return {
        id: branch1.id,
        text: prompt.text,
        chars: prompt.chars,
        fullText: prompt.fullText,
        ...(branch1.name === undefined ? {} : { name: branch1.name }),
        ...(branch1.note === undefined ? {} : { note: branch1.note }),
        createdAt: branch1.createdAt,
        attachmentCount: Array.isArray(branch1.attachments) ? branch1.attachments.length : 0,
        active: branch1Active,
        activeBranch2Id: branch1.activeBranch2Id,
        branch2s,
      }
    })
    return {
      id: record.id,
      turn: record.turn,
      active: isActive,
      selectable,
      compressed: promptRemoved || replyRemoved,
      ...(activeReply?.id === undefined ? {} : { selectedBranch2Id: activeReply.id }),
      parentBranch2Id: record.parentBranch2Id,
      branch1s,
    }
  })
  return { records: projected, totals }
}

/**
 * Classify Goal-related branches so the tree view carries the same provenance
 * marker as visible message actions. The active surface already carries
 * goalLocked; off-path replies are classified from their original leaf snapshot
 * (the saved message id never changes).
 */
function branchTreeGoalLockedIds(records, events, index, activeMessages) {
  const locked = new Set()
  const activePromptByMessage = new Map()
  let hasActiveGoalPrompt = false
  for (const message of activeMessages ?? []) {
    if (message?.role !== 'user') continue
    activePromptByMessage.set(message.messageId, message)
    if (message.goalLocked === true) hasActiveGoalPrompt = true
  }
  const goalTurnsAtEnd = goalProtectedTurnsAtTurnEnds(events, index)
  if (goalTurnsAtEnd.size === 0 && !hasActiveGoalPrompt) return locked
  const firstOccurrence = new Map()
  if (goalTurnsAtEnd.size > 0) {
    const needed = new Set()
    for (const record of records) {
      for (const branch1 of record.branch1s) {
        for (const branch2 of branch1.branch2s) needed.add(branch2MessageId(branch2))
      }
    }
    for (const event of events) {
      if (event.type !== 'assistant/message') continue
      const messageId = event.data?.message?.id
      if (typeof messageId !== 'string' || !needed.has(messageId) || firstOccurrence.has(messageId)) continue
      firstOccurrence.set(messageId, event)
    }
  }
  const snapshotGoal = new Map()
  for (const record of records) {
    const activePrompt = activePromptByMessage.get(record.userMessageId)
    if (activePrompt?.goalLocked === true) {
      for (const branch1 of record.branch1s) {
        for (const branch2 of branch1.branch2s) locked.add(branch2.id)
      }
      continue
    }
    for (const branch1 of record.branch1s) {
      for (const branch2 of branch1.branch2s) {
        const messageId = branch2MessageId(branch2)
        let goal = snapshotGoal.get(messageId)
        if (goal === undefined) {
          if (goalTurnsAtEnd.size > 0) {
            const occurrence = firstOccurrence.get(messageId)
            const turn = occurrence === undefined ? undefined : index.turnOf.get(occurrence.seq)
            goal = typeof turn === 'number' && goalTurnsAtEnd.has(turn)
          } else {
            goal = false
          }
          snapshotGoal.set(messageId, goal)
        }
        if (goal) locked.add(branch2.id)
      }
    }
  }
  return locked
}

const DEEPSEEK_IMPORT_NDJSON_HEADERS = Object.freeze({
  'content-type': 'application/x-ndjson; charset=utf-8',
  'cache-control': 'no-store, no-transform',
  'x-content-type-options': 'nosniff',
})

function deepseekImportFailureBody(error) {
  if (error instanceof DeepseekImportError) {
    return {
      reason: error.reason,
      message: error.message,
      ...(error.limit === undefined ? {} : { limit: error.limit }),
    }
  }
  const http = serviceError(error)
  if (http.status >= 500) return { reason: 'unknown', message: http.message }
  return { reason: 'request-failed', message: http.message }
}

function startDeepseekImportResponse(res) {
  res.writeHead(200, DEEPSEEK_IMPORT_NDJSON_HEADERS)
  if (typeof res.flushHeaders === 'function') res.flushHeaders()
}

function writeDeepseekImportLine(res, line) {
  if (res.writableEnded === true || res.destroyed === true) return false
  try {
    res.write(`${JSON.stringify(line)}\n`)
    return true
  } catch {
    return false
  }
}

function finishDeepseekImportFailure(res, error) {
  if (res.writableEnded === true || res.destroyed === true) return
  if (!res.headersSent) startDeepseekImportResponse(res)
  writeDeepseekImportLine(res, {
    type: 'outcome',
    outcome: { ok: false, error: deepseekImportFailureBody(error) },
  })
  res.end()
}

async function stageDeepseekImportUpload(req, archivePath, maxBytes) {
  const handle = await openFile(archivePath, 'w')
  let total = 0
  try {
    const declared = Number(req.headers?.['content-length'])
    if (Number.isFinite(declared) && declared > maxBytes) {
      throw new DeepseekImportError(
        'too-large',
        `the uploaded archive is larger than the ${maxBytes}-byte limit`,
        { limit: maxBytes },
      )
    }
    for await (const chunk of req) {
      total += chunk.length
      if (total > maxBytes) {
        throw new DeepseekImportError(
          'too-large',
          `the uploaded archive is larger than the ${maxBytes}-byte limit`,
          { limit: maxBytes },
        )
      }
      await handle.write(chunk)
    }
  } finally {
    await handle.close().catch(() => {})
  }
}

function finishDeepseekImportJsonFailure(res, error) {
  if (res.writableEnded === true || res.destroyed === true) return
  if (!res.headersSent) {
    sendJson(res, 200, { ok: false, error: deepseekImportFailureBody(error) })
    return
  }
  res.end()
}

function parseDeepseekSelectedIndexes(value) {
  if (value === null) return undefined
  if (value === '') throw new DeepseekImportError('request-failed', 'no conversations were selected')
  const indexes = []
  const seen = new Set()
  for (const part of value.split(',')) {
    if (!/^(?:0|[1-9]\d*)$/u.test(part)) {
      throw new DeepseekImportError('request-failed', 'the selected conversation list is invalid')
    }
    const index = Number(part)
    if (!Number.isSafeInteger(index) || seen.has(index)) {
      throw new DeepseekImportError('request-failed', 'the selected conversation list is invalid')
    }
    seen.add(index)
    indexes.push(index)
  }
  if (indexes.length > MAX_IMPORT_SESSIONS) {
    throw new DeepseekImportError('request-failed', `at most ${MAX_IMPORT_SESSIONS} conversations can be imported at once`)
  }
  return indexes
}

async function serveDeepseekImportInspect(ctx, service, req, res) {
  if (req.method !== 'POST') {
    req.resume?.()
    sendJson(res, 405, { ok: false, code: 'method', error: 'POST only' })
    return
  }
  const contentType = String(req.headers?.['content-type'] ?? '').toLowerCase()
  if (!contentType.startsWith('application/octet-stream') && !contentType.startsWith('application/zip')) {
    req.resume?.()
    sendJson(res, 415, { ok: false, code: 'invalid', error: 'Expected a ZIP upload with Content-Type application/octet-stream.' })
    return
  }
  const claim = service.claimDeepseekImport()
  if (claim === undefined) {
    req.resume?.()
    finishDeepseekImportJsonFailure(res, new DeepseekImportError('busy', 'another DeepSeek import is already running'))
    return
  }
  let stagingDirectory
  let cancel
  let onClose
  try {
    cancel = new AbortController()
    onClose = () => {
      if (res.writableEnded !== true) cancel.abort()
    }
    if (typeof res.on === 'function') res.on('close', onClose)
    const signal = AbortSignal.any([claim.signal, cancel.signal])
    stagingDirectory = await mkdtemp(join(systemTempDir(), 'dsh-chatlike-import-'))
    const archivePath = join(stagingDirectory, 'export.zip')
    try {
      await stageDeepseekImportUpload(req, archivePath, MAX_IMPORT_UPLOAD_BYTES)
    } catch (error) {
      if (res.destroyed === true || req.destroyed === true) return
      if (error instanceof DeepseekImportError) finishDeepseekImportJsonFailure(res, error)
      else {
        finishDeepseekImportJsonFailure(res, new DeepseekImportError(
          'staging-failed',
          `the uploaded archive could not be staged: ${error instanceof Error ? error.message : String(error)}`,
          { cause: error },
        ))
      }
      return
    }
    const catalog = await inspectDeepseekExport({
      archivePath,
      maxEntryBytes: MAX_IMPORT_ENTRY_BYTES,
      signal,
    })
    if (res.writableEnded === true || res.destroyed === true) return
    sendJson(res, 200, {
      ok: true,
      sessions: catalog.sessions,
      total: catalog.total,
      maxSessions: MAX_IMPORT_SESSIONS,
    })
  } catch (error) {
    if (res.writableEnded !== true && res.destroyed !== true) finishDeepseekImportJsonFailure(res, error)
  } finally {
    if (typeof res.removeListener === 'function' && onClose !== undefined) res.removeListener('close', onClose)
    claim.release()
    if (stagingDirectory !== undefined) {
      await removePath(stagingDirectory, { recursive: true, force: true }).catch(() => {})
    }
  }
}

async function serveDeepseekImport(ctx, service, req, res) {
  if (req.method !== 'POST') {
    req.resume?.()
    sendJson(res, 405, { ok: false, code: 'method', error: 'POST only' })
    return
  }
  const contentType = String(req.headers?.['content-type'] ?? '').toLowerCase()
  if (!contentType.startsWith('application/octet-stream') && !contentType.startsWith('application/zip')) {
    req.resume?.()
    sendJson(res, 415, { ok: false, code: 'invalid', error: 'Expected a ZIP upload with Content-Type application/octet-stream.' })
    return
  }
  const url = new URL(req.url ?? '/', 'http://localhost')
  const workspaceId = url.searchParams.get('workspaceId') ?? ''
  let selectedIndexes
  try {
    selectedIndexes = parseDeepseekSelectedIndexes(url.searchParams.get('selected'))
  } catch (error) {
    req.resume?.()
    finishDeepseekImportFailure(res, error)
    return
  }
  const claim = service.claimDeepseekImport()
  if (claim === undefined) {
    req.resume?.()
    finishDeepseekImportFailure(res, new DeepseekImportError('busy', 'another DeepSeek import is already running'))
    return
  }
  let stagingDirectory
  try {
    const workspaceRegistry = ctx.get('workspaceRegistry')
    if (workspaceId === '' || workspaceRegistry?.get?.(workspaceId) === undefined) {
      req.resume?.()
      finishDeepseekImportFailure(res, new DeepseekImportError('workspace-not-found', 'the chosen workspace no longer exists'))
      return
    }
    stagingDirectory = await mkdtemp(join(systemTempDir(), 'dsh-chatlike-import-'))
    const archivePath = join(stagingDirectory, 'export.zip')
    try {
      await stageDeepseekImportUpload(req, archivePath, MAX_IMPORT_UPLOAD_BYTES)
    } catch (error) {
      if (res.destroyed === true || req.destroyed === true) return
      if (error instanceof DeepseekImportError) finishDeepseekImportFailure(res, error)
      else {
        finishDeepseekImportFailure(res, new DeepseekImportError(
          'staging-failed',
          `the uploaded archive could not be staged: ${error instanceof Error ? error.message : String(error)}`,
          { cause: error },
        ))
      }
      return
    }
    const cancel = new AbortController()
    let closedByClient = false
    const onClose = () => {
      if (res.writableEnded !== true) {
        closedByClient = true
        cancel.abort()
      }
    }
    if (typeof res.on === 'function') res.on('close', onClose)
    const signal = AbortSignal.any([claim.signal, cancel.signal])
    startDeepseekImportResponse(res)
    try {
      const value = await service.importDeepseek({
        archivePath,
        workspaceId,
        selectedIndexes,
        signal,
        onProgress: (done, total) => {
          writeDeepseekImportLine(res, { type: 'progress', done, total })
        },
      })
      writeDeepseekImportLine(res, { type: 'outcome', outcome: { ok: true, value } })
    } catch (error) {
      if (!closedByClient && res.destroyed !== true && res.writableEnded !== true) {
        writeDeepseekImportLine(res, {
          type: 'outcome',
          outcome: { ok: false, error: deepseekImportFailureBody(error) },
        })
      }
    } finally {
      if (typeof res.removeListener === 'function') res.removeListener('close', onClose)
      if (res.writableEnded !== true && res.destroyed !== true) res.end()
    }
  } catch (error) {
    if (!res.headersSent && res.writableEnded !== true && res.destroyed !== true) {
      finishDeepseekImportFailure(res, error)
    } else if (res.writableEnded !== true && res.destroyed !== true) {
      res.end()
    }
  } finally {
    claim.release()
    if (stagingDirectory !== undefined) {
      await removePath(stagingDirectory, { recursive: true, force: true }).catch(() => {})
    }
  }
}

function route(ctx, service, kind) {
  return async (req, res) => {
    if (!guard(req, res)) return
    try {
      if (kind === 'deepseek-import-limits') {
        if (req.method !== 'GET') {
          sendJson(res, 405, { ok: false, code: 'method', error: 'GET only' })
          return
        }
        sendJson(res, 200, { ok: true, ...service.deepseekImportLimits() })
        return
      }
      if (kind === 'deepseek-import-inspect') {
        await serveDeepseekImportInspect(ctx, service, req, res)
        return
      }
      if (kind === 'deepseek-import') {
        await serveDeepseekImport(ctx, service, req, res)
        return
      }
      if (kind === 'state') {
        if (req.method !== 'GET') {
          sendJson(res, 405, { ok: false, code: 'method', error: 'GET only' })
          return
        }
        const url = new URL(req.url ?? '/', 'http://localhost')
        const sessionId = requireSessionId(url.searchParams.get('sessionId') ?? '')
        sendJson(res, 200, await service.state(sessionId))
        return
      }
      if (kind === 'continue-progress') {
        if (req.method !== 'GET') {
          sendJson(res, 405, { ok: false, code: 'method', error: 'GET only' })
          return
        }
        const url = new URL(req.url ?? '/', 'http://localhost')
        const sessionId = requireSessionId(url.searchParams.get('sessionId') ?? '')
        sendJson(res, 200, service.continuationProgress(sessionId))
        return
      }
      if (kind === 'continue-progress-stream') {
        if (req.method !== 'GET') {
          sendJson(res, 405, { ok: false, code: 'method', error: 'GET only' })
          return
        }
        const url = new URL(req.url ?? '/', 'http://localhost')
        const sessionId = requireSessionId(url.searchParams.get('sessionId') ?? '')
        res.writeHead(200, {
          'content-type': 'text/event-stream; charset=utf-8',
          'cache-control': 'no-cache, no-transform',
          connection: 'keep-alive',
          'x-accel-buffering': 'no',
        })
        if (typeof res.flushHeaders === 'function') res.flushHeaders()
        let ended = false
        let heartbeat
        let unsubscribe = () => {}
        const finish = () => {
          if (ended) return
          ended = true
          if (heartbeat !== undefined) clearInterval(heartbeat)
          unsubscribe()
          if (res.writableEnded !== true && typeof res.end === 'function') res.end()
        }
        const send = (progress) => {
          if (ended) return
          try {
            res.write(`data: ${JSON.stringify(progress)}\n\n`)
          } catch {
            finish()
            return
          }
          if (progress?.pending !== true) finish()
        }
        unsubscribe = service.subscribeContinuationProgress(sessionId, send)
        send(service.continuationProgress(sessionId))
        if (!ended) {
          heartbeat = setInterval(() => {
            if (ended) return
            if (res.writableEnded === true) {
              finish()
              return
            }
            res.write(': keep-alive\n\n')
          }, 15000)
          heartbeat.unref?.()
          const onClose = () => { finish() }
          if (typeof req.on === 'function') req.on('close', onClose)
          if (typeof res.on === 'function') res.on('close', onClose)
        }
        return
      }
      if (req.method !== 'POST') {
        sendJson(res, 405, { ok: false, code: 'method', error: 'POST only' })
        return
      }
      const body = await readJsonBody(req, kind === 'edit' ? MAX_EDIT_BODY_BYTES : MAX_BODY_BYTES)
      let result
      if (kind === 'edit') result = await service.edit(body)
      else if (kind === 'attachment') result = await service.readPromptAttachment(body)
      else if (kind === 'branch1') result = await service.selectBranch(body, 'branch1')
      else if (kind === 'branch2') result = await service.selectBranch(body, 'branch2')
      else if (kind === 'regenerate') result = await service.regenerate(body)
      else if (kind === 'continue') result = await service.continueReply(body)
      else if (kind === 'continue-abort') result = await service.abortContinuation(body)
      else if (kind === 'visibility') result = await service.setVisibility(body)
      else if (kind === 'delete') result = await service.deleteTurn(body)
      else if (kind === 'tree') result = await service.tree(body)
      else if (kind === 'tree-select') result = await service.selectTreePath(body)
      else if (kind === 'tree-visibility') result = await service.setTreeVisibility(body)
      else if (kind === 'tree-annotate') result = await service.setTreeAnnotation(body)
      else if (kind === 'git-refs') result = await service.setGitRefs(body)
      else if (kind === 'workspace-repos') result = await service.workspaceRepos(body)
      else if (kind === 'tree-delete') result = await service.deleteTreeBranch(body)
      else if (kind === 'export-versions') result = { ok: true, ...(await service.exportVersions()) }
      else if (kind === 'repair-sessions') result = { ok: true, ...(await service.repairSessions()) }
      else throw new HttpError(404, 'not-found', 'Unknown route.')
      sendJson(res, 200, result)
    } catch (error) {
      sendError(ctx, res, error)
    }
  }
}

export function apply(ctx, config) {
  const runtime = ctx.get('chatlikeRuntime') ?? createHostRuntime(ctx)
  try {
    runtime.installProjection?.()
  } catch (error) {
    logWarn(ctx, `${PLUGIN_ID}: branch projection is not ready: ${errorText(error)}`)
  }
  if (typeof runtime.ensureReady === 'function') {
    void Promise.resolve(runtime.ensureReady()).catch((error) => {
      logWarn(ctx, `${PLUGIN_ID}: branch support is not ready: ${errorText(error)}`)
    })
  }
  const service = createService(ctx, runtime, config)
  ctx.effect(() => () => service.dispose(), `${PLUGIN_ID}: branch state`)
  ctx.effect(() => {
    if (typeof ctx.on !== 'function') return () => {}
    let dispose
    try {
      dispose = ctx.on('session/event', (session, event) => {
        if (event?.type !== 'turn/end') return
        const turn = event.data?.turn
        if (typeof session?.id !== 'string' || !Number.isInteger(turn)) return
        void service.captureLineageTurn(session, turn).catch((error) => {
          logWarn(ctx, `[${PLUGIN_ID}] lineage capture failed for session "${session.id}": ${errorText(error)}`)
        })
      }, { global: true })
    } catch (error) {
      logWarn(ctx, `[${PLUGIN_ID}] lineage capture listener is unavailable: ${errorText(error)}`)
      return () => {}
    }
    return typeof dispose === 'function' ? dispose : () => {}
  }, `${PLUGIN_ID}: lineage capture`)
  // Chatlike's path-switch carriers and hidden-turn placeholder messages are
  // internal projections, not user input, and must never reach any model.
  // DeepSeek's Messages adapter accepts images only in user/tool content.
  // Assistant images are still useful in the transcript, so for DeepSeek
  // requests only we replace them with the fixed text placeholder while
  // preserving every block position (and replay-signature index). Loop-built
  // requests are deep-frozen and llm/stream's next() carries no replacement
  // arguments; dispatch a request-only copy through the same public runtime.
  const llm = ctx.get('llm')
  if (llm !== undefined && llm !== null && typeof llm.stream === 'function') {
    const configService = ctx.get('config')
    const liveConfig = config ?? configService?.resolveConfigByPackage?.(PLUGIN_ID)
    const readSetting = (field) => {
      const value = liveConfig?.[field]
      try {
        return value !== undefined && value !== null && typeof value.get === 'function' ? value.get() : value
      } catch {
        return undefined
      }
    }
    ctx.on('llm/stream', (options, next) => {
      const sourceMessages = Array.isArray(options?.messages) ? options.messages : undefined
      const withoutInternal = sourceMessages === undefined
        ? undefined
        : sourceMessages.filter(message => (
          !isPluginCarrierMessage(message) && !isHiddenPlaceholderMessage(message)
        ))
      const removedInternal = withoutInternal !== undefined
        && withoutInternal.length !== sourceMessages.length
      const deepseek = typeof options?.provider === 'string' && /deepseek/iu.test(options.provider)
      const hasAssistantImages = deepseek && readSetting('assistantImageTextEnabled') !== false
        && withoutInternal !== undefined && withoutInternal.some(message => (
          message?.role === 'assistant' && Array.isArray(message.content)
          && message.content.some(block => block?.type === 'image')
        ))
      if (!removedInternal && !hasAssistantImages) return next()
      const baseMessages = removedInternal ? withoutInternal : sourceMessages
      if (!hasAssistantImages) return llm.stream({ ...options, messages: baseMessages })
      const sessionId = typeof options.sessionId === 'string' ? options.sessionId : undefined
      if (sessionId === undefined) {
        const messages = projectAssistantImagesForModel(baseMessages)
        return llm.stream({ ...options, messages })
      }
      return (async function* () {
        let imageTexts
        try {
          imageTexts = await service.imageTextsByMessage(sessionId)
        } catch (error) {
          logWarn(ctx, `[${PLUGIN_ID}] could not read per-image mapping text: ${errorText(error)}`)
        }
        const messages = projectAssistantImagesForModel(baseMessages, imageTexts)
        if (messages === baseMessages) {
          if (removedInternal) yield* llm.stream({ ...options, messages: baseMessages })
          else yield* next()
          return
        }
        yield* llm.stream({ ...options, messages })
      })()
    }, { global: true, prepend: true })
  }
  const webServer = ctx.get('webServer')
  if (webServer === undefined || webServer === null) {
    logWarn(ctx, `${PLUGIN_ID}: webServer is unavailable; chat actions are not mounted.`)
    return
  }
  for (const kind of ['state', 'continue-progress', 'continue-progress-stream', 'edit', 'attachment', 'branch1', 'branch2', 'regenerate', 'continue', 'continue-abort', 'visibility', 'delete', 'tree', 'tree-select', 'tree-visibility', 'tree-annotate', 'git-refs', 'workspace-repos', 'tree-delete', 'export-versions', 'repair-sessions', 'deepseek-import-limits', 'deepseek-import-inspect', 'deepseek-import']) {
    ctx.effect(() => webServer.register({
      kind: 'exact',
      path: `${ROUTE_BASE}/${kind}`,
      handler: route(ctx, service, kind),
    }), `${PLUGIN_ID}: route ${kind}`)
  }
}
