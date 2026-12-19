/**
 * Extension point for goal-message operations.
 *
 * A policy is a small synchronous object:
 *   { version: 1, id: string, capabilities(context) -> { edit?, regenerate?, continue?, hide?, delete?, branch? } }
 * `context` receives { messageId, role, turn, goalLocked }.
 * Missing capabilities default to false. The installed version ships a
 * conservative policy: editing, regenerating, hiding, deleting, and branching
 * remain disabled because DSH's goal fold strict-replays the whole log and
 * rejects branch replays that copy goal-sourced turns. Request-only
 * continuation is allowed: it forwards the goal prompt as ordinary text and
 * never replays it as a goal round. A future version can supply a more capable
 * implementation through `runtime.goalMessagePolicy` or the optional
 * `chatlikeGoalMessagePolicy` context service without changing the projection
 * or the host's goal-turn detection.
 */
export const GOAL_MESSAGE_POLICY_VERSION = 1
export const GOAL_MESSAGE_CAPABILITY_NAMES = Object.freeze([
  'edit', 'regenerate', 'continue', 'hide', 'delete', 'branch',
])
export const GOAL_MESSAGE_CAPABILITIES_NONE = Object.freeze({
  edit: false, regenerate: false, continue: false, hide: false, delete: false, branch: false,
})
const GOAL_MESSAGE_CAPABILITIES_DEFAULT = Object.freeze({
  ...GOAL_MESSAGE_CAPABILITIES_NONE, continue: true,
})
export const DEFAULT_GOAL_MESSAGE_POLICY = Object.freeze({
  version: GOAL_MESSAGE_POLICY_VERSION,
  id: 'goal-messages-read-only',
  reasonCode: 'goal-locked',
  reasonKey: 'error.goalLocked',
  reasonMessage: 'Goal-related messages are read-only.',
  capabilities() { return GOAL_MESSAGE_CAPABILITIES_DEFAULT },
})

/** Normalize a candidate policy; invalid or absent policies stay read-only. */
export function normalizeGoalMessagePolicy(policy) {
  if (policy === undefined || policy === null) return DEFAULT_GOAL_MESSAGE_POLICY
  if (typeof policy !== 'object' || policy.version !== GOAL_MESSAGE_POLICY_VERSION
    || typeof policy.capabilities !== 'function') return DEFAULT_GOAL_MESSAGE_POLICY
  return policy
}

/** Read one message's capabilities, failing closed on an invalid result. */
export function goalMessageCapabilities(policy, context) {
  let value
  try {
    value = (policy ?? DEFAULT_GOAL_MESSAGE_POLICY).capabilities(context)
  } catch {
    return GOAL_MESSAGE_CAPABILITIES_NONE
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return GOAL_MESSAGE_CAPABILITIES_NONE
  }
  return Object.freeze(Object.fromEntries(GOAL_MESSAGE_CAPABILITY_NAMES.map(name => [
    name, value[name] === true,
  ])))
}

export function goalMessageAllows(policy, context, action) {
  return GOAL_MESSAGE_CAPABILITY_NAMES.includes(action)
    && goalMessageCapabilities(policy, context)[action] === true
}

export function goalMessageReason(policy) {
  if (typeof policy?.reasonCode === 'string' && policy.reasonCode !== '') return policy.reasonCode
  return 'goal-locked'
}

export function goalMessageReasonKey(policy) {
  if (typeof policy?.reasonKey === 'string' && policy.reasonKey !== '') return policy.reasonKey
  return 'error.goalLocked'
}

export function goalMessageReasonMessage(policy) {
  if (typeof policy?.reasonMessage === 'string' && policy.reasonMessage !== '') return policy.reasonMessage
  return 'Goal-related messages are read-only.'
}
