import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Lock, RotateCw, Sparkles } from 'lucide-react-native';
import { ELEMENT_META, type FiveElement } from '../data/myeongriReference.ts';
import type { SajuAnalysis } from '../engine/sajuAnalyzer.ts';
import { COLORS, RADIUS } from '../theme/tokens.ts';
import { DynamicTarotArt } from './DynamicTarotArt.tsx';

// Verified Sample Artwork is shown ONLY when the user's chart matches its archetype (Winter Gui Water + Seven Killings)
const SAMPLE_TAROT_ART = require('../../assets/sample-cards/thorns-of-mist.png');

interface TarotFlipCardProps {
  analysis: SajuAnalysis;
  frontImageUri?: string | null;
  isBackUnlocked: boolean;
  onPressUnlockBack: () => void;
}

const ELEMENT_ORDER: FiveElement[] = ['wood', 'fire', 'earth', 'metal', 'water'];

export function TarotFlipCard({
  analysis,
  frontImageUri,
  isBackUnlocked,
  onPressUnlockBack,
}: TarotFlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const flipAnim = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.delay(1400),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [shimmerAnim]);

  const shimmerTranslateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-340, 420],
  });

  const toggleFlip = () => {
    const toValue = isFlipped ? 0 : 180;
    Animated.spring(flipAnim, {
      toValue,
      friction: 8,
      tension: 12,
      useNativeDriver: true,
    }).start();
    setIsFlipped(!isFlipped);
  };

  const frontRotate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });

  const backRotate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  const frontOpacity = flipAnim.interpolate({
    inputRange: [89, 90],
    outputRange: [1, 0],
  });

  const backOpacity = flipAnim.interpolate({
    inputRange: [89, 90],
    outputRange: [0, 1],
  });

  const { manse, elementsPct, arcanaStats, symbols } = analysis;
  const pillars = [
    { label: '시주', val: manse.hourPillar?.label ?? '미상' },
    { label: '일주', val: manse.dayPillar.label },
    { label: '월주', val: manse.monthPillar.label },
    { label: '연주', val: manse.yearPillar.label },
  ];

  return (
    <View style={styles.wrapper}>
      <View style={styles.cardStage}>
        {/* FRONT FACE */}
        <Animated.View
          pointerEvents={isFlipped ? 'none' : 'auto'}
          style={[
            styles.cardFace,
            {
              opacity: frontOpacity,
              transform: [{ perspective: 1200 }, { rotateY: frontRotate }],
            },
          ]}
        >
          <Pressable onPress={toggleFlip} style={styles.frontPressable}>
            {frontImageUri ? (
              <Image
                source={{ uri: frontImageUri }}
                style={styles.frontImage}
                resizeMode="cover"
              />
            ) : manse.dayMaster.hanja === '癸' &&
              manse.monthPillar.branchMeta.season === 'winter' &&
              analysis.dominantTenGod === '편관' ? (
              <Image
                source={SAMPLE_TAROT_ART}
                style={styles.frontImage}
                resizeMode="cover"
              />
            ) : (
              <DynamicTarotArt analysis={analysis} />
            )}
            {/* Subtle Gold-Leaf Holographic Shimmer Sweep */}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.shimmerBeam,
                { transform: [{ translateX: shimmerTranslateX }, { rotate: '22deg' }] },
              ]}
            >
              <LinearGradient
                colors={['transparent', 'rgba(243,215,139,0.22)', 'rgba(255,255,255,0.18)', 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ flex: 1 }}
              />
            </Animated.View>
            <LinearGradient
              colors={['rgba(8,12,23,0.72)', 'transparent', 'rgba(8,12,23,0.88)']}
              locations={[0, 0.4, 1]}
              style={styles.frontOverlay}
            >
              <View style={styles.topTagRow}>
                <View style={styles.goldPill}>
                  <Text style={styles.goldPillText}>
                    {manse.seunYear} {manse.seunPillar.label} · {manse.zodiacAnimalKo}띠
                  </Text>
                </View>
                <View style={styles.rarityPill}>
                  <Sparkles size={12} color={COLORS.goldSoft} />
                  <Text style={styles.rarityText}>희소 지수 {analysis.rarityPct}</Text>
                </View>
              </View>

              <View style={styles.frontFooter}>
                <Text style={styles.frontTitleKo}>{analysis.titleKo}</Text>
                <Text style={styles.frontSubtitle} numberOfLines={2}>
                  {analysis.oneLiner}
                </Text>
                <View style={styles.flipHintBar}>
                  <RotateCw size={13} color={COLORS.goldSoft} />
                  <Text style={styles.flipHintText}>
                    카드를 터치해 뒷면 해독 · 수치 보기
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        {/* BACK FACE (Art Nouveau Gold Back with 30% Free Preview + 990 KRW Unlock) */}
        <Animated.View
          pointerEvents={isFlipped ? 'auto' : 'none'}
          style={[
            styles.cardFace,
            styles.backFace,
            {
              opacity: backOpacity,
              transform: [{ perspective: 1200 }, { rotateY: backRotate }],
            },
          ]}
        >
          <LinearGradient colors={['#10172C', '#0A0F1F']} style={styles.backInner}>
            {/* Top Bar */}
            <View style={styles.backHeader}>
              <View>
                <Text style={styles.cardCode}>{analysis.cardCode}</Text>
                <Text style={styles.backTitleKo}>{analysis.titleKo}</Text>
              </View>
              <Pressable onPress={toggleFlip} style={styles.flipBackBtn}>
                <RotateCw size={14} color={COLORS.gold} />
                <Text style={styles.flipBackBtnText}>앞면</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.backScroll}>
              {/* 4 Pillars Mini Bar */}
              <View style={styles.pillarRow}>
                {pillars.map((p) => (
                  <View key={p.label} style={styles.pillarCell}>
                    <Text style={styles.pillarLabel}>{p.label}</Text>
                    <Text
                      style={[
                        styles.pillarValue,
                        p.val === '미상' && { color: COLORS.textMuted, fontSize: 13 },
                      ]}
                    >
                      {p.val}
                    </Text>
                  </View>
                ))}
              </View>
              {manse.isTimeUnknown && (
                <Text style={styles.unknownNote}>
                  ※ 출생 시각 미상 — 임의 추정 없이 정확한 삼주(6글자) 기준으로 분석했습니다.
                </Text>
              )}
              {manse.boundaryAmbiguous && manse.boundaryNoteKo && (
                <Text style={styles.boundaryWarn}>⚠️ {manse.boundaryNoteKo}</Text>
              )}

              {/* Five Elements Distribution (FREE 30% PREVIEW) */}
              <Text style={styles.sectionHeading}>오행 에너지 비율</Text>
              <View style={styles.elementBars}>
                {ELEMENT_ORDER.map((el) => {
                  const meta = ELEMENT_META[el];
                  const pct = elementsPct[el];
                  return (
                    <View key={el} style={styles.elementRow}>
                      <Text style={[styles.elLabel, { color: meta.color }]}>
                        {meta.ko}({meta.hanja})
                      </Text>
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.barFill,
                            { width: `${Math.max(4, pct)}%`, backgroundColor: meta.color },
                          ]}
                        />
                      </View>
                      <Text style={styles.elPct}>{pct}%</Text>
                    </View>
                  );
                })}
              </View>

              {/* 4 Arcana Stats */}
              <Text style={styles.sectionHeading}>아르카나 4대 스탯</Text>
              <View style={styles.statGrid}>
                {[
                  { label: '추진력', val: arcanaStats.drive },
                  { label: '방어·회복', val: arcanaStats.resilience },
                  { label: '직관·오라', val: arcanaStats.aura },
                  { label: '현실·구조', val: arcanaStats.structure },
                ].map((s) => (
                  <View key={s.label} style={styles.statBox}>
                    <Text style={styles.statLabel}>{s.label}</Text>
                    <Text style={styles.statValue}>{s.val}</Text>
                  </View>
                ))}
              </View>

              {/* Symbol Explanations — First 2 free, Remaining Locked behind 990 KRW */}
              <Text style={styles.sectionHeading}>그림 속 상징 해독</Text>
              {symbols.map((sym) => {
                const locked = !isBackUnlocked && sym.isLockedPreview;
                return (
                  <View key={sym.part} style={styles.symbolBox}>
                    <Text style={styles.symbolPart}>{sym.part}</Text>
                    {locked ? (
                      <View style={styles.lockedBlurBox}>
                        <Lock size={14} color={COLORS.gold} />
                        <Text style={styles.lockedText}>
                          뒷면 해독(990원) 시 핵심 무기·올해 돌파 전략이 공개됩니다
                        </Text>
                      </View>
                    ) : (
                      <Text style={styles.symbolMeaning}>{sym.meaning}</Text>
                    )}
                  </View>
                );
              })}

              {/* MBTI × Saju Cross Insight */}
              {analysis.mbtiBridgeKo && (
                <View style={styles.symbolBox}>
                  <Text style={styles.symbolPart}>사주 × MBTI 교차 인사이트</Text>
                  {isBackUnlocked ? (
                    <Text style={styles.symbolMeaning}>{analysis.mbtiBridgeKo}</Text>
                  ) : (
                    <View style={styles.lockedBlurBox}>
                      <Lock size={14} color={COLORS.gold} />
                      <Text style={styles.lockedText}>
                        뒷면 해독 시 내 사주와 MBTI의 반전 시너지가 열립니다
                      </Text>
                    </View>
                  )}
                </View>
              )}

              {!isBackUnlocked && (
                <Pressable onPress={onPressUnlockBack} style={styles.unlockCtaBtn}>
                  <Lock size={15} color={COLORS.bg} />
                  <Text style={styles.unlockCtaText}>990원으로 뒷면 완전 해독하기</Text>
                </Pressable>
              )}
              <View style={{ height: 14 }} />
            </ScrollView>
          </LinearGradient>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    width: '100%',
  },
  cardStage: {
    width: '100%',
    maxWidth: 340,
    aspectRatio: 2 / 3,
    position: 'relative',
  },
  cardFace: {
    position: 'absolute',
    inset: 0,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.goldBorder,
    overflow: 'hidden',
    backfaceVisibility: 'hidden',
    backgroundColor: COLORS.bgCard,
  },
  frontPressable: {
    flex: 1,
  },
  frontImage: {
    width: '100%',
    height: '100%',
  },
  shimmerBeam: {
    position: 'absolute',
    top: -120,
    bottom: -120,
    width: 110,
  },
  frontOverlay: {
    position: 'absolute',
    inset: 0,
    padding: 14,
    justifyContent: 'space-between',
  },
  topTagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goldPill: {
    backgroundColor: 'rgba(8,12,23,0.78)',
    borderColor: COLORS.goldBorder,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  goldPillText: {
    color: COLORS.goldSoft,
    fontSize: 11,
    fontWeight: '700',
  },
  rarityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(226,184,87,0.2)',
    borderColor: COLORS.goldBorder,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  rarityText: {
    color: COLORS.goldSoft,
    fontSize: 11,
    fontWeight: '700',
  },
  frontFooter: {
    gap: 6,
  },
  frontTitleKo: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  frontSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  flipHintBar: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(226,184,87,0.18)',
    borderColor: COLORS.goldBorder,
    borderWidth: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  flipHintText: {
    color: COLORS.goldSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  backFace: {
    borderColor: COLORS.gold,
  },
  backInner: {
    flex: 1,
    padding: 16,
  },
  backHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.goldMuted,
  },
  cardCode: {
    color: COLORS.gold,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  backTitleKo: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 2,
  },
  flipBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  flipBackBtnText: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: '700',
  },
  backScroll: {
    flex: 1,
    marginTop: 10,
  },
  pillarRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  pillarCell: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
    paddingVertical: 7,
    alignItems: 'center',
  },
  pillarLabel: {
    color: COLORS.textMuted,
    fontSize: 10,
  },
  pillarValue: {
    color: COLORS.goldSoft,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
  },
  unknownNote: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginBottom: 4,
  },
  boundaryWarn: {
    color: COLORS.goldSoft,
    fontSize: 10,
    lineHeight: 14,
    backgroundColor: 'rgba(226,184,87,0.12)',
    padding: 7,
    borderRadius: 8,
    marginBottom: 8,
  },
  sectionHeading: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginTop: 10,
    marginBottom: 6,
  },
  elementBars: {
    gap: 5,
  },
  elementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  elLabel: {
    width: 44,
    fontSize: 11,
    fontWeight: '700',
  },
  barTrack: {
    flex: 1,
    height: 7,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 99,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 99,
  },
  elPct: {
    width: 34,
    textAlign: 'right',
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  statGrid: {
    flexDirection: 'row',
    gap: 6,
  },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(226,184,87,0.07)',
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
    borderRadius: RADIUS.sm,
    paddingVertical: 8,
    alignItems: 'center',
  },
  statLabel: {
    color: COLORS.textMuted,
    fontSize: 10,
  },
  statValue: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
  },
  symbolBox: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: RADIUS.sm,
    padding: 10,
    marginBottom: 7,
    borderLeftWidth: 2,
    borderLeftColor: COLORS.gold,
  },
  symbolPart: {
    color: COLORS.goldSoft,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  symbolMeaning: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  lockedBlurBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(226,184,87,0.1)',
    borderRadius: 8,
    padding: 8,
  },
  lockedText: {
    flex: 1,
    color: COLORS.goldSoft,
    fontSize: 11,
    lineHeight: 15,
  },
  unlockCtaBtn: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.gold,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
  },
  unlockCtaText: {
    color: COLORS.bg,
    fontSize: 13,
    fontWeight: '800',
  },
});
