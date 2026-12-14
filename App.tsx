import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Heart, Sparkles, Trophy } from 'lucide-react-native';
import { BattleScreen } from './src/screens/BattleScreen.tsx';
import { CompatibilityScreen } from './src/screens/CompatibilityScreen.tsx';
import { MyCardScreen } from './src/screens/MyCardScreen.tsx';
import { OnboardingScreen } from './src/screens/OnboardingScreen.tsx';
import { useAppStore } from './src/store/useAppStore.ts';
import { COLORS, SHADOW } from './src/theme/tokens.ts';

type RootTab = 'card' | 'compatibility' | 'battle';

export default function App() {
  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding);
  const [activeTab, setActiveTab] = useState<RootTab>('card');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        {!hasCompletedOnboarding ? (
          <OnboardingScreen />
        ) : (
          <View style={styles.mainShell}>
            <View style={styles.screenArea}>
              {activeTab === 'card' && <MyCardScreen />}
              {activeTab === 'compatibility' && <CompatibilityScreen />}
              {activeTab === 'battle' && <BattleScreen />}
            </View>

            {/* Warm, Big, Easy-to-Tap 3-Tab Bottom Navigation */}
            <View style={styles.tabBar}>
              {[
                { key: 'card' as const, label: '내 사주 카드', Icon: Sparkles },
                { key: 'compatibility' as const, label: '인연·궁합', Icon: Heart },
                { key: 'battle' as const, label: '카드 놀이', Icon: Trophy },
              ].map(({ key, label, Icon }) => {
                const active = activeTab === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setActiveTab(key)}
                    style={[styles.tabItem, active && styles.tabItemActive]}
                  >
                    <Icon size={21} color={active ? COLORS.primary : COLORS.textMuted} />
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
    backgroundColor: COLORS.white,
    borderTopWidth: 1.5,
    borderTopColor: COLORS.goldMuted,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 8,
    ...SHADOW.soft,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tabItemActive: {
    backgroundColor: COLORS.bgTintPink,
  },
  tabLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: '900',
  },
});
