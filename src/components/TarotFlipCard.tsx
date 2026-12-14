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
import { COLORS, FONT, RADIUS, SHADOW } from '../theme/tokens.ts';
import { DynamicTarotArt } from './DynamicTarotArt.tsx';

interface TarotFlipCardProps {
  analysis: SajuAnalysis;
  frontImageUri?: string | null;
  isBackUnlocked: boolean;
  onPressUnlockBack: () => void;
}

const ELEMENT_ORDER: FiveElement[] = ['wood', 'fire', 'earth', 'metal', 'water'];

const PASTEL_BAR_COLORS: Record<FiveElement, string> = {
  wood: '#4CAF7D',
  fire: '#EE6E62',
  earth: '#D99B3E',
  metal: '#8A9BB8',
  water: '#5B9CE6',
};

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
          duration: 3400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.delay(1800),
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
  const shimmerTranslateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-340, 420],
  });

  const { manse, elementsPct, arcanaStats, symbols, deepReading } = analysis;
  const pillars = [
    { label: '태어난 시', hangul: manse.hourPillar?.hangul ?? '모름', hanja: manse.hourPillar?.label ?? '-' },
    { label: '태어난 날', hangul: manse.dayPillar.hangul, hanja: manse.dayPillar.label },
    { label: '태어난 달', hangul: manse.monthPillar.hangul, hanja: manse.monthPillar.label },
    { label: '태어난 해', hangul: manse.yearPillar.hangul, hanja: manse.yearPillar.label },
  ];

  return (
    <View style={styles.wrapper}>
      <View style={styles.cardStage}>
        {/* FRONT FACE — Adorable Pastel Storybook Tarot Card */}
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
            ) : (
              <DynamicTarotArt analysis={analysis} />
            )}

            {/* Soft Pearlescent Sunlight Shimmer */}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.shimmerBeam,
                { transform: [{ translateX: shimmerTranslateX }, { rotate: '20deg' }] },
              ]}
            >
              <LinearGradient
                colors={['transparent', 'rgba(255,255,255,0.34)', 'rgba(255,244,214,0.28)', 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ flex: 1 }}
              />
            </Animated.View>

            <View style={styles.frontOverlay}>
              <View style={styles.topTagRow}>
                <View style={styles.creamPill}>
                  <Text style={styles.creamPillText}>
                    🌸 {manse.seunYear} {manse.seunPillar.hangul}년 · {manse.zodiacAnimalKo}띠
                  </Text>
                </View>
                <View style={styles.rarityPill}>
                  <Sparkles size={12} color={COLORS.primary} />
                  <Text style={styles.rarityText}>희소 {analysis.rarityPct}</Text>
                </View>
              </View>

              <View style={styles.frontFooter}>
                <View style={styles.flipHintBar}>
                  <RotateCw size={15} color={COLORS.white} />
                  <Text style={styles.flipHintText}>카드를 톡 눌러 상세 풀이 보기</Text>
                </View>
              </View>
            </View>
          </Pressable>
        </Animated.View>

        {/* BACK FACE — Cozy Peach-Milktea Diary Deep Reading */}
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
          <View style={styles.backInner}>
            <View style={styles.backHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardCode}>
                  {manse.seunYear}년 내 수호령 도감 · {deepReading.dayUnseong.name}({deepReading.dayUnseong.easyKeyword})
                </Text>
                <Text style={styles.backTitleKo}>{analysis.titleKo}</Text>
              </View>
              <Pressable onPress={toggleFlip} style={styles.flipBackBtn}>
                <RotateCw size={14} color={COLORS.primary} />
                <Text style={styles.flipBackBtnText}>앞면</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.backScroll}>
              {/* 4 Pillars — Big Hangul + Gentle Hanja for Easy Reading */}
              <View style={styles.pillarRow}>
                {pillars.map((p) => (
                  <View key={p.label} style={styles.pillarCell}>
                    <Text style={styles.pillarLabel}>{p.label}</Text>
                    <Text
                      style={[
                        styles.pillarHangul,
                        p.hangul === '모름' && { color: COLORS.textMuted, fontSize: 13 },
                      ]}
                    >
                      {p.hangul}
                    </Text>
                    <Text style={styles.pillarHanja}>{p.hanja}</Text>
                  </View>
                ))}
              </View>

              {manse.isTimeUnknown && (
                <Text style={styles.unknownNote}>
                  ※ 태어난 시각을 비워두셔서, 억지 추정 없이 정확한 6글자(삼주)로 풀이했어요.
                </Text>
              )}
              {manse.boundaryAmbiguous && manse.boundaryNoteKo && (
                <Text style={styles.boundaryWarn}>⚠️ {manse.boundaryNoteKo}</Text>
              )}

              {/* FREE PREVIEW 1: Five Elements */}
              <Text style={styles.sectionHeading}>🌿 내 사주 오행 기운</Text>
              <View style={styles.elementBars}>
                {ELEMENT_ORDER.map((el) => {
                  const meta = ELEMENT_META[el];
                  const pct = elementsPct[el];
                  return (
                    <View key={el} style={styles.elementRow}>
                      <Text style={styles.elLabel}>
                        {meta.ko}({meta.hanja})
                      </Text>
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.barFill,
                            { width: `${Math.max(5, pct)}%`, backgroundColor: PASTEL_BAR_COLORS[el] },
                          ]}
                        />
                      </View>
                      <Text style={styles.elPct}>{pct}%</Text>
                    </View>
                  );
                })}
              </View>

              {/* FREE PREVIEW 2: 4 Friendly Charm Stats */}
              <Text style={styles.sectionHeading}>✨ 타고난 매력 지수</Text>
              <View style={styles.statGrid}>
                {[
                  { label: '추진력', val: arcanaStats.drive },
                  { label: '버팀힘', val: arcanaStats.resilience },
                  { label: '매력·직감', val: arcanaStats.aura },
                  { label: '알뜰·관리', val: arcanaStats.structure },
                ].map((s) => (
                  <View key={s.label} style={styles.statBox}>
                    <Text style={styles.statLabel}>{s.label}</Text>
                    <Text style={styles.statValue}>{s.val}</Text>
                  </View>
                ))}
              </View>

              {/* FREE PREVIEW 3: Jeokcheonsu & Johu Warm Guidance */}
              <Text style={styles.sectionHeading}>📖 고전 한마디 (적천수 · 궁통보감)</Text>
              <View style={styles.warmBox}>
                <Text style={styles.warmTitle}>타고난 본성 · {deepReading.jeokcheonsu.cuteSpiritNameKo}</Text>
                <Text style={styles.warmBody}>{deepReading.jeokcheonsu.warmMeaningKo}</Text>
                <Text style={styles.quoteSub}>원문: {deepReading.jeokcheonsu.classicQuote}</Text>
              </View>

              <View style={styles.warmBox}>
                <Text style={styles.warmTitle}>계절 개운 비결 (궁통보감 조후)</Text>
                <Text style={styles.warmBody}>{deepReading.johuGuidanceKo}</Text>
              </View>

              <View style={styles.warmBox}>
                <Text style={styles.warmTitle}>
                  12운성 기운 · {deepReading.dayUnseong.name} ({deepReading.dayUnseong.easyKeyword})
                </Text>
                <Text style={styles.warmBody}>{deepReading.dayUnseong.warmDescKo}</Text>
              </View>

              {/* 990 KRW LOCKED DEEP READING: 10-Year Daeun, Gongmang, Shadows, MBTI Bridge */}
              <Text style={styles.sectionHeading}>🔒 깊이 보는 인생 흐름 (대운 · 공망 · 올해 운)</Text>

              {/* 10-Year Daeun Timeline */}
              <View style={styles.warmBox}>
                <Text style={styles.warmTitle}>
                  10년 대운 흐름 ({manse.daeunDirection === 'forward' ? '순행' : '역행'} · {manse.daeunStartAge}세 시작)
                </Text>
                {isBackUnlocked ? (
                  <>
                    <Text style={styles.warmBody}>{deepReading.currentDaeunNoteKo}</Text>
                    <View style={styles.daeunRow}>
                      {manse.daeunCycles.slice(0, 6).map((c) => (
                        <View
                          key={c.index}
                          style={[styles.daeunChip, c.isCurrent && styles.daeunChipCurrent]}
                        >
                          <Text style={[styles.daeunAge, c.isCurrent && { color: COLORS.white }]}>
                            {c.startAge}세~
                          </Text>
                          <Text style={[styles.daeunText, c.isCurrent && { color: COLORS.white }]}>
                            {c.pillar.hangul}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </>
                ) : (
                  <View style={styles.lockedBox}>
                    <Lock size={15} color={COLORS.primary} />
                    <Text style={styles.lockedText}>
                      뒷면 해독(990원)을 열면 지금 지나가는 10년 대운과 앞으로의 흐름이 펼쳐져요
                    </Text>
                  </View>
                )}
              </View>

              {/* Gongmang & Symbol Shadows */}
              <View style={styles.warmBox}>
                <Text style={styles.warmTitle}>
                  공망(空亡: {deepReading.gongmangBranches.join('·')}) · 숨은 재능 자리
                </Text>
                {isBackUnlocked ? (
                  <Text style={styles.warmBody}>{deepReading.gongmangNoteKo}</Text>
                ) : (
                  <View style={styles.lockedBox}>
                    <Lock size={15} color={COLORS.primary} />
                    <Text style={styles.lockedText}>
                      내 사주의 비어 있는 자리(공망)와 행운 포인트를 확인할 수 있어요
                    </Text>
                  </View>
                )}
              </View>

              {symbols.slice(2).map((sym) => (
                <View key={sym.part} style={styles.warmBox}>
                  <Text style={styles.warmTitle}>{sym.part}</Text>
                  {isBackUnlocked ? (
                    <Text style={styles.warmBody}>{sym.meaning}</Text>
                  ) : (
                    <View style={styles.lockedBox}>
                      <Lock size={15} color={COLORS.primary} />
                      <Text style={styles.lockedText}>
                        뒷면 해독 시 내 사주의 핵심 무기·주의할 점·올해 돌파 전략이 열려요
                      </Text>
                    </View>
                  )}
                </View>
              ))}

              {analysis.mbtiBridgeKo && (
                <View style={styles.warmBox}>
                  <Text style={styles.warmTitle}>사주 × MBTI 성격 조합 풀이</Text>
                  {isBackUnlocked ? (
                    <Text style={styles.warmBody}>{analysis.mbtiBridgeKo}</Text>
                  ) : (
                    <View style={styles.lockedBox}>
                      <Lock size={15} color={COLORS.primary} />
                      <Text style={styles.lockedText}>
                        뒷면 해독 시 사주 기질과 MBTI의 반전 매력이 공개돼요
                      </Text>
                    </View>
                  )}
                </View>
              )}

              {!isBackUnlocked && (
                <Pressable onPress={onPressUnlockBack} style={styles.unlockCtaBtn}>
                  <Lock size={16} color={COLORS.white} />
                  <Text style={styles.unlockCtaText}>990원으로 뒷면 풀이 전부 열기 ✨</Text>
                </Pressable>
              )}
              <View style={{ height: 18 }} />
            </ScrollView>
          </View>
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
    maxWidth: 360,
    aspectRatio: 2 / 3,
    position: 'relative',
  },
  cardFace: {
    position: 'absolute',
    inset: 0,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: COLORS.goldBorder,
    overflow: 'hidden',
    backfaceVisibility: 'hidden',
    backgroundColor: COLORS.bgElevated,
    ...SHADOW.card,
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
  creamPill: {
    backgroundColor: 'rgba(255, 253, 249, 0.92)',
    borderColor: COLORS.goldBorder,
    borderWidth: 1.2,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  creamPillText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '800',
  },
  rarityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 234, 230, 0.94)',
    borderColor: COLORS.primarySoft,
    borderWidth: 1.2,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  rarityText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  frontFooter: {
    alignItems: 'center',
    paddingBottom: 6,
  },
  flipHintBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: RADIUS.pill,
    ...SHADOW.soft,
  },
  flipHintText: {
    color: COLORS.white,
    fontSize: FONT.sm,
    fontWeight: '800',
  },
  backFace: {
    borderColor: COLORS.primarySoft,
    backgroundColor: COLORS.bgElevated,
  },
  backInner: {
    flex: 1,
    padding: 16,
    backgroundColor: '#FFFDF9',
  },
  backHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 10,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.goldMuted,
  },
  cardCode: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  backTitleKo: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 2,
  },
  flipBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.bgTintPink,
    borderWidth: 1,
    borderColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  flipBackBtnText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  backScroll: {
    flex: 1,
    marginTop: 10,
  },
  pillarRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  pillarCell: {
    flex: 1,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
    paddingVertical: 8,
    alignItems: 'center',
  },
  pillarLabel: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
  pillarHangul: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '900',
    marginTop: 2,
  },
  pillarHanja: {
    color: COLORS.goldSoft,
    fontSize: 11,
    fontWeight: '700',
  },
  unknownNote: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 6,
  },
  boundaryWarn: {
    color: COLORS.goldSoft,
    fontSize: 12,
    lineHeight: 17,
    backgroundColor: COLORS.bgTintButter,
    padding: 9,
    borderRadius: RADIUS.sm,
    marginBottom: 8,
  },
  sectionHeading: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '900',
    marginTop: 12,
    marginBottom: 7,
  },
  elementBars: {
    gap: 7,
    backgroundColor: COLORS.bg,
    padding: 11,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
  },
  elementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  elLabel: {
    width: 48,
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '800',
  },
  barTrack: {
    flex: 1,
    height: 10,
    backgroundColor: '#F3E5D8',
    borderRadius: 99,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 99,
  },
  elPct: {
    width: 36,
    textAlign: 'right',
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '800',
  },
  statGrid: {
    flexDirection: 'row',
    gap: 6,
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.bgTintButter,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
    borderRadius: RADIUS.sm,
    paddingVertical: 9,
    alignItems: 'center',
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  statValue: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '900',
    marginTop: 2,
  },
  warmBox: {
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
    padding: 11,
    marginBottom: 8,
    gap: 4,
  },
  warmTitle: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '800',
  },
  warmBody: {
    color: COLORS.textPrimary,
    fontSize: 13,
    lineHeight: 19,
  },
  quoteSub: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  daeunRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  daeunChip: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 5,
    alignItems: 'center',
  },
  daeunChipCurrent: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  daeunAge: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
  daeunText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  lockedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.bgTintPink,
    borderRadius: 10,
    padding: 10,
    marginTop: 2,
  },
  lockedText: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
  },
  unlockCtaBtn: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    ...SHADOW.soft,
  },
  unlockCtaText: {
    color: COLORS.white,
    fontSize: FONT.md,
    fontWeight: '900',
  },
});
