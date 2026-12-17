import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { TodayScreen } from './src/screens/TodayScreen';
import { LogVisitScreen } from './src/screens/LogVisitScreen';
import { HERO_GRADIENT, theme } from './src/theme';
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

  const tab = (value: Screen, label: string, badge?: number) => {
    const active = screen === value;
    const content = (
      <>
        <Text style={styles.tabGlyph}>{value === 'today' ? '◉' : '＋'}</Text>
        <Text style={[styles.tabText, active && styles.tabTextActive]}>
          {label}
          {badge != null && badge > 0 ? ` (${badge})` : ''}
        </Text>
      </>
    );
    return (
      <Pressable
        onPress={() => setScreen(value)}
        style={styles.tab}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        accessibilityLabel={label}
      >
        {active ? (
          <LinearGradient
            colors={HERO_GRADIENT}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.tabActive}
          >
            {content}
          </LinearGradient>
        ) : (
          <View style={styles.tabInactive}>{content}</View>
        )}
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View style={styles.brand}>
          <LinearGradient
            colors={HERO_GRADIENT}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logo}
          >
            <Text style={styles.logoText}>◎</Text>
          </LinearGradient>
          <View>
            <Text style={styles.headerTitle}>Field Visits</Text>
            <Text style={styles.headerSub}>Works without signal</Text>
          </View>
        </View>
        <View
          style={[
            styles.onlinePill,
            online ? styles.onlinePillOn : styles.onlinePillOff,
          ]}
        >
          <View
            style={[
              styles.onlineDot,
              { backgroundColor: online ? theme.colors.accentText : theme.colors.danger },
            ]}
          />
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
    paddingTop: 52,
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { color: '#FFFFFF', fontSize: 24, fontWeight: '900', lineHeight: 28 },
  headerTitle: { fontSize: 19, fontWeight: '900', letterSpacing: 0.2, color: theme.colors.text },
  headerSub: { fontSize: 12, fontWeight: '600', color: theme.colors.textMuted },
  onlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: theme.spacing.sm + 2,
    paddingVertical: 6,
  },
  onlinePillOn: { backgroundColor: theme.colors.accent },
  onlinePillOff: { backgroundColor: theme.colors.offlineBg },
  onlineDot: { width: 8, height: 8, borderRadius: 4 },
  onlinePillText: { fontSize: 12, fontWeight: '800', color: theme.colors.text },
  body: { flex: 1, paddingBottom: 92 },
  tabBar: {
    position: 'absolute',
    left: theme.spacing.md,
    right: theme.spacing.md,
    bottom: 20,
    height: 68,
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 34,
    padding: 6,
    shadowColor: '#000000',
    shadowOpacity: 0.45,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  tab: { flex: 1 },
  tabActive: {
    flex: 1,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tabInactive: {
    flex: 1,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tabGlyph: { fontSize: 17, fontWeight: '900', color: theme.colors.text },
  tabText: { fontSize: 14, fontWeight: '700', color: theme.colors.textMuted },
  tabTextActive: { color: '#FFFFFF', fontWeight: '900' },
});
