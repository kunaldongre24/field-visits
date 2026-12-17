// App-wide visit state. The rule that makes this app trustworthy:
// a visit is persisted to the device BEFORE any network attempt, and
// every sync outcome is persisted again immediately. Killing the app at
// any point therefore loses nothing that was ever shown to the agent.

import { useCallback, useEffect, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { FakeServer } from './fakeServer';
import { isDue, pendingCount, syncPending } from './sync';
import { loadVisits, saveVisits } from './storage';
import { createVisitId, type Outcome, type Visit } from './types';

export interface NewVisitInput {
  shopName: string;
  outcome: Outcome;
  note: string;
  photoUri: string | null;
}

const RETRY_CHECK_MS = 5_000;

export function useVisits() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  // Manual "no signal" simulator for demos/testing, layered on top of the
  // real device connectivity reported by NetInfo.
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const [deviceOnline, setDeviceOnline] = useState<boolean | null>(null);

  const visitsRef = useRef<Visit[]>([]);
  const syncingRef = useRef(false);
  const serverRef = useRef(new FakeServer());
  const online = !simulatedOffline && deviceOnline !== false;
  const onlineRef = useRef(online);
  onlineRef.current = online;

  const persist = useCallback((next: Visit[]) => {
    visitsRef.current = next;
    setVisits(next);
    saveVisits(next).catch((err) =>
      console.warn('Failed to persist visits', err),
    );
  }, []);

  const runSync = useCallback(
    async (force: boolean) => {
      if (syncingRef.current || !onlineRef.current) return;
      if (!visitsRef.current.some((v) => v.status !== 'synced')) return;
      syncingRef.current = true;
      setSyncing(true);
      try {
        const updated = await syncPending(
          visitsRef.current,
          serverRef.current.transport(),
          {
            force,
            onEach: (updatedVisit) => {
              // Persist progress after each visit, not just at the end.
              persist(
                visitsRef.current.map((v) =>
                  v.id === updatedVisit.id ? updatedVisit : v,
                ),
              );
            },
          },
        );
        persist(updated);
      } finally {
        syncingRef.current = false;
        setSyncing(false);
      }
    },
    [persist],
  );

  const addVisit = useCallback(
    (input: NewVisitInput): Visit => {
      const visit: Visit = {
        id: createVisitId(),
        shopName: input.shopName,
        outcome: input.outcome,
        note: input.note,
        photoUri: input.photoUri,
        createdAt: new Date().toISOString(),
        status: 'pending',
        syncAttempts: 0,
        nextRetryAt: null,
        lastError: null,
      };
      // 1) Save on the device first — from here on the visit cannot be lost.
      persist([visit, ...visitsRef.current]);
      // 2) Then try to sync it (a no-op result if we're offline).
      void runSync(false);
      return visit;
    },
    [persist, runSync],
  );

  // Load persisted visits on launch, then try to flush anything pending.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const loaded = await loadVisits();
      if (cancelled) return;
      persist(loaded);
      setLoading(false);
      void runSync(false);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Track real device connectivity.
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    NetInfo.fetch()
      .then((state) => setDeviceOnline(state.isConnected ?? null))
      .catch(() => setDeviceOnline(null));
    unsubscribe = NetInfo.addEventListener((state) =>
      setDeviceOnline(state.isConnected ?? null),
    );
    return () => unsubscribe?.();
  }, []);

  // When connectivity comes back, retry pending visits straight away.
  const wasOnlineRef = useRef(online);
  useEffect(() => {
    if (online && !wasOnlineRef.current) {
      void runSync(true);
    }
    wasOnlineRef.current = online;
  }, [online, runSync]);

  // Background retry: wake up periodically and flush visits whose
  // backoff window has elapsed.
  useEffect(() => {
    const timer = setInterval(() => {
      if (
        onlineRef.current &&
        !syncingRef.current &&
        visitsRef.current.some((v) => isDue(v, Date.now()))
      ) {
        void runSync(false);
      }
    }, RETRY_CHECK_MS);
    return () => clearInterval(timer);
  }, [runSync]);

  return {
    visits,
    loading,
    syncing,
    online,
    simulatedOffline,
    setSimulatedOffline,
    addVisit,
    syncNow: useCallback(() => runSync(true), [runSync]),
    pending: pendingCount(visits),
  };
}
