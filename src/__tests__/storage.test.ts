// Storage tests use an in-memory AsyncStorage mock, i.e. they verify the
// save/load contract (including restart behaviour) without a device.

const mockBacking = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockBacking.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      mockBacking.set(key, value);
    }),
  },
}));

import { loadVisits, saveVisits, STORAGE_KEY } from '../storage';
import type { Visit } from '../types';

function makeVisit(overrides: Partial<Visit> = {}): Visit {
  return {
    id: 'visit-1',
    shopName: 'Sunrise Grocers',
    outcome: 'purchased',
    note: '',
    createdAt: '2026-12-17T09:00:00.000Z',
    status: 'pending',
    syncAttempts: 0,
    nextRetryAt: null,
    lastError: null,
    photoUri: null,
    ...overrides,
  };
}

beforeEach(() => mockBacking.clear());

describe('visit persistence', () => {
  it('round-trips visits through storage (survives a restart)', async () => {
    const visits = [makeVisit(), makeVisit({ id: 'v2', status: 'synced' })];
    await saveVisits(visits);
    await expect(loadVisits()).resolves.toEqual(visits);
  });

  it('returns an empty list when nothing has been stored yet', async () => {
    await expect(loadVisits()).resolves.toEqual([]);
  });

  it('returns an empty list instead of crashing on corrupt data', async () => {
    mockBacking.set(STORAGE_KEY, '{not json');
    await expect(loadVisits()).resolves.toEqual([]);
  });

  it('normalises a visit left mid-sync back to pending so it is retried', async () => {
    mockBacking.set(
      STORAGE_KEY,
      JSON.stringify([makeVisit({ status: 'syncing' })]),
    );
    const loaded = await loadVisits();
    expect(loaded[0].status).toBe('pending');
  });
});
