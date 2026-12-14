import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react-native';
import { ManseValidationError, validateBirthInput } from '../engine/manseEngine.ts';
import type { BloodType } from '../engine/sajuAnalyzer.ts';
import { useAppStore } from '../store/useAppStore.ts';
import { COLORS, FONT, RADIUS, SHADOW } from '../theme/tokens.ts';

const MBTI_LIST = [
  'INTJ', 'INTP', 'ENTJ', 'ENTP',
  'INFJ', 'INFP', 'ENFJ', 'ENFP',
  'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
  'ISTP', 'ISFP', 'ESTP', 'ESFP',
] as const;

const BLOOD_TYPES: BloodType[] = ['A', 'B', 'O', 'AB'];

export function OnboardingScreen() {
  const { profile, completeOnboarding } = useAppStore();

  const [nickname, setNickname] = useState(profile.nickname);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>(profile.birth.gender);
  const [year, setYear] = useState(String(profile.birth.year));
  const [month, setMonth] = useState(String(profile.birth.month));
  const [day, setDay] = useState(String(profile.birth.day));
  const [hour, setHour] = useState(String(profile.birth.hour ?? 7));
  const [minute, setMinute] = useState(String(profile.birth.minute ?? 30));
  const [isTimeUnknown, setIsTimeUnknown] = useState(Boolean(profile.birth.isTimeUnknown));
  const [showOptional, setShowOptional] = useState(false);
  const [mbti, setMbti] = useState<string | null>(profile.mbti);
  const [bloodType, setBloodType] = useState<BloodType | null>(profile.bloodType);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = () => {
    const y = Number(year);
    const m = Number(month);
    const d = Number(day);
    const h = Number(hour);
    const min = Number(minute);

    if (!nickname.trim()) {
      setErrorMsg('불리고 싶은 이름이나 별명을 적어 주세요 🌸');
      return;
    }

    const candidateBirth = {
      year: y,
      month: m,
      day: d,
      hour: isTimeUnknown ? null : h,
      minute: isTimeUnknown ? null : min,
      isTimeUnknown,
      gender,
    };

    try {
      validateBirthInput(candidateBirth);
    } catch (err) {
      setErrorMsg(
        err instanceof ManseValidationError
          ? err.message
          : '올바른 양력 생년월일과 시각을 입력해 주세요.'
      );
      return;
    }

    setErrorMsg(null);
    completeOnboarding({
      nickname: nickname.trim(),
      birth: candidateBirth,
      mbti,
      bloodType,
      nationality: 'KR',
    });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Warm Cozy Storybook Header */}
      <View style={styles.hero}>
        <View style={styles.logoBadge}>
          <Sparkles size={15} color={COLORS.primary} />
          <Text style={styles.logoText}>복을 부르는 내 사주 꼬마 수호령</Text>
        </View>
        <Text style={styles.title}>생일만 적으면{'\n'}내 사주 카드가 짠! 🍑</Text>
        <Text style={styles.subtitle}>
          어려운 한자는 쉽게 풀어드리고, 태어난 시간이나 MBTI를 몰라도{'\n'}
          10초 만에 나만의 귀여운 수호령 카드를 받아볼 수 있어요.
        </Text>
      </View>

      {/* Main Cozy Diary Card */}
      <View style={styles.card}>
        <Text style={styles.label}>1. 어떻게 불러드릴까요?</Text>
        <TextInput
          value={nickname}
          onChangeText={setNickname}
          placeholder="예: 수진, 복숭아, 안개요정"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <Text style={styles.label}>2. 성별을 골라주세요</Text>
        <View style={styles.row}>
          {[
            { key: 'female' as const, label: '여성 🌷' },
            { key: 'male' as const, label: '남성 🌿' },
            { key: 'other' as const, label: '비공개' },
          ].map((g) => (
            <Pressable
              key={g.key}
              onPress={() => setGender(g.key)}
              style={[styles.segBtn, gender === g.key && styles.segBtnActive]}
            >
              <Text style={[styles.segText, gender === g.key && styles.segTextActive]}>
                {g.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>3. 양력 생년월일을 적어주세요</Text>
        <View style={styles.row}>
          <View style={{ flex: 1.4 }}>
            <Text style={styles.subFieldLabel}>태어난 해</Text>
            <TextInput
              value={year}
              onChangeText={setYear}
              keyboardType="number-pad"
              maxLength={4}
              placeholder="1985"
              placeholderTextColor={COLORS.textMuted}
              style={[styles.input, { textAlign: 'center' }]}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.subFieldLabel}>월</Text>
            <TextInput
              value={month}
              onChangeText={setMonth}
              keyboardType="number-pad"
              maxLength={2}
              placeholder="05"
              placeholderTextColor={COLORS.textMuted}
              style={[styles.input, { textAlign: 'center' }]}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.subFieldLabel}>일</Text>
            <TextInput
              value={day}
              onChangeText={setDay}
              keyboardType="number-pad"
              maxLength={2}
              placeholder="14"
              placeholderTextColor={COLORS.textMuted}
              style={[styles.input, { textAlign: 'center' }]}
            />
          </View>
        </View>

        {/* Super Clear Birth Time Unknown Toggle */}
        <View style={styles.switchBox}>
          <View style={{ flex: 1 }}>
            <Text style={styles.labelNoMargin}>4. 태어난 시각 (몰라도 괜찮아요!)</Text>
            <Text style={styles.helperText}>
              모름을 켜두면 억지 추정 없이 6글자(삼주)로 정확히 봐드려요
            </Text>
          </View>
          <View style={styles.switchRight}>
            <Text style={styles.switchLabel}>모름</Text>
            <Switch
              value={isTimeUnknown}
              onValueChange={setIsTimeUnknown}
              trackColor={{ false: '#E7D5C5', true: COLORS.primary }}
              thumbColor={COLORS.white}
            />
          </View>
        </View>

        {!isTimeUnknown && (
          <View style={styles.row}>
            <TextInput
              value={hour}
              onChangeText={setHour}
              keyboardType="number-pad"
              maxLength={2}
              placeholder="시 (0~23)"
              placeholderTextColor={COLORS.textMuted}
              style={[styles.input, { flex: 1, textAlign: 'center' }]}
            />
            <Text style={styles.colon}>시</Text>
            <TextInput
              value={minute}
              onChangeText={setMinute}
              keyboardType="number-pad"
              maxLength={2}
              placeholder="분 (0~59)"
              placeholderTextColor={COLORS.textMuted}
              style={[styles.input, { flex: 1, textAlign: 'center' }]}
            />
            <Text style={styles.colon}>분</Text>
          </View>
        )}

        {/* Collapsible Optional Section (MBTI & Blood Type) so seniors aren't overwhelmed! */}
        <Pressable
          onPress={() => setShowOptional(!showOptional)}
          style={styles.optionalToggle}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.optionalTitle}>
              ✨ MBTI · 혈액형 추가하기 (선택 사항)
            </Text>
            <Text style={styles.helperText}>
              {mbti || bloodType
                ? `선택됨: ${mbti ?? 'MBTI 미입력'} · ${bloodType ? `${bloodType}형` : '혈액형 미입력'}`
                : '모르시면 그대로 건너뛰셔도 좋아요!'}
            </Text>
          </View>
          {showOptional ? (
            <ChevronUp size={20} color={COLORS.primary} />
          ) : (
            <ChevronDown size={20} color={COLORS.textMuted} />
          )}
        </Pressable>

        {showOptional && (
          <View style={styles.optionalBody}>
            <Text style={styles.subSectionLabel}>MBTI (알고 계시면 눌러주세요)</Text>
            <View style={styles.chipGrid}>
              <Pressable
                onPress={() => setMbti(null)}
                style={[styles.chip, mbti === null && styles.chipActive]}
              >
                <Text style={[styles.chipText, mbti === null && styles.chipTextActive]}>
                  잘 몰라요
                </Text>
              </Pressable>
              {MBTI_LIST.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setMbti(item)}
                  style={[styles.chip, mbti === item && styles.chipActive]}
                >
                  <Text style={[styles.chipText, mbti === item && styles.chipTextActive]}>
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.subSectionLabel}>혈액형 (카드 놀이에 활용돼요)</Text>
            <View style={styles.row}>
              {BLOOD_TYPES.map((b) => (
                <Pressable
                  key={b}
                  onPress={() => setBloodType(bloodType === b ? null : b)}
                  style={[styles.segBtn, bloodType === b && styles.segBtnActive]}
                >
                  <Text style={[styles.segText, bloodType === b && styles.segTextActive]}>
                    {b}형
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

        <Pressable onPress={handleSubmit} style={styles.ctaBtn}>
          <Sparkles size={18} color={COLORS.white} />
          <Text style={styles.ctaText}>내 귀여운 사주 카드 뽑기</Text>
        </Pressable>
      </View>

      <Text style={styles.disclaimer}>
        ※ 사주 아르카나는 전통 명리학(24절기·적천수·궁통보감)을 쉽고 포근하게 풀어낸 힐링 엔터테인먼트 앱입니다. 재미로 참고해 주세요.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 20, paddingTop: 26, paddingBottom: 44, gap: 18 },
  hero: { gap: 10 },
  logoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: COLORS.bgTintPink,
    borderWidth: 1,
    borderColor: COLORS.primarySoft,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  logoText: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  title: { color: COLORS.textPrimary, fontSize: FONT.hero, fontWeight: '900', lineHeight: 36 },
  subtitle: { color: COLORS.textSecondary, fontSize: FONT.sm, lineHeight: 21 },
  card: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.goldBorder,
    padding: 20,
    gap: 12,
    ...SHADOW.soft,
  },
  label: { color: COLORS.textPrimary, fontSize: FONT.md, fontWeight: '900', marginTop: 4 },
  labelNoMargin: { color: COLORS.textPrimary, fontSize: FONT.md, fontWeight: '900' },
  subFieldLabel: { color: COLORS.textMuted, fontSize: 12, fontWeight: '700', marginBottom: 4, textAlign: 'center' },
  helperText: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17, marginTop: 2 },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1.5,
    borderColor: COLORS.goldMuted,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  colon: { color: COLORS.textSecondary, fontSize: 15, fontWeight: '800' },
  segBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.bg,
    borderWidth: 1.5,
    borderColor: COLORS.goldMuted,
    alignItems: 'center',
  },
  segBtnActive: { backgroundColor: COLORS.bgTintPink, borderColor: COLORS.primary },
  segText: { color: COLORS.textSecondary, fontSize: FONT.sm, fontWeight: '800' },
  segTextActive: { color: COLORS.primary },
  switchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.sm,
    padding: 12,
    marginTop: 4,
    gap: 10,
  },
  switchRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  switchLabel: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  optionalToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    borderWidth: 1.2,
    borderColor: COLORS.goldMuted,
    borderRadius: RADIUS.sm,
    padding: 13,
    marginTop: 4,
  },
  optionalTitle: { color: COLORS.textPrimary, fontSize: FONT.sm, fontWeight: '800' },
  optionalBody: { gap: 10, paddingTop: 4 },
  subSectionLabel: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '800' },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bg,
    borderWidth: 1.2,
    borderColor: COLORS.goldMuted,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '700' },
  chipTextActive: { color: COLORS.white, fontWeight: '800' },
  errorText: {
    color: COLORS.danger,
    backgroundColor: COLORS.bgTintPink,
    padding: 10,
    borderRadius: RADIUS.sm,
    fontSize: 13,
    fontWeight: '800',
  },
  ctaBtn: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: RADIUS.md,
    ...SHADOW.soft,
  },
  ctaText: { color: COLORS.white, fontSize: 17, fontWeight: '900' },
  disclaimer: { color: COLORS.textMuted, fontSize: 12, textAlign: 'center', lineHeight: 18 },
});
