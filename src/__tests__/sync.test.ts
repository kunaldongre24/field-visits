import { FakeServer } from '../fakeServer';
import {
  backoffMs,
  isDue,
  pendingCount,
  syncPending,
  syncVisit,
} from '../sync';
import { todaysVisits, type Visit } from '../types';

const NOW = new Date('2026-12-17T10:00:00.000Z').getTime();

function makeVisit(overrides: Partial<Visit> = {}): Visit {
  return {
    id: 'visit-1',
    shopName: 'Sunrise Grocers',
    outcome: 'interested',
    note: 'Asked for pricing',
    createdAt: new Date(NOW).toISOString(),
    status: 'pending',
    syncAttempts: 0,
    nextRetryAt: null,
    lastError: null,
    photoUri: null,
    ...overrides,
  };
}

describe('backoffMs', () => {
  it('doubles after each failure and caps at 30s', () => {
    expect(backoffMs(1)).toBe(2_000);
    expect(backoffMs(2)).toBe(4_000);
    expect(backoffMs(3)).toBe(8_000);
    expect(backoffMs(10)).toBe(30_000);
  });
});

describe('syncVisit', () => {
  it('marks a visit synced only after the transport resolves', async () => {
    const server = new FakeServer();
    const updated = await syncVisit(makeVisit(), server.transport(), NOW);
    expect(updated.status).toBe('synced');
    expect(updated.syncAttempts).toBe(1);
    expect(updated.nextRetryAt).toBeNull();
    expect(updated.lastError).toBeNull();
    expect(server.storedCount).toBe(1);
  });

  it('keeps a failed visit pending with a backoff time and the error', async () => {
    const server = new FakeServer();
    server.offline = true;
    const updated = await syncVisit(makeVisit(), server.transport(), NOW);
    expect(updated.status).toBe('pending');
    expect(updated.syncAttempts).toBe(1);
    expect(updated.lastError).toMatch(/offline|unreachable/i);
    expect(new Date(updated.nextRetryAt!).getTime()).toBe(NOW + backoffMs(1));
    expect(server.storedCount).toBe(0);
  });

  it('is not due again until its backoff window passes', async () => {
    const server = new FakeServer();
    server.offline = true;
    const failed = await syncVisit(makeVisit(), server.transport(), NOW);
    expect(isDue(failed, NOW + 1_000)).toBe(false);
    expect(isDue(failed, NOW + backoffMs(1))).toBe(true);
  });
});

describe('syncPending', () => {
  it('skips synced visits and respects backoff unless forced', async () => {
    const server = new FakeServer();
    const synced = makeVisit({ id: 'done', status: 'synced', syncAttempts: 1 });
    const waiting = makeVisit({
      id: 'waiting',
      nextRetryAt: new Date(NOW + 60_000).toISOString(),
    });
    const due = makeVisit({ id: 'due' });

    const result = await syncPending([synced, waiting, due], server.transport(), {
      nowMs: NOW,
    });
    expect(result.map((v) => v.status)).toEqual(['synced', 'pending', 'synced']);
    expect(server.attempts).toEqual(['due']);

    server.attempts = [];
    const forced = await syncPending(result, server.transport(), {
      nowMs: NOW,
      force: true,
    });
    expect(forced[1].status).toBe('synced');
    expect(server.attempts).toEqual(['waiting']);
  });

  it('retries are idempotent when the server stored the visit but the response was lost', async () => {
    const server = new FakeServer();
    server.loseNextResponse = true;
    const visit = makeVisit();

    const first = await syncVisit(visit, server.transport(), NOW);
    expect(first.status).toBe('pending'); // client never saw success
    expect(server.storedCount).toBe(1); // ...but the server has it

    const second = await syncVisit(first, server.transport(), NOW + 10_000);
    expect(second.status).toBe('synced');
    expect(server.storedCount).toBe(1); // no duplicate created by the retry
    expect(server.attempts).toEqual([visit.id, visit.id]);
  });

  it('one failing visit does not block the rest of the batch', async () => {
    const server = new FakeServer();
    server.failNext = 1;
    const [a, b] = await syncPending(
      [makeVisit({ id: 'a' }), makeVisit({ id: 'b' })],
      server.transport(),
      { nowMs: NOW },
    );
    expect(a.status).toBe('pending');
    expect(b.status).toBe('synced');
    expect(pendingCount([a, b])).toBe(1);
  });

  it('reports each outcome via onEach so progress can be persisted mid-batch', async () => {
    const server = new FakeServer();
    const seen: string[] = [];
    await syncPending(
      [makeVisit({ id: 'a' }), makeVisit({ id: 'b' })],
      server.transport(),
      { nowMs: NOW, onEach: (v) => seen.push(`${v.id}:${v.status}`) },
    );
    expect(seen).toEqual(['a:synced', 'b:synced']);
  });
});

describe('todaysVisits', () => {
  it("returns only today's visits, newest first", () => {
    const visits = [
      makeVisit({ id: 'old', createdAt: '2026-12-16T10:00:00.000Z' }),
      makeVisit({ id: 'morning', createdAt: '2026-12-17T08:00:00.000Z' }),
      makeVisit({ id: 'later', createdAt: '2026-12-17T09:30:00.000Z' }),
    ];
    // Use local noon to avoid timezone flakiness in the fixture.
    const now = new Date(2026, 11, 17, 12, 0, 0);
    const result = todaysVisits(
      visits.map((v) => ({
        ...v,
        createdAt: new Date(
          v.createdAt.slice(0, 10) === '2026-12-17'
            ? `2026-12-17T${v.id === 'later' ? '09:30' : '08:00'}:00`
            : '2026-12-16T08:00:00',
        ).toISOString(),
      })),
      now,
    );
    expect(result.map((v) => v.id)).toEqual(['later', 'morning']);
  });
});
