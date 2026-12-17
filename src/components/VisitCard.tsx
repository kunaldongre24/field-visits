import { Image, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme';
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
  return (
    <View style={styles.card} accessibilityLabel={`Visit to ${visit.shopName}`}>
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
        <Text style={styles.outcome}>{outcomeLabel(visit.outcome)}</Text>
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
    marginBottom: theme.spacing.sm,
    overflow: 'hidden',
  },
  photo: { width: '100%', height: 120, resizeMode: 'cover' },
  body: { padding: theme.spacing.md },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  shopName: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text,
  },
  time: { fontSize: 13, color: theme.colors.textMuted },
  outcome: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  note: { fontSize: 14, color: theme.colors.text, marginTop: theme.spacing.sm },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 3,
    marginTop: theme.spacing.sm,
  },
  badgeText: { fontSize: 12, fontWeight: '700' },
  synced: { backgroundColor: theme.colors.syncedBg },
  syncedText: { color: theme.colors.syncedText },
  pending: { backgroundColor: theme.colors.pendingBg },
  pendingText: { color: theme.colors.pendingText },
  error: { flex: 1, fontSize: 12, color: theme.colors.danger, marginTop: theme.spacing.sm },
});
