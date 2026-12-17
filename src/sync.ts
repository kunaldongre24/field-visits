// Sync / retry engine. Pure TypeScript (no RN imports) so it can be unit
// tested in Node with a fake transport.
//
// Design notes:
// - A visit is marked `synced` only after the transport resolves.
// - On failure the visit stays `pending` and gets an exponential-backoff
//   `nextRetryAt`, so a flaky network isn't hammered.
// - Retries send the same visit `id`, which the server uses as an
//   idempotency key: if a response is lost after the server stored the
//   visit, the retry is a no-op server-side instead of a duplicate.
// - syncPending processes visits sequentially in log order and reports
//   each outcome via `onEach`, so the caller can persist progress after
//   every visit. Being killed mid-batch loses nothing already synced.

import type { Transport, Visit } from './types';

export const BASE_BACKOFF_MS = 2_000;
export const MAX_BACKOFF_MS = 30_000;

/** Delay before the next retry, given how many attempts have failed (>=1). */
export function backoffMs(failedAttempts: number): number {
  const exponent = Math.max(0, failedAttempts - 1);
  return Math.min(BASE_BACKOFF_MS * 2 ** exponent, MAX_BACKOFF_MS);
}

export function isDue(visit: Visit, nowMs: number): boolean {
  if (visit.status === 'synced') return false;
  if (visit.nextRetryAt == null) return true;
  return new Date(visit.nextRetryAt).getTime() <= nowMs;
}

export function pendingCount(visits: Visit[]): number {
  return visits.filter((v) => v.status !== 'synced').length;
}

/** Attempt to sync one visit. Always returns a new Visit object. */
export async function syncVisit(
  visit: Visit,
  transport: Transport,
  nowMs: number = Date.now(),
): Promise<Visit> {
  const attempts = visit.syncAttempts + 1;
  try {
    await transport({ ...visit, status: 'syncing', syncAttempts: attempts });
    return {
      ...visit,
      status: 'synced',
      syncAttempts: attempts,
      nextRetryAt: null,
      lastError: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      ...visit,
      status: 'pending',
      syncAttempts: attempts,
      nextRetryAt: new Date(nowMs + backoffMs(attempts)).toISOString(),
      lastError: message,
    };
  }
}

export interface SyncPendingOptions {
  nowMs?: number;
  /** When true, ignore backoff windows (manual "Sync now" / reconnect). */
  force?: boolean;
  /** Called with each updated visit as soon as its attempt finishes. */
  onEach?: (visit: Visit) => void;
}

/**
 * Sync every pending visit that is due (or all pending visits if `force`).
 * Returns the full updated list, preserving the input order.
 */
export async function syncPending(
  visits: Visit[],
  transport: Transport,
  options: SyncPendingOptions = {},
): Promise<Visit[]> {
  const nowMs = options.nowMs ?? Date.now();
  const result: Visit[] = [];
  for (const visit of visits) {
    if (visit.status === 'synced' || (!options.force && !isDue(visit, nowMs))) {
      result.push(visit);
      continue;
    }
    const updated = await syncVisit(visit, transport, nowMs);
    result.push(updated);
    options.onEach?.(updated);
  }
  return result;
}
