import { Image, StyleSheet, Text, View } from 'react-native';
import { OUTCOME_COLORS, theme } from '../theme';
import { outcomeLabel, type Visit } from '../types';

function formatTime(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function SyncBadge({ visit }: { visit: Visit }) {
  if (visit.status === 'synced') {
    return (
      <View style={[styles.badge, styles.synced]}>
        <Text style={[styles.badgeText, styles.syncedText]}>✓ Synced</Text>
      </View>
    );
  }
  const retry = visit.nextRetryAt
    ? ` · retries ${new Date(visit.nextRetryAt).toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      })}`
    : '';
  const label =
    visit.syncAttempts > 0
      ? `Pending · attempt ${visit.syncAttempts}${retry}`
      : 'Pending sync';
  return (
    <View style={[styles.badge, styles.pending]}>
      <Text style={[styles.badgeText, styles.pendingText]}>● {label}</Text>
    </View>
  );
}

export function VisitCard({ visit }: { visit: Visit }) {
  const accent = OUTCOME_COLORS[visit.outcome];
  return (
    <View style={styles.card} accessibilityLabel={`Visit to ${visit.shopName}`}>
      <View style={[styles.accentBar, { backgroundColor: accent }]} />
      {visit.photoUri ? (
        <Image source={{ uri: visit.photoUri }} style={styles.photo} />
      ) : null}
      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={styles.shopName} numberOfLines={1}>
            {visit.shopName}
          </Text>
          <Text style={styles.time}>{formatTime(visit.createdAt)}</Text>
        </View>
        <View style={[styles.outcomeChip, { backgroundColor: `${accent}26` }]}>
          <View style={[styles.outcomeDot, { backgroundColor: accent }]} />
          <Text style={styles.outcomeText}>{outcomeLabel(visit.outcome)}</Text>
        </View>
        {visit.note ? <Text style={styles.note}>{visit.note}</Text> : null}
        <View style={styles.row}>
          <SyncBadge visit={visit} />
          {visit.status !== 'synced' && visit.lastError ? (
            <Text style={styles.error} numberOfLines={1}>
              {visit.lastError}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.md,
    overflow: 'hidden',
  },
  accentBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, zIndex: 1 },
  photo: { width: '100%', height: 150, resizeMode: 'cover' },
  body: { padding: theme.spacing.md, paddingLeft: theme.spacing.md + 6 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  shopName: {
    flex: 1,
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: 0.2,
    color: theme.colors.text,
  },
  time: { fontSize: 13, fontWeight: '600', color: theme.colors.textMuted },
  outcomeChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    marginTop: theme.spacing.sm,
  },
  outcomeDot: { width: 8, height: 8, borderRadius: 4 },
  outcomeText: { fontSize: 13, fontWeight: '700', color: theme.colors.text },
  note: { fontSize: 14, lineHeight: 20, color: theme.colors.textSoft, marginTop: theme.spacing.sm },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 5,
    marginTop: theme.spacing.sm,
  },
  badgeText: { fontSize: 12, fontWeight: '800', letterSpacing: 0.3 },
  synced: { backgroundColor: theme.colors.syncedBg },
  syncedText: { color: theme.colors.syncedText },
  pending: { backgroundColor: theme.colors.pendingBg },
  pendingText: { color: theme.colors.pendingText },
  error: { flex: 1, fontSize: 12, color: theme.colors.danger, marginTop: theme.spacing.sm },
});
