import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Compass, Sparkles } from 'lucide-react-native';
import { ELEMENT_META, type FiveElement } from '../data/myeongriReference.ts';
import { scoreFengShuiSelection, type FengShuiProfile } from '../engine/sajuAnalyzer.ts';
import { COLORS, RADIUS } from '../theme/tokens.ts';

interface FengShuiScorerProps {
  profile: FengShuiProfile;
}

const CHOICE_GROUPS: Array<{
  key: 'outfitColorElement' | 'directionElement' | 'itemElement' | 'regionElement';
  label: string;
  options: Array<{ el: FiveElement; text: string }>;
}> = [
  {
    key: 'outfitColorElement',
    label: '오늘의 스타일 / 옷 색깔',
    options: [
      { el: 'wood', text: '그린·올리브' },
      { el: 'fire', text: '레드·오렌지' },
      { el: 'earth', text: '베이지·브라운' },
      { el: 'metal', text: '화이트·실버' },
      { el: 'water', text: '블랙·네이비' },
    ],
  },
  {
    key: 'directionElement',
    label: '책상 / 침대 머리 방향',
    options: [
      { el: 'wood', text: '동쪽' },
      { el: 'fire', text: '남쪽' },
      { el: 'earth', text: '중앙·남서' },
      { el: 'metal', text: '서쪽' },
      { el: 'water', text: '북쪽' },
    ],
  },
  {
    key: 'itemElement',
    label: '자주 지니는 소품',
    options: [
      { el: 'wood', text: '화분·우드' },
      { el: 'fire', text: '무드등·가죽' },
      { el: 'earth', text: '도자기·원석' },
      { el: 'metal', text: '메탈시계·은반지' },
      { el: 'water', text: '크리스탈·유리' },
    ],
  },
  {
    key: 'regionElement',
    label: '선호 지역 / 생활 환경',
    options: [
      { el: 'wood', text: '숲·공원(성수/강원)' },
      { el: 'fire', text: '남향 도심(강남/부산)' },
      { el: 'earth', text: '산자락·평지(분당)' },
      { el: 'metal', text: '금융·오피스(여의도/판교)' },
      { el: 'water', text: '강변·바다(한강/제주)' },
    ],
  },
];

export function FengShuiScorer({ profile }: FengShuiScorerProps) {
  const [selection, setSelection] = useState({
    outfitColorElement: profile.supportElement,
    directionElement: profile.supportElement,
    itemElement: 'metal' as FiveElement,
    regionElement: 'water' as FiveElement,
  });

  const result = scoreFengShuiSelection(profile, selection);
  const supMeta = ELEMENT_META[profile.supportElement];
  const cauMeta = ELEMENT_META[profile.cautionElement];

  return (
    <View style={styles.container}>
      {/* Live Score Banner */}
      <View style={styles.scoreCard}>
        <View style={styles.scoreLeft}>
          <View style={styles.rowGap}>
            <Compass size={16} color={COLORS.gold} />
            <Text style={styles.scoreLabel}>실시간 사주 풍수 싱크로율</Text>
          </View>
          <Text style={styles.gradeText}>{result.grade}</Text>
          <Text style={styles.feedbackText}>{result.feedback}</Text>
        </View>
        <View style={styles.scoreCircle}>
          <Text style={styles.scoreNumber}>{result.score}</Text>
          <Text style={styles.scoreUnit}>점</Text>
        </View>
      </View>

      {/* Recommended / Caution Quick Guide */}
      <View style={styles.guideGrid}>
        <View style={[styles.guideBox, { borderColor: supMeta.color }]}>
          <Text style={[styles.guideTitle, { color: supMeta.color }]}>
            개운 추천 · {supMeta.ko}({supMeta.hanja})
          </Text>
          <Text style={styles.guideLine}>색상: {profile.luckyColors.join(', ')}</Text>
          <Text style={styles.guideLine}>방위: {profile.luckyDirection}</Text>
          <Text style={styles.guideLine}>소품: {profile.luckyItems[0]}</Text>
        </View>
        <View style={[styles.guideBox, { borderColor: COLORS.crimson }]}>
          <Text style={[styles.guideTitle, { color: COLORS.crimson }]}>
            과다 주의 · {cauMeta.ko}({cauMeta.hanja})
          </Text>
          <Text style={styles.guideLine}>이미 강한 기운이므로</Text>
          <Text style={styles.guideLine}>과한 {profile.avoidItems[0]} 배치는 피하세요</Text>
        </View>
      </View>

      {/* Interactive Pickers */}
      <View style={styles.pickerHeader}>
        <Sparkles size={14} color={COLORS.gold} />
        <Text style={styles.pickerHeaderText}>내 생활 조합을 눌러 점수를 테스트해 보세요</Text>
      </View>

      {CHOICE_GROUPS.map((group) => (
        <View key={group.key} style={styles.groupBox}>
          <Text style={styles.groupLabel}>{group.label}</Text>
          <View style={styles.chipWrap}>
            {group.options.map((opt) => {
              const active = selection[group.key] === opt.el;
              return (
                <Pressable
                  key={opt.text}
                  onPress={() => setSelection((prev) => ({ ...prev, [group.key]: opt.el }))}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {opt.text}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  scoreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    padding: 14,
  },
  scoreLeft: {
    flex: 1,
    gap: 4,
  },
  rowGap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scoreLabel: {
    color: COLORS.goldSoft,
    fontSize: 11,
    fontWeight: '700',
  },
  gradeText: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '800',
  },
  feedbackText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  scoreCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(226,184,87,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNumber: {
    color: COLORS.goldSoft,
    fontSize: 22,
    fontWeight: '900',
  },
  scoreUnit: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: -2,
  },
  guideGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  guideBox: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    padding: 10,
    gap: 3,
  },
  guideTitle: {
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 2,
  },
  guideLine: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 15,
  },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  pickerHeaderText: {
    color: COLORS.goldSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  groupBox: {
    gap: 6,
  },
  groupLabel: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  chipActive: {
    backgroundColor: 'rgba(226,184,87,0.2)',
    borderColor: COLORS.gold,
  },
  chipText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  chipTextActive: {
    color: COLORS.goldSoft,
    fontWeight: '800',
  },
});
