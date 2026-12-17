import {
  bracketFor,
  foldSurfaceNodes,
  indexEvents,
  isPluginCarrier,
} from './logic.js'
import { buildReplayWrites } from './native.js'

/**
 * Find the first completed turn where one Branch 2 version is the closing
 * answer. That prefix is a clean snapshot of the complete conversation version:
 * later branch operations have not happened yet.
 * @param events - append-only log of the source Session.
 * @param messageId - the stable host message id of a Branch 2 version.
 */
export function findLeafSnapshot(events, messageId) {
  if (typeof messageId !== 'string' || messageId === '') return undefined
  const index = indexEvents(events)
  let occurrence
  for (const event of events) {
    if (event.type === 'assistant/message' && event.data?.message?.id === messageId) {
      occurrence = event
      break
    }
  }
  if (occurrence === undefined) return undefined
  const turn = index.turnOf.get(occurrence.seq)
  const boundary = typeof turn === 'number'
    ? bracketFor(index, occurrence.seq, turn)?.endSeq
    : undefined
  if (typeof boundary !== 'number') return undefined
  const prefix = events.filter(event => event.seq <= boundary)
  return { seq: boundary, turn, nodes: foldSurfaceNodes(prefix).nodes }
}

/**
 * Rebuild a clean, compact conversation from one snapshot: replay only the
 * surface nodes of that snapshot into new turns, with fresh message ids. The
 * copied transcript contains no superseded branches, variant records, or
 * path-switch carriers.
 */
export function buildCleanConversationWrites({
  events, snapshot, startSeq, baseTurn, operationId,
}) {
  const prefix = events.filter(event => event.seq <= snapshot.seq)
  const index = indexEvents(prefix)
  // A path-switch carrier is a surface node, but replay must not turn it into
  // an empty extra turn in the exported conversation.
  const nodes = snapshot.nodes.filter((seq) => {
    const event = index.bySeq.get(seq)
    return event !== undefined && !isPluginCarrier(event)
      && (event.type === 'user/message' || event.type === 'assistant/message' || event.type === 'tool/result')
  })
  const turnOrder = [...new Set(nodes
    .map(seq => index.turnOf.get(seq))
    .filter(turn => typeof turn === 'number' && turn >= 0))]
    .sort((left, right) => left - right)
  return buildReplayWrites({
    events: prefix,
    plan: { shadowed: nodes, promptSeq: -1, turn: 0 },
    promptCopied: true,
    baseTurn,
    startSeq,
    operationId,
    turnOrder,
  })
}
