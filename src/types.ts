// Core domain types for a logged shop visit. Kept free of React Native
// imports so the sync logic and its tests run in plain Node.

export type Outcome =
  | 'purchased'
  | 'interested'
  | 'closed'
  | 'no-decision-maker'
  | 'not-interested';

export const OUTCOMES: { value: Outcome; label: string }[] = [
  { value: 'purchased', label: 'Purchased' },
  { value: 'interested', label: 'Interested' },
  { value: 'closed', label: 'Closed' },
  { value: 'no-decision-maker', label: 'No decision-maker' },
  { value: 'not-interested', label: 'Not interested' },
];

export function outcomeLabel(outcome: Outcome): string {
  return OUTCOMES.find((o) => o.value === outcome)?.label ?? outcome;
}

export type VisitStatus = 'pending' | 'syncing' | 'synced';

export interface Visit {
  id: string;
  shopName: string;
  outcome: Outcome;
  note: string;
  /** ISO timestamp of when the visit was logged on the device. */
  createdAt: string;
  status: VisitStatus;
  /** Number of sync attempts made so far. */
  syncAttempts: number;
  /** ISO timestamp before which automatic retry should wait, or null if due now. */
  nextRetryAt: string | null;
  lastError: string | null;
  /** Optional shop-front photo as a data URI (see LogVisitScreen). */
  photoUri: string | null;
}

/** A transport pushes one visit to the server. It must throw on failure. */
export type Transport = (visit: Visit) => Promise<void>;

export function createVisitId(): string {
  // UUID-shaped id without a native dependency. The id doubles as the
  // idempotency key on the server, so it must be stable across retries.
  const rand = (n: number) =>
    Array.from({ length: n }, () =>
      Math.floor(Math.random() * 16).toString(16),
    ).join('');
  return `${rand(8)}-${rand(4)}-4${rand(3)}-${rand(4)}-${rand(12)}`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isToday(iso: string, now: Date = new Date()): boolean {
  const d = new Date(iso);
  return !Number.isNaN(d.getTime()) && isSameDay(d, now);
}

export function todaysVisits(visits: Visit[], now: Date = new Date()): Visit[] {
  return visits
    .filter((v) => isToday(v.createdAt, now))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
