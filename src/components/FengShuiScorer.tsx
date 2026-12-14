import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Compass, Sparkles } from 'lucide-react-native';
import { ELEMENT_META, type FiveElement } from '../data/myeongriReference.ts';
import { scoreFengShuiSelection, type FengShuiProfile } from '../engine/sajuAnalyzer.ts';
import { COLORS, FONT, RADIUS } from '../theme/tokens.ts';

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
    label: '👗 오늘 입은 옷 색깔',
    options: [
      { el: 'wood', text: '그린·민트' },
      { el: 'fire', text: '피치·레드' },
      { el: 'earth', text: '베이지·크림' },
      { el: 'metal', text: '화이트·실버' },
      { el: 'water', text: '네이비·블랙' },
    ],
  },
  {
    key: 'directionElement',
    label: '🧭 책상 · 침대 머리 방향',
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
    label: '👜 자주 지니는 행운 소품',
    options: [
      { el: 'wood', text: '화분·우드' },
      { el: 'fire', text: '캔들·가죽지갑' },
      { el: 'earth', text: '도자기·원석' },
      { el: 'metal', text: '은반지·시계' },
      { el: 'water', text: '유리·실크' },
    ],
  },
  {
    key: 'regionElement',
    label: '🏡 살고 있거나 가고 싶은 곳',
    options: [
      { el: 'wood', text: '숲·공원(성수/강원)' },
      { el: 'fire', text: '햇살 도심(강남/부산)' },
      { el: 'earth', text: '산자락·평지(분당)' },
      { el: 'metal', text: '깔끔한 서쪽(여의도/판교)' },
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
            <Compass size={16} color={COLORS.primary} />
            <Text style={styles.scoreLabel}>오늘의 행운 풍수 점수</Text>
          </View>
          <Text style={styles.gradeText}>{result.grade} 🌸</Text>
          <Text style={styles.feedbackText}>{result.feedback}</Text>
        </View>
        <View style={styles.scoreCircle}>
          <Text style={styles.scoreNumber}>{result.score}</Text>
          <Text style={styles.scoreUnit}>점</Text>
        </View>
      </View>

      {/* Recommended / Caution Quick Guide */}
      <View style={styles.guideGrid}>
        <View style={[styles.guideBox, { backgroundColor: COLORS.bgTintMint, borderColor: '#BBE4CF' }]}>
          <Text style={[styles.guideTitle, { color: COLORS.emerald }]}>
            🍀 복을 부르는 {supMeta.ko}({supMeta.hanja})
          </Text>
          <Text style={styles.guideLine}>추천 색: {profile.luckyColors.join(', ')}</Text>
          <Text style={styles.guideLine}>좋은 방향: {profile.luckyDirection}</Text>
          <Text style={styles.guideLine}>행운 물건: {profile.luckyItems[0]}</Text>
        </View>
        <View style={[styles.guideBox, { backgroundColor: COLORS.bgTintPink, borderColor: COLORS.primarySoft }]}>
          <Text style={[styles.guideTitle, { color: COLORS.primary }]}>
            🌷 과하면 줄일 {cauMeta.ko}({cauMeta.hanja})
          </Text>
          <Text style={styles.guideLine}>이미 넉넉한 기운이에요</Text>
          <Text style={styles.guideLine}>과한 {profile.avoidItems[0]} 배치는 쉬어가세요</Text>
        </View>
      </View>

      <View style={styles.pickerHeader}>
        <Sparkles size={15} color={COLORS.primary} />
        <Text style={styles.pickerHeaderText}>버튼을 톡톡 눌러 내 조합 점수를 맞춰보세요</Text>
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
  container: { gap: 14 },
  scoreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.goldBorder,
    padding: 15,
  },
  scoreLeft: { flex: 1, gap: 4 },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  scoreLabel: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  gradeText: { color: COLORS.textPrimary, fontSize: 19, fontWeight: '900' },
  feedbackText: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19 },
  scoreCircle: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 2.5,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNumber: { color: COLORS.primary, fontSize: 25, fontWeight: '900' },
  scoreUnit: { color: COLORS.textMuted, fontSize: 11, fontWeight: '700', marginTop: -2 },
  guideGrid: { flexDirection: 'row', gap: 8 },
  guideBox: {
    flex: 1,
    borderRadius: RADIUS.sm,
    borderWidth: 1.2,
    padding: 11,
    gap: 4,
  },
  guideTitle: { fontSize: 13, fontWeight: '900', marginBottom: 2 },
  guideLine: { color: COLORS.textPrimary, fontSize: 12, lineHeight: 17 },
  pickerHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  pickerHeaderText: { color: COLORS.textPrimary, fontSize: FONT.sm, fontWeight: '800' },
  groupBox: { gap: 7 },
  groupLabel: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bg,
    borderWidth: 1.2,
    borderColor: COLORS.goldMuted,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '700' },
  chipTextActive: { color: COLORS.white, fontWeight: '800' },
});
