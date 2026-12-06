import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Heart, Sparkles, Swords } from 'lucide-react-native';
import { BattleScreen } from './src/screens/BattleScreen.tsx';
import { CompatibilityScreen } from './src/screens/CompatibilityScreen.tsx';
import { MyCardScreen } from './src/screens/MyCardScreen.tsx';
import { OnboardingScreen } from './src/screens/OnboardingScreen.tsx';
import { useAppStore } from './src/store/useAppStore.ts';
import { COLORS } from './src/theme/tokens.ts';

type RootTab = 'card' | 'compatibility' | 'battle';

export default function App() {
  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding);
  const [activeTab, setActiveTab] = useState<RootTab>('card');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="light" />
        {!hasCompletedOnboarding ? (
          <OnboardingScreen />
        ) : (
          <View style={styles.mainShell}>
            <View style={styles.screenArea}>
              {activeTab === 'card' && <MyCardScreen />}
              {activeTab === 'compatibility' && <CompatibilityScreen />}
              {activeTab === 'battle' && <BattleScreen />}
            </View>

            {/* Ultra-Simple 3-Tab Bottom Navigation */}
            <View style={styles.tabBar}>
              {[
                { key: 'card' as const, label: '내 카드', Icon: Sparkles },
                { key: 'compatibility' as const, label: '궁합·매칭', Icon: Heart },
                { key: 'battle' as const, label: '배틀·랭킹', Icon: Swords },
              ].map(({ key, label, Icon }) => {
                const active = activeTab === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setActiveTab(key)}
                    style={styles.tabItem}
                  >
                    <Icon size={20} color={active ? COLORS.gold : COLORS.textMuted} />
                    <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  mainShell: {
    flex: 1,
  },
  screenArea: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgElevated,
    borderTopWidth: 1,
    borderTopColor: COLORS.goldMuted,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  tabLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  tabLabelActive: {
    color: COLORS.gold,
    fontWeight: '900',
  },
});
