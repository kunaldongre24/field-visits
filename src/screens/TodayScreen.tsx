import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { VisitCard } from '../components/VisitCard';
import { theme } from '../theme';
import { todaysVisits, type Visit } from '../types';

interface Props {
  visits: Visit[];
  loading: boolean;
  syncing: boolean;
  online: boolean;
  simulatedOffline: boolean;
  onToggleSimulatedOffline: (offline: boolean) => void;
  onSyncNow: () => void;
  onLogPress: () => void;
}

export function TodayScreen({
  visits,
  loading,
  syncing,
  online,
  simulatedOffline,
  onToggleSimulatedOffline,
  onSyncNow,
  onLogPress,
}: Props) {
  const today = todaysVisits(visits);
  const syncedToday = today.filter((v) => v.status === 'synced').length;
  const earlier = visits.length - today.length;
  const pendingToday = today.length - syncedToday;
  const todayLabel = new Date().toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Today&apos;s visits</Text>
      <Text style={styles.subtitle}>{todayLabel}</Text>

      <View
        style={[styles.banner, online ? styles.bannerOnline : styles.bannerOffline]}
        accessibilityRole="alert"
      >
        <Text style={styles.bannerText}>
          {online
            ? 'Online — visits sync automatically'
            : 'No signal — visits are saved on this phone and will sync later'}
        </Text>
        <View style={styles.simRow}>
          <Text style={styles.simLabel}>Simulate no signal</Text>
          <Switch
            value={simulatedOffline}
            onValueChange={onToggleSimulatedOffline}
            accessibilityLabel="Simulate no signal"
          />
        </View>
      </View>

      <View style={styles.statsRow}>
        <Text style={styles.stats}>
          {today.length} logged · {syncedToday} synced
          {pendingToday > 0 ? ` · ${pendingToday} waiting` : ''}
          {earlier > 0 ? ` · ${earlier} from earlier days` : ''}
        </Text>
        <Pressable
          onPress={onSyncNow}
          disabled={syncing || pendingToday === 0}
          style={[styles.syncButton, (syncing || pendingToday === 0) && styles.disabled]}
          accessibilityLabel="Sync now"
        >
          {syncing ? (
            <ActivityIndicator size="small" color={theme.colors.primary} />
          ) : (
            <Text style={styles.syncButtonText}>Sync now</Text>
          )}
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.empty}>
          <ActivityIndicator />
          <Text style={styles.emptyText}>Loading visits from this phone…</Text>
        </View>
      ) : (
        <FlatList
          data={today}
          keyExtractor={(v) => v.id}
          renderItem={({ item }) => <VisitCard visit={item} />}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={syncing} onRefresh={onSyncNow} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No visits yet today</Text>
              <Text style={styles.emptyText}>
                Log a shop visit and it will be saved on this phone
                immediately — even with no signal.
              </Text>
              <Pressable
                onPress={onLogPress}
                style={styles.primaryButton}
                accessibilityLabel="Log a visit"
              >
                <Text style={styles.primaryButtonText}>Log a visit</Text>
              </Pressable>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, padding: theme.spacing.md },
  title: { fontSize: 26, fontWeight: '800', color: theme.colors.text },
  subtitle: { fontSize: 14, color: theme.colors.textMuted, marginBottom: theme.spacing.md },
  banner: { borderRadius: theme.radius, padding: theme.spacing.md, marginBottom: theme.spacing.md },
  bannerOnline: { backgroundColor: theme.colors.syncedBg },
  bannerOffline: { backgroundColor: theme.colors.offlineBg },
  bannerText: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  simRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
  },
  simLabel: { fontSize: 14, color: theme.colors.text },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  stats: { flex: 1, fontSize: 14, color: theme.colors.textMuted },
  syncButton: {
    minHeight: 44,
    paddingHorizontal: theme.spacing.md,
    justifyContent: 'center',
    borderRadius: theme.radius,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface,
  },
  syncButtonText: { color: theme.colors.primary, fontWeight: '700', fontSize: 14 },
  disabled: { opacity: 0.45 },
  list: { paddingBottom: theme.spacing.lg },
  empty: { alignItems: 'center', paddingTop: theme.spacing.lg, gap: theme.spacing.sm },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.text },
  emptyText: { fontSize: 14, color: theme.colors.textMuted, textAlign: 'center', paddingHorizontal: theme.spacing.md },
  primaryButton: {
    marginTop: theme.spacing.md,
    minHeight: 52,
    paddingHorizontal: theme.spacing.lg,
    justifyContent: 'center',
    borderRadius: theme.radius,
    backgroundColor: theme.colors.primary,
  },
  primaryButtonText: { color: theme.colors.primaryText, fontWeight: '700', fontSize: 16 },
});
