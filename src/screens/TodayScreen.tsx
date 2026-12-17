import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Switch,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { VisitCard } from '../components/VisitCard';
import { DESKTOP_MIN_WIDTH, theme } from '../theme';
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

function StatCard({
  value,
  label,
  highlight,
}: {
  value: number;
  label: string;
  highlight?: boolean;
}) {
  return (
    <View style={styles.statCard}>
      <Text style={[styles.statValue, highlight && styles.statValueAlert]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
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
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_MIN_WIDTH;
  const today = todaysVisits(visits);
  const syncedToday = today.filter((v) => v.status === 'synced').length;
  const earlier = visits.length - today.length;
  const pendingToday = today.length - syncedToday;
  const todayLabel = new Date().toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <View style={styles.outer}>
      <View style={[styles.container, isDesktop && styles.containerDesktop]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Today&apos;s visits</Text>
            <Text style={styles.subtitle}>
              {todayLabel}
              {earlier > 0
                ? `  ·  ${earlier} earlier visit${earlier === 1 ? '' : 's'} stored on this device`
                : ''}
            </Text>
          </View>
          <Pressable
            onPress={onSyncNow}
            disabled={syncing || pendingToday === 0}
            style={[
              styles.syncButton,
              (syncing || pendingToday === 0) && styles.disabled,
            ]}
            accessibilityLabel="Sync now"
          >
            {syncing ? (
              <ActivityIndicator size="small" color={theme.colors.primaryText} />
            ) : (
              <Text style={styles.syncButtonText}>Sync now</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <StatCard value={today.length} label="Visits logged today" />
          <StatCard value={syncedToday} label="Synced" />
          <StatCard
            value={pendingToday}
            label="Waiting to sync"
            highlight={pendingToday > 0}
          />
        </View>

        <View
          style={[
            styles.banner,
            { borderLeftColor: online ? theme.colors.syncedText : theme.colors.danger },
          ]}
          accessibilityRole="alert"
        >
          <View style={styles.bannerMain}>
            <Text style={styles.bannerTitle}>
              {online ? 'Connected' : 'No connection'}
            </Text>
            <Text style={styles.bannerText}>
              {online
                ? 'Visits sync automatically when a connection is available.'
                : 'Visits are saved on this device and will sync when a connection returns.'}
            </Text>
          </View>
          <View style={styles.simRow}>
            <Text style={styles.simLabel}>Simulate no signal</Text>
            <Switch
              value={simulatedOffline}
              onValueChange={onToggleSimulatedOffline}
              trackColor={{
                false: theme.colors.borderStrong,
                true: theme.colors.danger,
              }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Simulate no signal"
            />
          </View>
        </View>

        {loading ? (
          <View style={styles.empty}>
            <ActivityIndicator color={theme.colors.primary} />
            <Text style={styles.emptyText}>Loading visits from this device…</Text>
          </View>
        ) : (
          <FlatList
            data={today}
            keyExtractor={(v) => v.id}
            renderItem={({ item }) => <VisitCard visit={item} />}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl
                refreshing={syncing}
                onRefresh={onSyncNow}
                tintColor={theme.colors.primary}
                colors={[theme.colors.primary]}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyPanel}>
                <Text style={styles.emptyTitle}>No visits logged today</Text>
                <Text style={styles.emptyText}>
                  Log a shop visit and it will be saved on this device
                  immediately, even without a connection.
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
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, backgroundColor: theme.colors.background },
  container: { flex: 1, padding: theme.spacing.md },
  containerDesktop: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    padding: 28,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  title: { fontSize: 26, fontWeight: '700', color: theme.colors.text },
  subtitle: { fontSize: 14, color: theme.colors.textMuted, marginTop: 4 },
  syncButton: {
    minHeight: 42,
    paddingHorizontal: theme.spacing.md,
    justifyContent: 'center',
    borderRadius: 6,
    backgroundColor: theme.colors.primary,
  },
  syncButtonText: { color: theme.colors.primaryText, fontWeight: '600', fontSize: 14 },
  disabled: { opacity: 0.45 },
  statsRow: { flexDirection: 'row', gap: theme.spacing.md, marginBottom: theme.spacing.md },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 14,
  },
  statValue: { fontSize: 28, fontWeight: '800', color: theme.colors.text },
  statValueAlert: { color: theme.colors.pendingText },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderLeftWidth: 4,
    borderRadius: theme.radius,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  bannerMain: { flex: 1, minWidth: 220 },
  bannerTitle: { fontSize: 14, fontWeight: '700', color: theme.colors.text },
  bannerText: { fontSize: 13, lineHeight: 19, color: theme.colors.textSoft, marginTop: 2 },
  simRow: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  simLabel: { fontSize: 13, fontWeight: '600', color: theme.colors.textSoft },
  list: { paddingBottom: theme.spacing.lg },
  empty: { alignItems: 'center', paddingTop: theme.spacing.lg, gap: theme.spacing.sm },
  emptyPanel: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius,
    padding: 32,
    alignItems: 'center',
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: theme.colors.text },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.textMuted,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
    maxWidth: 420,
  },
  primaryButton: {
    marginTop: theme.spacing.md,
    minHeight: 44,
    paddingHorizontal: theme.spacing.lg,
    justifyContent: 'center',
    borderRadius: 6,
    backgroundColor: theme.colors.primary,
  },
  primaryButtonText: { color: theme.colors.primaryText, fontWeight: '600', fontSize: 15 },
});
