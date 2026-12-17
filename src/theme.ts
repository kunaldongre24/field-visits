// Formal business palette: light slate surfaces, navy primary, thin
// borders, restrained status colors. Desktop sidebar uses deep navy.

import type { Outcome } from './types';

export const theme = {
  colors: {
    background: '#EEF2F6',
    surface: '#FFFFFF',
    surfaceAlt: '#F8FAFC',
    text: '#0F172A',
    textSoft: '#334155',
    textMuted: '#64748B',
    border: '#D9E1EA',
    borderStrong: '#C3CEDA',
    primary: '#14406B',
    primaryHover: '#1B4F82',
    primaryText: '#FFFFFF',
    accent: '#14406B',
    accentText: '#FFFFFF',
    sidebar: '#102A43',
    sidebarActive: '#1B4F82',
    sidebarText: '#C3D0DF',
    sidebarMuted: '#8FA5BC',
    syncedBg: '#E7F6EC',
    syncedText: '#166534',
    pendingBg: '#FEF3C7',
    pendingText: '#92400E',
    offlineBg: '#FDECEC',
    offlineText: '#991B1B',
    danger: '#B91C1C',
  },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24 },
  radius: 8,
} as const;

/** Muted, professional per-outcome accents. */
export const OUTCOME_COLORS: Record<Outcome, string> = {
  purchased: '#15803D',
  interested: '#1D4ED8',
  closed: '#64748B',
  'no-decision-maker': '#B45309',
  'not-interested': '#B91C1C',
};

/** Desktop layout breakpoint (px). Below this the mobile shell is used. */
export const DESKTOP_MIN_WIDTH = 1024;
