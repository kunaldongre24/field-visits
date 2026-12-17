// On-device persistence via AsyncStorage (localStorage on web).
// Visits are written through on every change and read back on launch,
// so they survive app restarts with no network at all.

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Visit } from './types';

export const STORAGE_KEY = 'field-visits:v1';

export async function saveVisits(visits: Visit[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(visits));
}

/**
 * Load visits. Corrupt or missing data yields an empty list rather than a
 * crash — the agent can keep logging and nothing already shown is lost.
 * A visit left in `syncing` (app killed mid-sync) is normalised to
 * `pending` so it will be retried.
 */
export async function loadVisits(): Promise<Visit[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (v): v is Visit =>
          typeof v === 'object' &&
          v !== null &&
          typeof (v as Visit).id === 'string' &&
          typeof (v as Visit).shopName === 'string' &&
          typeof (v as Visit).createdAt === 'string',
      )
      .map((v) => (v.status === 'syncing' ? { ...v, status: 'pending' as const } : v));
  } catch {
    return [];
  }
}
