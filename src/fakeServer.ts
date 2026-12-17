// Local stub standing in for the real backend endpoint.
//
// It behaves like a plausible server, including the awkward failure mode:
// a visit can be stored but the response lost, so the client retries.
// Deduplication is by idempotency key (= visit id), which is exactly what
// makes that retry safe. Set `offline` to simulate having no signal, or
// `loseNextResponse` / `failNext` to simulate specific failures in tests.

import type { Transport, Visit } from './types';

export class NetworkError extends Error {
  constructor(message = 'Network unreachable') {
    super(message);
    this.name = 'NetworkError';
  }
}

export class FakeServer {
  /** idempotencyKey -> stored payload. */
  readonly records = new Map<string, Visit>();
  /** Every push attempt, including failed ones (for tests/debugging). */
  attempts: string[] = [];
  offline = false;
  /** Fail the next N pushes with a NetworkError, storing nothing. */
  failNext = 0;
  /** Store the next push but throw anyway — simulates a lost response. */
  loseNextResponse = false;

  get storedCount(): number {
    return this.records.size;
  }

  transport(): Transport {
    return async (visit: Visit) => {
      this.attempts.push(visit.id);
      if (this.offline) {
        throw new NetworkError('No signal (simulated offline)');
      }
      if (!this.records.has(visit.id)) {
        this.records.set(visit.id, { ...visit, status: 'synced' });
      }
      if (this.loseNextResponse) {
        this.loseNextResponse = false;
        throw new NetworkError('Response lost after server stored the visit');
      }
      if (this.failNext > 0) {
        this.failNext -= 1;
        this.records.delete(visit.id);
        throw new NetworkError('Connection dropped');
      }
    };
  }
}
