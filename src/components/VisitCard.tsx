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
        <Text style={[styles.badgeText, styles.syncedText]}>Synced</Text>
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
      <Text style={[styles.badgeText, styles.pendingText]}>{label}</Text>
    </View>
  );
}

export function VisitCard({ visit }: { visit: Visit }) {
  const accent = OUTCOME_COLORS[visit.outcome];
  const initial = visit.shopName.trim().charAt(0).toUpperCase() || '?';
  return (
    <View style={styles.card} accessibilityLabel={`Visit to ${visit.shopName}`}>
      {visit.photoUri ? (
        <Image source={{ uri: visit.photoUri }} style={styles.photo} />
      ) : (
        <View style={styles.thumb}>
          <Text style={styles.thumbText}>{initial}</Text>
        </View>
      )}
      <View style={styles.main}>
        <View style={styles.row}>
          <Text style={styles.shopName} numberOfLines={1}>
            {visit.shopName}
          </Text>
          <Text style={styles.time}>{formatTime(visit.createdAt)}</Text>
        </View>
        <View style={styles.outcomeRow}>
          <View style={[styles.outcomeDot, { backgroundColor: accent }]} />
          <Text style={styles.outcomeText}>{outcomeLabel(visit.outcome)}</Text>
        </View>
        {visit.note ? (
          <Text style={styles.note} numberOfLines={2}>
            {visit.note}
          </Text>
        ) : null}
        {visit.status !== 'synced' && visit.lastError ? (
          <Text style={styles.error} numberOfLines={1}>
            {visit.lastError}
          </Text>
        ) : null}
      </View>
      <View style={styles.side}>
        <SyncBadge visit={visit} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 14,
    marginBottom: 10,
  },
  photo: { width: 72, height: 72, borderRadius: 6, resizeMode: 'cover' },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 6,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbText: { fontSize: 22, fontWeight: '700', color: theme.colors.primary },
  main: { flex: 1, minWidth: 0 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: theme.spacing.sm,
  },
  shopName: { flex: 1, fontSize: 16, fontWeight: '700', color: theme.colors.text },
  time: { fontSize: 13, color: theme.colors.textMuted },
  outcomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  outcomeDot: { width: 8, height: 8, borderRadius: 4 },
  outcomeText: { fontSize: 13, fontWeight: '600', color: theme.colors.textSoft },
  note: { fontSize: 14, lineHeight: 20, color: theme.colors.textSoft, marginTop: 4 },
  error: { fontSize: 12, color: theme.colors.danger, marginTop: 4 },
  side: { alignItems: 'flex-end' },
  badge: {
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.4, textTransform: 'uppercase' },
  synced: { backgroundColor: theme.colors.syncedBg },
  syncedText: { color: theme.colors.syncedText },
  pending: { backgroundColor: theme.colors.pendingBg },
  pendingText: { color: theme.colors.pendingText },
});
