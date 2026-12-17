import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { TodayScreen } from './src/screens/TodayScreen';
import { LogVisitScreen } from './src/screens/LogVisitScreen';
import { DESKTOP_MIN_WIDTH, theme } from './src/theme';
import { useVisits } from './src/useVisits';

type Screen = 'today' | 'log';

export default function App() {
  const [screen, setScreen] = useState<Screen>('today');
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_MIN_WIDTH;
  const {
    visits,
    loading,
    syncing,
    online,
    simulatedOffline,
    setSimulatedOffline,
    addVisit,
    syncNow,
    pending,
  } = useVisits();

  const screenTitle = screen === 'today' ? "Today's visits" : 'Log a visit';
  const pendingLabel =
    pending === 0
      ? 'All visits synced'
      : `${pending} visit${pending === 1 ? '' : 's'} waiting to sync`;

  const onlinePill = (onDark: boolean) => (
    <View
      style={[
        styles.onlinePill,
        online
          ? onDark
            ? styles.onlinePillOnDark
            : styles.onlinePillOn
          : onDark
            ? styles.onlinePillOffDark
            : styles.onlinePillOff,
      ]}
    >
      <View
        style={[
          styles.onlineDot,
          {
            backgroundColor: online
              ? onDark
                ? theme.colors.accent
                : theme.colors.syncedText
              : onDark
                ? '#F87171'
                : theme.colors.danger,
          },
        ]}
      />
      <Text
        style={[
          styles.onlinePillText,
          online
            ? onDark
              ? styles.onlinePillTextOnDark
              : styles.onlinePillTextOn
            : onDark
              ? styles.onlinePillTextOffDark
              : styles.onlinePillTextOff,
        ]}
      >
        {online ? 'Online' : 'Offline'}
        {pending > 0 ? ` · ${pending} to sync` : ''}
      </Text>
    </View>
  );

  const body = (
    <>
      {screen === 'today' ? (
        <TodayScreen
          visits={visits}
          loading={loading}
          syncing={syncing}
          online={online}
          simulatedOffline={simulatedOffline}
          onToggleSimulatedOffline={setSimulatedOffline}
          onSyncNow={syncNow}
          onLogPress={() => setScreen('log')}
        />
      ) : (
        <LogVisitScreen
          onSave={(input) => {
            addVisit(input);
            setScreen('today');
          }}
        />
      )}
    </>
  );

  if (isDesktop) {
    const navItem = (value: Screen, label: string, badge?: number) => {
      const active = screen === value;
      return (
        <Pressable
          onPress={() => setScreen(value)}
          style={[styles.navItem, active && styles.navItemActive]}
          accessibilityRole="tab"
          accessibilityState={{ selected: active }}
          accessibilityLabel={label}
        >
          <Text style={[styles.navText, active && styles.navTextActive]}>{label}</Text>
          {badge != null && badge > 0 ? (
            <View style={styles.navBadge}>
              <Text style={styles.navBadgeText}>{badge}</Text>
            </View>
          ) : null}
        </Pressable>
      );
    };

    return (
      <View style={styles.desktopShell}>
        <StatusBar style="dark" />
        <View style={styles.sidebar}>
          <Text style={styles.brand}>Field Visits</Text>
          <Text style={styles.brandSub}>Field operations</Text>
          <View style={styles.sidebarDivider} />
          <Text style={styles.navLabel}>Menu</Text>
          {navItem('today', "Today's visits", pending)}
          {navItem('log', 'Log a visit')}
          <View style={styles.sidebarSpacer} />
          <View style={styles.statusCard}>
            <View style={styles.statusRow}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: online ? '#4ADE80' : '#F87171' },
                ]}
              />
              <Text style={styles.statusTitle}>{online ? 'Online' : 'Offline'}</Text>
            </View>
            <Text style={styles.statusText}>{pendingLabel}</Text>
          </View>
        </View>
        <View style={styles.mainColumn}>
          <View style={styles.topbar}>
            <Text style={styles.topbarTitle}>{screenTitle}</Text>
            {onlinePill(false)}
          </View>
          <View style={styles.body}>{body}</View>
        </View>
      </View>
    );
  }

  const tab = (value: Screen, label: string, badge?: number) => {
    const active = screen === value;
    return (
      <Pressable
        onPress={() => setScreen(value)}
        style={styles.tab}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        accessibilityLabel={label}
      >
        {active ? <View style={styles.tabIndicator} /> : null}
        <Text style={[styles.tabText, active && styles.tabTextActive]}>
          {label}
          {badge != null && badge > 0 ? ` (${badge})` : ''}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Field Visits</Text>
        {onlinePill(false)}
      </View>
      <View style={styles.body}>{body}</View>
      <View style={styles.tabBar}>
        {tab('today', "Today's visits", pending)}
        {tab('log', 'Log visit')}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  // Mobile header / tabs
  header: {
    paddingTop: 52,
    paddingHorizontal: theme.spacing.md,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.text },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingBottom: 20,
  },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center' },
  tabIndicator: {
    position: 'absolute',
    top: 0,
    left: '30%',
    right: '30%',
    height: 3,
    backgroundColor: theme.colors.primary,
  },
  tabText: { fontSize: 15, fontWeight: '500', color: theme.colors.textMuted },
  tabTextActive: { color: theme.colors.primary, fontWeight: '700' },
  // Desktop shell
  desktopShell: { flex: 1, flexDirection: 'row', backgroundColor: theme.colors.background },
  sidebar: {
    width: 264,
    backgroundColor: theme.colors.sidebar,
    padding: theme.spacing.lg,
    paddingTop: 28,
  },
  brand: { fontSize: 21, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.2 },
  brandSub: { fontSize: 13, color: theme.colors.sidebarMuted, marginTop: 2 },
  sidebarDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.14)',
    marginVertical: theme.spacing.lg,
  },
  navLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: theme.colors.sidebarMuted,
    marginBottom: theme.spacing.sm,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 4,
  },
  navItemActive: { backgroundColor: theme.colors.sidebarActive },
  navText: { fontSize: 15, fontWeight: '500', color: theme.colors.sidebarText },
  navTextActive: { fontWeight: '700', color: '#FFFFFF' },
  navBadge: {
    backgroundColor: '#B45309',
    borderRadius: 999,
    minWidth: 22,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignItems: 'center',
  },
  navBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  sidebarSpacer: { flex: 1 },
  statusCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: theme.radius,
    padding: 14,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusDot: { width: 9, height: 9, borderRadius: 5 },
  statusTitle: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  statusText: { fontSize: 12, color: theme.colors.sidebarMuted, marginTop: 4 },
  mainColumn: { flex: 1, flexDirection: 'column', minWidth: 0 },
  topbar: {
    height: 64,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    paddingHorizontal: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topbarTitle: { fontSize: 16, fontWeight: '600', color: theme.colors.textSoft },
  body: { flex: 1 },
  // Connectivity pill (shared)
  onlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
  },
  onlinePillOn: { backgroundColor: theme.colors.syncedBg, borderColor: '#BBE5C8' },
  onlinePillOff: { backgroundColor: theme.colors.offlineBg, borderColor: '#F3C2C2' },
  onlinePillOnDark: { backgroundColor: 'rgba(74,222,128,0.14)', borderColor: 'rgba(74,222,128,0.35)' },
  onlinePillOffDark: { backgroundColor: 'rgba(248,113,113,0.14)', borderColor: 'rgba(248,113,113,0.35)' },
  onlineDot: { width: 8, height: 8, borderRadius: 4 },
  onlinePillText: { fontSize: 12, fontWeight: '700' },
  onlinePillTextOn: { color: theme.colors.syncedText },
  onlinePillTextOff: { color: theme.colors.offlineText },
  onlinePillTextOnDark: { color: '#4ADE80' },
  onlinePillTextOffDark: { color: '#F87171' },
});
