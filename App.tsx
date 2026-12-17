import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { TodayScreen } from './src/screens/TodayScreen';
import { LogVisitScreen } from './src/screens/LogVisitScreen';
import { theme } from './src/theme';
import { useVisits } from './src/useVisits';

type Screen = 'today' | 'log';

export default function App() {
  const [screen, setScreen] = useState<Screen>('today');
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

  const tab = (value: Screen, label: string, badge?: number) => (
    <Pressable
      onPress={() => setScreen(value)}
      style={[styles.tab, screen === value && styles.tabActive]}
      accessibilityRole="tab"
      accessibilityState={{ selected: screen === value }}
      accessibilityLabel={label}
    >
      <Text style={[styles.tabText, screen === value && styles.tabTextActive]}>
        {label}
        {badge != null && badge > 0 ? ` (${badge})` : ''}
      </Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Field Visits</Text>
        <View
          style={[
            styles.onlinePill,
            online ? styles.onlinePillOn : styles.onlinePillOff,
          ]}
        >
          <Text style={styles.onlinePillText}>
            {online ? 'Online' : 'Offline'}
            {pending > 0 ? ` · ${pending} to sync` : ''}
          </Text>
        </View>
      </View>

      <View style={styles.body}>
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
      </View>

      <View style={styles.tabBar}>
        {tab('today', "Today's visits", pending)}
        {tab('log', 'Log visit')}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    paddingTop: 56,
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.text },
  onlinePill: {
    borderRadius: 999,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
  },
  onlinePillOn: { backgroundColor: theme.colors.syncedBg },
  onlinePillOff: { backgroundColor: theme.colors.offlineBg },
  onlinePillText: { fontSize: 12, fontWeight: '700', color: theme.colors.text },
  body: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingBottom: 24,
  },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center' },
  tabActive: { borderTopWidth: 2, borderTopColor: theme.colors.primary },
  tabText: { fontSize: 15, fontWeight: '600', color: theme.colors.textMuted },
  tabTextActive: { color: theme.colors.primary },
});
