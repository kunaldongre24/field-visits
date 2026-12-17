// Bold dark "field at night" palette: deep indigo surfaces, violet→pink
// gradients, and electric lime reserved for "synced / go" moments.

import type { Outcome } from './types';

export const theme = {
  colors: {
    background: '#0A0F24',
    surface: '#151C3F',
    surfaceAlt: '#1C2650',
    text: '#F8FAFC',
    textSoft: '#C7D2FE',
    textMuted: '#8B96C9',
    border: '#2A3568',
    primary: '#8B7CFF',
    primaryText: '#FFFFFF',
    accent: '#C8F751',
    accentText: '#131A00',
    syncedBg: 'rgba(200,247,81,0.16)',
    syncedText: '#C8F751',
    pendingBg: 'rgba(251,191,36,0.16)',
    pendingText: '#FBBF24',
    offlineBg: 'rgba(251,113,133,0.16)',
    offlineText: '#FB7185',
    danger: '#FB7185',
  },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24 },
  radius: 20,
} as const;

/** Violet → purple → pink, used for the hero panel and primary actions. */
export const HERO_GRADIENT: readonly [string, string, string] = [
  '#6366F1',
  '#A855F7',
  '#EC4899',
];

/** Per-outcome accent, shared by visit cards and the form's outcome grid. */
export const OUTCOME_COLORS: Record<Outcome, string> = {
  purchased: '#C8F751',
  interested: '#8B7CFF',
  closed: '#94A3B8',
  'no-decision-maker': '#FBBF24',
  'not-interested': '#FB7185',
};
