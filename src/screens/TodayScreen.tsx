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
import { LinearGradient } from 'expo-linear-gradient';
import { VisitCard } from '../components/VisitCard';
import { HERO_GRADIENT, theme } from '../theme';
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

function StatTile({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.tile}>
      <Text style={styles.tileValue}>{value}</Text>
      <Text style={styles.tileLabel}>{label}</Text>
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
      <LinearGradient
        colors={HERO_GRADIENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <Text style={styles.eyebrow}>FIELD LOG</Text>
        <Text style={styles.heroDate}>{todayLabel}</Text>
        <Text style={styles.heroSub}>
          {earlier > 0
            ? `${earlier} earlier visit${earlier === 1 ? '' : 's'} safe on this phone`
            : 'Every visit saved here first — signal optional'}
        </Text>
        <View style={styles.tiles}>
          <StatTile value={today.length} label="Logged" />
          <StatTile value={syncedToday} label="Synced" />
          <StatTile value={pendingToday} label="Waiting" />
        </View>
      </LinearGradient>

      <View
        style={[styles.banner, online ? styles.bannerOnline : styles.bannerOffline]}
        accessibilityRole="alert"
      >
        <View style={styles.bannerRow}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: online ? theme.colors.accent : theme.colors.danger },
            ]}
          />
          <Text style={styles.bannerText}>
            {online
              ? 'Online — visits sync automatically'
              : 'No signal — still saving on this phone, will sync later'}
          </Text>
        </View>
        <View style={styles.simRow}>
          <Text style={styles.simLabel}>Simulate no signal</Text>
          <Switch
            value={simulatedOffline}
            onValueChange={onToggleSimulatedOffline}
            trackColor={{ false: theme.colors.border, true: theme.colors.danger }}
            thumbColor="#FFFFFF"
            accessibilityLabel="Simulate no signal"
          />
        </View>
      </View>

      <View style={styles.actionRow}>
        <Text style={styles.sectionTitle}>Today&apos;s visits</Text>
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
            <ActivityIndicator size="small" color={theme.colors.accentText} />
          ) : (
            <Text style={styles.syncButtonText}>↻ Sync now</Text>
          )}
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.empty}>
          <ActivityIndicator color={theme.colors.primary} />
          <Text style={styles.emptyText}>Loading visits from this phone…</Text>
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
            <View style={styles.empty}>
              <LinearGradient colors={HERO_GRADIENT} style={styles.emptyBadge}>
                <Text style={styles.emptyBadgeText}>+</Text>
              </LinearGradient>
              <Text style={styles.emptyTitle}>No visits yet today</Text>
              <Text style={styles.emptyText}>
                Log a shop visit and it lands on this phone instantly —
                no signal required.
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
  hero: {
    borderRadius: 28,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  eyebrow: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 3,
  },
  heroDate: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 0.3,
    marginTop: theme.spacing.xs,
  },
  heroSub: { color: 'rgba(255,255,255,0.85)', fontSize: 14, marginTop: theme.spacing.xs },
  tiles: { flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.md },
  tile: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 18,
    paddingVertical: theme.spacing.sm,
    alignItems: 'center',
  },
  tileValue: { color: '#FFFFFF', fontSize: 24, fontWeight: '900' },
  tileLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  banner: {
    borderRadius: theme.radius,
    borderWidth: 1,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  bannerOnline: { backgroundColor: theme.colors.syncedBg, borderColor: `${theme.colors.accent}55` },
  bannerOffline: { backgroundColor: theme.colors.offlineBg, borderColor: `${theme.colors.danger}55` },
  bannerRow: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  statusDot: { width: 12, height: 12, borderRadius: 6 },
  bannerText: { flex: 1, fontSize: 14, fontWeight: '700', color: theme.colors.text },
  simRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  simLabel: { fontSize: 14, fontWeight: '600', color: theme.colors.textSoft },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  sectionTitle: { fontSize: 20, fontWeight: '900', color: theme.colors.text },
  syncButton: {
    minHeight: 44,
    paddingHorizontal: theme.spacing.md,
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: theme.colors.accent,
  },
  syncButtonText: { color: theme.colors.accentText, fontWeight: '800', fontSize: 14 },
  disabled: { opacity: 0.4 },
  list: { paddingBottom: theme.spacing.lg },
  empty: { alignItems: 'center', paddingTop: theme.spacing.lg, gap: theme.spacing.sm },
  emptyBadge: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.sm,
  },
  emptyBadgeText: { color: '#FFFFFF', fontSize: 44, fontWeight: '300', lineHeight: 48 },
  emptyTitle: { fontSize: 20, fontWeight: '900', color: theme.colors.text },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: theme.spacing.md,
  },
  primaryButton: {
    marginTop: theme.spacing.md,
    minHeight: 54,
    paddingHorizontal: theme.spacing.lg,
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: theme.colors.accent,
  },
  primaryButtonText: { color: theme.colors.accentText, fontWeight: '800', fontSize: 16 },
});
