/**
 * Extension point for goal-message operations.
 *
 * A policy is a small synchronous object:
 *   { version: 1, id: string, capabilities(context) -> { edit?, regenerate?, hide?, delete?, branch? } }
 * `context` receives { messageId, role, turn, goalLocked }.
 * Missing capabilities default to false. The installed default allows every
 * action. Goal state itself is never edited: historical goal-sourced prompts
 * copied to another branch are marked as replay history, and native prompt
 * paths re-admit ordinary user messages, so DSH's strict goal fold never sees
 * an extra admitted round. Raw goal/change and goal-sourced events stay in the
 * log. A custom policy can still restrict actions through
 * `runtime.goalMessagePolicy` or the optional `chatlikeGoalMessagePolicy`
 * context service without changing the projection or goal-turn detection.
 */
export const GOAL_MESSAGE_POLICY_VERSION = 1
export const GOAL_MESSAGE_CAPABILITY_NAMES = Object.freeze([
  'edit', 'regenerate', 'hide', 'delete', 'branch',
])
export const GOAL_MESSAGE_CAPABILITIES_NONE = Object.freeze({
  edit: false, regenerate: false, hide: false, delete: false, branch: false,
})
export const GOAL_MESSAGE_CAPABILITIES_ALL = Object.freeze({
  edit: true, regenerate: true, hide: true, delete: true, branch: true,
})
export const DEFAULT_GOAL_MESSAGE_POLICY = Object.freeze({
  version: GOAL_MESSAGE_POLICY_VERSION,
  id: 'goal-messages-all',
  reasonCode: 'goal-locked',
  reasonKey: 'error.goalLocked',
  reasonMessage: 'Goal-related actions are restricted by the current goal policy.',
  capabilities() { return GOAL_MESSAGE_CAPABILITIES_ALL },
})

/** Normalize a candidate policy; invalid or absent policies use the allow-all default. */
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
  return 'Goal-related actions are restricted by the current goal policy.'
}
