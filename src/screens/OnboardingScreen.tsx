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
import { Sparkles } from 'lucide-react-native';
import { ManseValidationError, validateBirthInput } from '../engine/manseEngine.ts';
import type { BloodType } from '../engine/sajuAnalyzer.ts';
import { useAppStore } from '../store/useAppStore.ts';
import { COLORS, RADIUS } from '../theme/tokens.ts';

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
      setErrorMsg('닉네임을 입력해 주세요.');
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
      <View style={styles.hero}>
        <View style={styles.logoBadge}>
          <Sparkles size={16} color={COLORS.gold} />
          <Text style={styles.logoText}>SAJU ARCANA</Text>
        </View>
        <Text style={styles.title}>내 사주를 한 장의{'\n'}타로카드로</Text>
        <Text style={styles.subtitle}>
          1920~2100년 정밀 24절기 만세력을 기반으로{'\n'}올해 세운과 띠가 담긴 나만의 아르카나를 발급합니다.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>닉네임</Text>
        <TextInput
          value={nickname}
          onChangeText={setNickname}
          placeholder="예: 안개수호자"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <Text style={styles.label}>성별 (궁합 · 이성 매칭 필터에 사용)</Text>
        <View style={styles.row}>
          {[
            { key: 'male' as const, label: '남성' },
            { key: 'female' as const, label: '여성' },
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

        <Text style={styles.label}>생년월일 (양력)</Text>
        <View style={styles.row}>
          <TextInput
            value={year}
            onChangeText={setYear}
            keyboardType="number-pad"
            maxLength={4}
            placeholder="YYYY"
            placeholderTextColor={COLORS.textMuted}
            style={[styles.input, { flex: 1.4, textAlign: 'center' }]}
          />
          <TextInput
            value={month}
            onChangeText={setMonth}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="MM"
            placeholderTextColor={COLORS.textMuted}
            style={[styles.input, { flex: 1, textAlign: 'center' }]}
          />
          <TextInput
            value={day}
            onChangeText={setDay}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="DD"
            placeholderTextColor={COLORS.textMuted}
            style={[styles.input, { flex: 1, textAlign: 'center' }]}
          />
        </View>

        <View style={styles.switchRow}>
          <View>
            <Text style={styles.labelNoMargin}>태어난 시각</Text>
            <Text style={styles.helperText}>모르면 임의 추정 없이 정확한 삼주(6글자)로 계산</Text>
          </View>
          <View style={styles.switchRight}>
            <Text style={styles.helperText}>모름</Text>
            <Switch
              value={isTimeUnknown}
              onValueChange={setIsTimeUnknown}
              trackColor={{ false: '#232D4B', true: COLORS.gold }}
              thumbColor={COLORS.textPrimary}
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
              placeholder="시(0~23)"
              placeholderTextColor={COLORS.textMuted}
              style={[styles.input, { flex: 1, textAlign: 'center' }]}
            />
            <Text style={styles.colon}>:</Text>
            <TextInput
              value={minute}
              onChangeText={setMinute}
              keyboardType="number-pad"
              maxLength={2}
              placeholder="분(0~59)"
              placeholderTextColor={COLORS.textMuted}
              style={[styles.input, { flex: 1, textAlign: 'center' }]}
            />
          </View>
        )}

        <Text style={styles.label}>MBTI (선택 · 입력 시 사주×MBTI 교차 분석 & 배틀 패시브 활성화)</Text>
        <View style={styles.chipGrid}>
          <Pressable
            onPress={() => setMbti(null)}
            style={[styles.chip, mbti === null && styles.chipActive]}
          >
            <Text style={[styles.chipText, mbti === null && styles.chipTextActive]}>미입력</Text>
          </Pressable>
          {MBTI_LIST.map((item) => (
            <Pressable
              key={item}
              onPress={() => setMbti(item)}
              style={[styles.chip, mbti === item && styles.chipActive]}
            >
              <Text style={[styles.chipText, mbti === item && styles.chipTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>혈액형 (선택 · 6장 배틀 와일드카드에 반영)</Text>
        <View style={styles.row}>
          {BLOOD_TYPES.map((b) => (
            <Pressable
              key={b}
              onPress={() => setBloodType(bloodType === b ? null : b)}
              style={[styles.segBtn, bloodType === b && styles.segBtnActive]}
            >
              <Text style={[styles.segText, bloodType === b && styles.segTextActive]}>{b}형</Text>
            </Pressable>
          ))}
        </View>

        {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

        <Pressable onPress={handleSubmit} style={styles.ctaBtn}>
          <Sparkles size={16} color={COLORS.bg} />
          <Text style={styles.ctaText}>내 사주 타로카드 생성하기</Text>
        </Pressable>
      </View>

      <Text style={styles.disclaimer}>
        ※ 사주 아르카나는 전통 명리학 상징을 시각화한 엔터테인먼트 앱이며, 맹신하지 않고 재미로 참고하시기 바랍니다.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: 20,
    paddingTop: 28,
    paddingBottom: 40,
    gap: 18,
  },
  hero: {
    gap: 8,
  },
  logoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    backgroundColor: 'rgba(226,184,87,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  logoText: {
    color: COLORS.goldSoft,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 35,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  card: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
    padding: 18,
    gap: 10,
  },
  label: {
    color: COLORS.goldSoft,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 6,
  },
  labelNoMargin: {
    color: COLORS.goldSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  helperText: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  input: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  colon: {
    color: COLORS.textMuted,
    fontSize: 18,
    fontWeight: '800',
  },
  segBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
  },
  segBtnActive: {
    backgroundColor: 'rgba(226,184,87,0.2)',
    borderColor: COLORS.gold,
  },
  segText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  segTextActive: {
    color: COLORS.goldSoft,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  switchRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chipGrid: {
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
    backgroundColor: 'rgba(226,184,87,0.22)',
    borderColor: COLORS.gold,
  },
  chipText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  chipTextActive: {
    color: COLORS.goldSoft,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '700',
  },
  ctaBtn: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.gold,
    paddingVertical: 15,
    borderRadius: RADIUS.md,
  },
  ctaText: {
    color: COLORS.bg,
    fontSize: 15,
    fontWeight: '900',
  },
  disclaimer: {
    color: COLORS.textMuted,
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
  },
});
