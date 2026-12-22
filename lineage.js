// Relationship-only branch lineage for dsh-chatlike.
//
// Message content remains in DSH's append-only Session log. These records keep
// stable branch identities, parent links, active selections, and the event
// references needed to resolve that content. They are deliberately independent
// of the current surface so compaction never removes branch-tree history.

import { GOAL_REPLAY_SOURCE_KIND, PLUGIN_SOURCE_PREFIX } from './logic.js'

export const LINEAGE_VERSION = 1
export const LINEAGE_CONTENT_RECORD_TYPE = 'plugin:dsh-chatlike/lineage-content'
export const LINEAGE_CONTENT_VERSION = 1
export const LINEAGE_CONTENT_ROLES = new Set(['user', 'assistant'])
export const LINEAGE_REPLY_KINDS = new Set([
  'original', 'edit', 'regenerate', 'continue', 'copy', 'unfinished',
])

const MAX_NAME_LENGTH = 80
const MAX_NOTE_LENGTH = 2000
const HUMAN_PROMPT_SOURCE_KINDS = new Set(['user', 'goal'])

export class LineageError extends Error {
  constructor(message) {
    super(`invalid lineage record: ${message}`)
    this.name = 'LineageError'
    this.code = 'invalid-lineage-record'
  }
}

function fail(message) {
  throw new LineageError(message)
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function requireRecord(value, label) {
  if (!isRecord(value)) fail(`${label} must be an object`)
  return value
}

function requireString(value, label) {
  if (typeof value !== 'string' || value.length === 0) {
    fail(`${label} must be a nonempty string`)
  }
  return value
}

function requireSeq(value, label) {
  if (!Number.isSafeInteger(value) || value < 0) {
    fail(`${label} must be a non-negative safe integer`)
  }
  return value
}

function requireTime(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    fail(`${label} must be a finite number`)
  }
  return value
}

function optionalBoolean(value, label) {
  if (value === undefined) return undefined
  if (typeof value !== 'boolean') fail(`${label} must be a boolean`)
  return value
}

function parseName(value, label) {
  if (value === undefined) return undefined
  if (typeof value !== 'string') fail(`${label} must be a string`)
  const name = value.replace(/\s+/g, ' ').trim()
  if (name.length > MAX_NAME_LENGTH) {
    fail(`${label} must be at most ${MAX_NAME_LENGTH} characters`)
  }
  return name === '' ? undefined : name
}

function parseNote(value, label) {
  if (value === undefined) return undefined
  if (typeof value !== 'string') fail(`${label} must be a string`)
  const note = value.trim()
  if (note.length > MAX_NOTE_LENGTH) {
    fail(`${label} must be at most ${MAX_NOTE_LENGTH} characters`)
  }
  return note === '' ? undefined : note
}

function parseGitRefs(value, label) {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) fail(`${label} must be an array`)
  const ids = new Set()
  const refs = value.map((entry, index) => {
    const at = `${label}[${index}]`
    requireRecord(entry, at)
    const id = requireString(entry.id, `${at}.id`)
    if (ids.has(id)) fail(`${at}.id duplicates another git reference`)
    ids.add(id)
    const repo = requireString(entry.repo, `${at}.repo`).trim()
    if (repo === '') fail(`${at}.repo must be nonempty`)
    const commit = requireString(entry.commit, `${at}.commit`).trim()
    if (commit === '') fail(`${at}.commit must be nonempty`)
    const subject = entry.subject === undefined ? undefined : requireString(entry.subject, `${at}.subject`)
    const committedAt = entry.committedAt === undefined
      ? undefined
      : requireTime(entry.committedAt, `${at}.committedAt`)
    const name = parseName(entry.name, `${at}.name`)
    return {
      id,
      repo,
      commit,
      ...(subject === undefined ? {} : { subject }),
      ...(committedAt === undefined ? {} : { committedAt }),
      ...(name === undefined ? {} : { name }),
    }
  })
  return refs.length === 0 ? undefined : refs
}

function parseImageTexts(value, label) {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) fail(`${label} must be an array`)
  const texts = value.map((entry, index) => {
    if (typeof entry !== 'string') fail(`${label}[${index}] must be a string`)
    return entry.trim()
  })
  return texts.some(text => text !== '') ? texts : undefined
}

function parseUsage(value, label) {
  if (value === undefined) return undefined
  requireRecord(value, label)
  return structuredClone(value)
}

/**
 * Parse one immutable content reference. `seq` names a committed Session event;
 * `messageId` preserves the durable message identity for that version. `turn`
 * is optional metadata and is not used as the content key.
 */
export function parseLineageSource(value, label = 'source') {
  requireRecord(value, label)
  const seq = requireSeq(value.seq, `${label}.seq`)
  const messageId = requireString(value.messageId, `${label}.messageId`)
  const turn = value.turn === undefined ? undefined : requireSeq(value.turn, `${label}.turn`)
  return {
    seq,
    messageId,
    ...(turn === undefined ? {} : { turn }),
  }
}

/** Parse one exchange grouping record. */
export function parseLineageExchange(value) {
  requireRecord(value, 'exchange')
  if (value.version !== LINEAGE_VERSION) fail('exchange.version is unsupported')
  const id = requireString(value.id, 'exchange.id')
  const sessionId = requireString(value.sessionId, 'exchange.sessionId')
  const sequence = requireSeq(value.sequence, 'exchange.sequence')
  const parentReplyId = value.parentReplyId === null
    ? null
    : requireString(value.parentReplyId, 'exchange.parentReplyId')
  const activePromptId = value.activePromptId === null
    ? null
    : requireString(value.activePromptId, 'exchange.activePromptId')
  requireRecord(value.activeReplyByPrompt, 'exchange.activeReplyByPrompt')
  const activeReplyByPrompt = {}
  for (const [promptId, replyId] of Object.entries(value.activeReplyByPrompt)) {
    if (promptId === '') fail('exchange.activeReplyByPrompt keys must be nonempty')
    activeReplyByPrompt[promptId] = requireString(
      replyId,
      `exchange.activeReplyByPrompt.${promptId}`,
    )
  }
  return {
    version: LINEAGE_VERSION,
    id,
    sessionId,
    sequence,
    parentReplyId,
    activePromptId,
    activeReplyByPrompt,
    createdAt: requireTime(value.createdAt, 'exchange.createdAt'),
    updatedAt: requireTime(value.updatedAt, 'exchange.updatedAt'),
  }
}

/**
 * Parse one immutable prompt version. Its parent exchange owns parentReplyId
 * and its active-reply pointer; the prompt node itself only carries identity,
 * ordering, metadata, and the user-event reference.
 */
export function parseLineagePrompt(value) {
  requireRecord(value, 'prompt')
  if (value.version !== LINEAGE_VERSION) fail('prompt.version is unsupported')
  if (value.kind !== 'prompt') fail('prompt.kind must be "prompt"')
  const name = parseName(value.name, 'prompt.name')
  const note = parseNote(value.note, 'prompt.note')
  return {
    version: LINEAGE_VERSION,
    id: requireString(value.id, 'prompt.id'),
    sessionId: requireString(value.sessionId, 'prompt.sessionId'),
    kind: 'prompt',
    exchangeId: requireString(value.exchangeId, 'prompt.exchangeId'),
    order: requireSeq(value.order, 'prompt.order'),
    createdAt: requireTime(value.createdAt, 'prompt.createdAt'),
    source: parseLineageSource(value.source, 'prompt.source'),
    ...(name === undefined ? {} : { name }),
    ...(note === undefined ? {} : { note }),
  }
}

/** Parse one immutable reply version. */
export function parseLineageReply(value) {
  requireRecord(value, 'reply')
  if (value.version !== LINEAGE_VERSION) fail('reply.version is unsupported')
  if (value.kind !== 'reply') fail('reply.kind must be "reply"')
  const replyKind = requireString(value.replyKind, 'reply.replyKind')
  if (!LINEAGE_REPLY_KINDS.has(replyKind)) fail('reply.replyKind is invalid')
  const name = parseName(value.name, 'reply.name')
  const note = parseNote(value.note, 'reply.note')
  const gitRefs = parseGitRefs(value.gitRefs, 'reply.gitRefs')
  const usage = parseUsage(value.usage, 'reply.usage')
  const imageTexts = parseImageTexts(value.imageTexts, 'reply.imageTexts')
  const unfinished = optionalBoolean(value.unfinished, 'reply.unfinished')
  const hidden = optionalBoolean(value.hidden, 'reply.hidden')
  const goalLocked = optionalBoolean(value.goalLocked, 'reply.goalLocked')
  return {
    version: LINEAGE_VERSION,
    id: requireString(value.id, 'reply.id'),
    sessionId: requireString(value.sessionId, 'reply.sessionId'),
    kind: 'reply',
    exchangeId: requireString(value.exchangeId, 'reply.exchangeId'),
    promptId: requireString(value.promptId, 'reply.promptId'),
    order: requireSeq(value.order, 'reply.order'),
    replyKind,
    createdAt: requireTime(value.createdAt, 'reply.createdAt'),
    source: parseLineageSource(value.source, 'reply.source'),
    ...(name === undefined ? {} : { name }),
    ...(note === undefined ? {} : { note }),
    ...(gitRefs === undefined ? {} : { gitRefs }),
    ...(usage === undefined ? {} : { usage }),
    ...(imageTexts === undefined ? {} : { imageTexts }),
    ...(unfinished === undefined ? {} : { unfinished }),
    ...(hidden === undefined ? {} : { hidden }),
    ...(goalLocked === undefined ? {} : { goalLocked }),
  }
}

/** Parse one session-level lineage head and ingestion cursor record. */
export function parseLineageSession(value) {
  requireRecord(value, 'session')
  if (value.version !== LINEAGE_VERSION) fail('session.version is unsupported')
  return {
    version: LINEAGE_VERSION,
    sessionId: requireString(value.sessionId, 'session.sessionId'),
    headReplyId: value.headReplyId === null
      ? null
      : requireString(value.headReplyId, 'session.headReplyId'),
    cursorSeq: requireSeq(value.cursorSeq, 'session.cursorSeq'),
    nextSequence: requireSeq(value.nextSequence, 'session.nextSequence'),
    createdAt: requireTime(value.createdAt, 'session.createdAt'),
    updatedAt: requireTime(value.updatedAt, 'session.updatedAt'),
  }
}

/** Parse one old-branch-id to lineage-node mapping. */
export function parseLineageLink(value) {
  requireRecord(value, 'link')
  if (value.version !== LINEAGE_VERSION) fail('link.version is unsupported')
  const kind = requireString(value.kind, 'link.kind')
  if (kind !== 'branch1' && kind !== 'branch2') fail('link.kind is invalid')
  const replyId = value.replyId === undefined
    ? undefined
    : requireString(value.replyId, 'link.replyId')
  if (kind === 'branch2' && replyId === undefined) fail('link.replyId is required for branch2')
  return {
    version: LINEAGE_VERSION,
    sessionId: requireString(value.sessionId, 'link.sessionId'),
    kind,
    legacyId: requireString(value.legacyId, 'link.legacyId'),
    exchangeId: requireString(value.exchangeId, 'link.exchangeId'),
    promptId: requireString(value.promptId, 'link.promptId'),
    ...(replyId === undefined ? {} : { replyId }),
  }
}

/** Parse one explicit session-mode tag (new lineage vs legacy fallback). */
export function parseLineageMode(value) {
  requireRecord(value, 'mode')
  if (value.version !== LINEAGE_VERSION) fail('mode.version is unsupported')
  const mode = requireString(value.mode, 'mode.mode')
  if (mode !== 'v2' && mode !== 'legacy') fail('mode.mode is invalid')
  const since = value.since === undefined
    ? undefined
    : requireTime(value.since, 'mode.since')
  const legacyMigratedAt = value.legacyMigratedAt === undefined
    ? undefined
    : requireTime(value.legacyMigratedAt, 'mode.legacyMigratedAt')
  return {
    version: LINEAGE_VERSION,
    sessionId: requireString(value.sessionId, 'mode.sessionId'),
    mode,
    ...(since === undefined ? {} : { since }),
    ...(legacyMigratedAt === undefined ? {} : { legacyMigratedAt }),
    taggedAt: requireTime(value.taggedAt, 'mode.taggedAt'),
  }
}

/** Parse one relation-store metadata value (for example the v2 rollout time). */
export function parseLineageMeta(value) {
  requireRecord(value, 'meta')
  if (value.version !== LINEAGE_VERSION) fail('meta.version is unsupported')
  return {
    version: LINEAGE_VERSION,
    key: requireString(value.key, 'meta.key'),
    value: requireTime(value.value, 'meta.value'),
  }
}

/**
 * Validate a content-anchor plugin record. Anchors are used only for versions
 * that have no native Session event of their own; they carry JSON message
 * content but never a surfaceOp, so they cannot alter the model surface.
 */
export function parseLineageContentAnchor(value) {
  requireRecord(value, 'contentAnchor')
  if (value.version !== LINEAGE_CONTENT_VERSION) fail('contentAnchor.version is unsupported')
  const role = requireString(value.role, 'contentAnchor.role')
  if (!LINEAGE_CONTENT_ROLES.has(role)) fail('contentAnchor.role is invalid')
  if (!Array.isArray(value.content)) fail('contentAnchor.content must be an array')
  const content = structuredClone(value.content)
  return {
    version: LINEAGE_CONTENT_VERSION,
    sessionId: requireString(value.sessionId, 'contentAnchor.sessionId'),
    role,
    messageId: requireString(value.messageId, 'contentAnchor.messageId'),
    content,
  }
}

function isPluginSource(event) {
  const kind = event?.data?.source?.kind
  return typeof kind === 'string' && kind.startsWith(PLUGIN_SOURCE_PREFIX)
}

function isBranchReplayTurn(events) {
  return events.some(event => {
    if (event.type !== 'user/message' && event.type !== 'assistant/message' && event.type !== 'tool/result') {
      return false
    }
    if (isPluginSource(event)) return true
    const source = event.data?.source
    return source?.branchReplayBy !== undefined
      || source?.kind === GOAL_REPLAY_SOURCE_KIND
  })
}

/**
 * Build the lineage nodes for one ordinary closed DSH turn. Branch replays and
 * internal/context-only turns return undefined; those versions are recorded by
 * the branch operation that materializes them.
 *
 * The caller supplies the stable IDs and the parent reply selected in the new
 * relation store at the moment the turn started. No surface fold is consulted.
 */
export function lineageTurnNodes({
  events,
  index,
  sessionId,
  turn,
  exchangeId,
  promptId,
  replyId,
  sequence,
  parentReplyId = null,
  now = Date.now(),
}) {
  const turnEvents = events.filter(event => index.turnOf.get(event.seq) === turn)
  if (turnEvents.length === 0 || isBranchReplayTurn(turnEvents)) return undefined
  const end = [...turnEvents].reverse().find(event => event.type === 'turn/end'
    && (event.data?.turn === undefined || event.data.turn === turn))
  if (end === undefined) return undefined
  const promptEvent = turnEvents.find(event => (
    event.type === 'user/message'
    && HUMAN_PROMPT_SOURCE_KINDS.has(event.data?.source?.kind)
    && typeof event.data?.id === 'string'
    && event.data.id !== ''
  ))
  if (promptEvent === undefined) return undefined
  const replyEvent = [...turnEvents].reverse().find(event => (
    event.type === 'assistant/message'
    && typeof event.data?.message?.id === 'string'
    && event.data.message.id !== ''
    && Array.isArray(event.data.message.content)
    && event.data.message.content.length > 0
  ))
  if (replyEvent === undefined) return undefined
  const reason = end.data?.reason?.kind
  const replyKind = reason === 'aborted' || reason === 'error' || reason === 'interrupted'
    || replyEvent.data?.interrupted === true
    ? 'unfinished'
    : 'original'
  const prompt = parseLineagePrompt({
    version: LINEAGE_VERSION,
    id: promptId,
    sessionId,
    kind: 'prompt',
    exchangeId,
    order: 0,
    createdAt: typeof promptEvent.time === 'number' && Number.isFinite(promptEvent.time)
      ? promptEvent.time
      : now,
    source: {
      seq: promptEvent.seq,
      messageId: promptEvent.data.id,
      turn,
    },
  })
  const reply = parseLineageReply({
    version: LINEAGE_VERSION,
    id: replyId,
    sessionId,
    kind: 'reply',
    exchangeId,
    promptId,
    order: 0,
    replyKind,
    createdAt: typeof replyEvent.time === 'number' && Number.isFinite(replyEvent.time)
      ? replyEvent.time
      : now,
    source: {
      seq: replyEvent.seq,
      messageId: replyEvent.data.message.id,
      turn,
    },
    ...(replyEvent.data?.interrupted === true || replyKind === 'unfinished'
      ? { unfinished: true }
      : {}),
  })
  const exchange = parseLineageExchange({
    version: LINEAGE_VERSION,
    id: exchangeId,
    sessionId,
    sequence,
    parentReplyId,
    activePromptId: promptId,
    activeReplyByPrompt: { [promptId]: replyId },
    createdAt: now,
    updatedAt: now,
  })
  return { exchange, prompt, reply }
}
