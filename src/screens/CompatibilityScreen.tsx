import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ChevronDown, ChevronUp, Heart, MessageCircle, Send, Sparkles, Users } from 'lucide-react-native';
import { ManseValidationError, calculateManse, validateBirthInput } from '../engine/manseEngine.ts';
import { analyzeSaju } from '../engine/sajuAnalyzer.ts';
import {
  RELATIONSHIP_LABELS,
  analyzeCompatibility,
  type CompatibilityReport,
  type RelationshipType,
} from '../engine/compatibilityEngine.ts';
import { useAppStore } from '../store/useAppStore.ts';
import { COLORS, FONT, RADIUS, SHADOW } from '../theme/tokens.ts';

const RELATIONSHIPS: RelationshipType[] = [
  'lover',
  'spouse',
  'friend',
  'family',
  'coworker',
  'partner',
];

const ALL_MBTIS = [
  'INTJ', 'INTP', 'ENTJ', 'ENTP',
  'INFJ', 'INFP', 'ENFJ', 'ENFP',
  'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
  'ISTP', 'ISFP', 'ESTP', 'ESFP',
] as const;

export function CompatibilityScreen() {
  const {
    profile,
    analysis,
    selectedYear,
    matchPurpose,
    setMatchPurpose,
    leaderboard,
    acceptedMatchIds,
    chatsByMatchId,
    acceptMatch,
    sendChatMessage,
  } = useAppStore();

  const [mode, setMode] = useState<'direct' | 'match'>('direct');

  // Direct Compatibility Input State
  const [relType, setRelType] = useState<RelationshipType>('lover');
  const [partnerName, setPartnerName] = useState('소중한 분');
  const [pYear, setPYear] = useState('1997');
  const [pMonth, setPMonth] = useState('5');
  const [pDay, setPDay] = useState('21');
  const [showMbtiPicker, setShowMbtiPicker] = useState(false);
  const [pMbti, setPMbti] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const [report, setReport] = useState<CompatibilityReport | null>(null);
  const [partnerTitleKo, setPartnerTitleKo] = useState<string>('');
  const [partnerDayHangul, setPartnerDayHangul] = useState<string>('');

  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');

  const runDirectCompatibility = () => {
    const y = Number(pYear);
    const m = Number(pMonth);
    const d = Number(pDay);
    const partnerBirth = { year: y, month: m, day: d, isTimeUnknown: true, gender: 'other' as const };
    try {
      validateBirthInput(partnerBirth);
    } catch (err) {
      setDateError(
        err instanceof ManseValidationError
          ? err.message
          : '상대방의 올바른 양력 생년월일을 입력해 주세요.'
      );
      return;
    }
    setDateError(null);
    const pManse = calculateManse(partnerBirth, selectedYear);
    const pAnalysis = analyzeSaju(pManse, pMbti);
    const res = analyzeCompatibility(
      {
        nickname: profile.nickname,
        gender: profile.birth.gender,
        mbti: profile.mbti,
        analysis,
      },
      {
        nickname: partnerName.trim() || '상대방',
        gender: 'other',
        mbti: pMbti,
        analysis: pAnalysis,
      },
      relType
    );
    setPartnerTitleKo(pAnalysis.titleKo);
    setPartnerDayHangul(`${pManse.dayMaster.hangul}(${pManse.dayMaster.hanja})`);
    setReport(res);
  };

  const rankedMatches = useMemo(() => {
    return leaderboard
      .filter((cand) => {
        if (matchPurpose === 'romance') {
          if (profile.birth.gender === 'male') return cand.gender === 'female';
          if (profile.birth.gender === 'female') return cand.gender === 'male';
        }
        return true;
      })
      .map((cand) => {
        const cManse = calculateManse(cand.birth, selectedYear);
        const cAnalysis = analyzeSaju(cManse, cand.mbti);
        const comp = analyzeCompatibility(
          {
            nickname: profile.nickname,
            gender: profile.birth.gender,
            mbti: profile.mbti,
            analysis,
          },
          {
            nickname: cand.nickname,
            gender: cand.gender,
            mbti: cand.mbti,
            analysis: cAnalysis,
          },
          matchPurpose === 'romance' ? 'lover' : 'friend'
        );
        return { cand, cAnalysis, comp };
      })
      .sort((a, b) => b.comp.finalScore - a.comp.finalScore);
  }, [leaderboard, matchPurpose, profile, analysis, selectedYear]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View>
        <Text style={styles.eyebrow}>💌 두 카드가 만나는 순간</Text>
        <Text style={styles.title}>인연 · 궁합 보기</Text>
      </View>

      {/* Big Friendly Mode Switch */}
      <View style={styles.modeRow}>
        <Pressable
          onPress={() => setMode('direct')}
          style={[styles.modeBtn, mode === 'direct' && styles.modeBtnActive]}
        >
          <Heart size={16} color={mode === 'direct' ? COLORS.white : COLORS.textSecondary} />
          <Text style={[styles.modeText, mode === 'direct' && styles.modeTextActive]}>
            우리 궁합 보기
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setMode('match')}
          style={[styles.modeBtn, mode === 'match' && styles.modeBtnActive]}
        >
          <Users size={16} color={mode === 'match' ? COLORS.white : COLORS.textSecondary} />
          <Text style={[styles.modeText, mode === 'match' && styles.modeTextActive]}>
            인연 매칭 · 대화
          </Text>
        </Pressable>
      </View>

      {mode === 'direct' ? (
        <View style={styles.sectionStack}>
          <View style={styles.card}>
            <Text style={styles.label}>1. 어떤 사이인가요? (필수 선택)</Text>
            <View style={styles.chipWrap}>
              {RELATIONSHIPS.map((r) => (
                <Pressable
                  key={r}
                  onPress={() => setRelType(r)}
                  style={[styles.chip, relType === r && styles.chipActive]}
                >
                  <Text style={[styles.chipText, relType === r && styles.chipTextActive]}>
                    {RELATIONSHIP_LABELS[r]}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>2. 상대방 이름과 양력 생일</Text>
            <TextInput
              value={partnerName}
              onChangeText={setPartnerName}
              placeholder="상대방 애칭"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />
            <View style={styles.row}>
              <TextInput
                value={pYear}
                onChangeText={setPYear}
                keyboardType="number-pad"
                maxLength={4}
                placeholder="년"
                placeholderTextColor={COLORS.textMuted}
                style={[styles.input, { flex: 1.4, textAlign: 'center' }]}
              />
              <TextInput
                value={pMonth}
                onChangeText={setPMonth}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="월"
                placeholderTextColor={COLORS.textMuted}
                style={[styles.input, { flex: 1, textAlign: 'center' }]}
              />
              <TextInput
                value={pDay}
                onChangeText={setPDay}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="일"
                placeholderTextColor={COLORS.textMuted}
                style={[styles.input, { flex: 1, textAlign: 'center' }]}
              />
            </View>

            {/* Optional MBTI Accordion */}
            <Pressable
              onPress={() => setShowMbtiPicker(!showMbtiPicker)}
              style={styles.optionalToggle}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.optionalTitle}>
                  3. 상대방 MBTI (선택 · 양쪽 다 넣으면 결합 궁합 추가!)
                </Text>
                <Text style={styles.helperSmall}>
                  {pMbti ? `선택됨: ${pMbti}` : '모르시면 사주 궁합만으로 정확히 봐드려요'}
                </Text>
              </View>
              {showMbtiPicker ? (
                <ChevronUp size={18} color={COLORS.primary} />
              ) : (
                <ChevronDown size={18} color={COLORS.textMuted} />
              )}
            </Pressable>

            {showMbtiPicker && (
              <View style={styles.chipWrap}>
                <Pressable
                  onPress={() => setPMbti(null)}
                  style={[styles.chip, pMbti === null && styles.chipActive]}
                >
                  <Text style={[styles.chipText, pMbti === null && styles.chipTextActive]}>
                    미입력 (사주만)
                  </Text>
                </Pressable>
                {ALL_MBTIS.map((m) => (
                  <Pressable
                    key={m}
                    onPress={() => setPMbti(m)}
                    style={[styles.chip, pMbti === m && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, pMbti === m && styles.chipTextActive]}>{m}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            {dateError && <Text style={styles.errorText}>{dateError}</Text>}

            <Pressable onPress={runDirectCompatibility} style={styles.ctaBtn}>
              <Sparkles size={16} color={COLORS.white} />
              <Text style={styles.ctaText}>두 수호령 궁합 열어보기 💌</Text>
            </Pressable>
          </View>

          {report && (
            <View style={styles.resultCard}>
              <View style={styles.dualRow}>
                <View style={styles.miniTarot}>
                  <Text style={styles.miniTag}>
                    {analysis.manse.dayMaster.hangul}({analysis.manse.dayMaster.hanja})
                  </Text>
                  <Text style={styles.miniName}>{profile.nickname}</Text>
                  <Text style={styles.miniTitle} numberOfLines={1}>
                    {analysis.titleKo}
                  </Text>
                </View>
                <View style={styles.scoreCenter}>
                  <Text style={styles.scoreBig}>{report.finalScore}</Text>
                  <Text style={styles.scoreSub}>궁합 점수</Text>
                </View>
                <View style={styles.miniTarot}>
                  <Text style={styles.miniTag}>{partnerDayHangul}</Text>
                  <Text style={styles.miniName}>{partnerName || '상대방'}</Text>
                  <Text style={styles.miniTitle} numberOfLines={1}>
                    {partnerTitleKo}
                  </Text>
                </View>
              </View>

              <Text style={styles.synergyTitle}>🌸 “{report.synergyTitle}”</Text>
              <Text style={styles.summaryText}>{report.summary}</Text>

              <View style={styles.subScoreRow}>
                <View style={styles.subScorePill}>
                  <Text style={styles.subScoreText}>사주 궁합 {report.sajuScore}점</Text>
                </View>
                <View style={styles.subScorePill}>
                  <Text style={styles.subScoreText}>
                    {report.mbtiHybridScore !== null
                      ? `MBTI 결합 ${report.mbtiHybridScore}점`
                      : 'MBTI 미결합 (쌍방 입력 시)'}
                  </Text>
                </View>
              </View>

              <Text style={styles.listHeading}>💖 잘 통하는 좋은 점</Text>
              {report.strengths.map((s) => (
                <Text key={s} style={styles.bulletText}>
                  • {s}
                </Text>
              ))}

              <Text style={styles.listHeading}>🌷 서로 배려하면 좋은 점</Text>
              {report.cautions.map((c) => (
                <Text key={c} style={styles.bulletText}>
                  • {c}
                </Text>
              ))}
              <Text style={styles.tipBox}>💬 다정한 대화 팁: {report.conversationTip}</Text>
              <Text style={styles.disclaimer}>{report.disclaimer}</Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.sectionStack}>
          <View style={styles.card}>
            <Text style={styles.label}>어떤 인연을 만나고 싶으세요?</Text>
            <View style={styles.row}>
              <Pressable
                onPress={() => setMatchPurpose('friendship')}
                style={[styles.purposeBtn, matchPurpose === 'friendship' && styles.purposeBtnActive]}
              >
                <Text
                  style={[
                    styles.purposeText,
                    matchPurpose === 'friendship' && styles.purposeTextActive,
                  ]}
                >
                  🌼 친목 (동성·이성 모두)
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setMatchPurpose('romance')}
                style={[styles.purposeBtn, matchPurpose === 'romance' && styles.purposeBtnActive]}
              >
                <Text
                  style={[
                    styles.purposeText,
                    matchPurpose === 'romance' && styles.purposeTextActive,
                  ]}
                >
                  💕 이성 인연 (이성만)
                </Text>
              </Pressable>
            </View>
            <Text style={styles.helperSmall}>
              사주·띠·MBTI가 잘 맞는 분의 수호령 카드를 먼저 보고 편하게 인사 나눠보세요.
            </Text>
          </View>

          {rankedMatches.map(({ cand, cAnalysis, comp }) => {
            const isAccepted = acceptedMatchIds.includes(cand.id);
            const isChatOpen = activeChatId === cand.id;
            const messages = chatsByMatchId[cand.id] ?? [];

            return (
              <View key={cand.id} style={styles.matchCard}>
                <View style={styles.matchHeader}>
                  <View style={styles.matchCrest}>
                    <Text style={styles.matchCrestHanja}>{cAnalysis.manse.dayMaster.hangul}</Text>
                    <Text style={styles.matchCrestSub}>{cAnalysis.manse.dayMaster.hanja}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.matchName}>
                      {cand.nickname} · {cAnalysis.manse.zodiacAnimalKo}띠{' '}
                      {cand.mbti ? `· ${cand.mbti}` : ''}
                    </Text>
                    <Text style={styles.matchArcana}>{cAnalysis.titleKo}</Text>
                    <Text style={styles.matchBio}>{cand.bio}</Text>
                  </View>
                  <View style={styles.matchScoreBadge}>
                    <Text style={styles.matchScoreNum}>{comp.finalScore}</Text>
                    <Text style={styles.matchScoreUnit}>점</Text>
                  </View>
                </View>

                <Text style={styles.matchSynergy}>✨ {comp.synergyTitle}</Text>

                {!isAccepted ? (
                  <Pressable
                    onPress={() => {
                      acceptMatch(cand.id, cand.nickname);
                      setActiveChatId(cand.id);
                    }}
                    style={styles.matchActionBtn}
                  >
                    <MessageCircle size={15} color={COLORS.white} />
                    <Text style={styles.matchActionText}>인연 수락하고 인사 나누기</Text>
                  </Pressable>
                ) : (
                  <Pressable
                    onPress={() => setActiveChatId(isChatOpen ? null : cand.id)}
                    style={styles.chatToggleBtn}
                  >
                    <MessageCircle size={15} color={COLORS.primary} />
                    <Text style={styles.chatToggleText}>
                      {isChatOpen ? '대화창 접기' : `대화 열기 (${messages.length})`}
                    </Text>
                  </Pressable>
                )}

                {isAccepted && isChatOpen && (
                  <View style={styles.chatBox}>
                    {messages.map((msg) => (
                      <View
                        key={msg.id}
                        style={[
                          styles.bubble,
                          msg.sender === 'me' ? styles.bubbleMe : styles.bubblePartner,
                        ]}
                      >
                        <Text
                          style={[
                            styles.bubbleText,
                            msg.sender === 'me' && { color: COLORS.white },
                          ]}
                        >
                          {msg.text}
                        </Text>
                      </View>
                    ))}
                    <View style={styles.chatInputRow}>
                      <TextInput
                        value={chatInput}
                        onChangeText={setChatInput}
                        placeholder="수호령 카드 이야기로 따뜻하게 인사해 보세요..."
                        placeholderTextColor={COLORS.textMuted}
                        style={styles.chatInput}
                      />
                      <Pressable
                        onPress={() => {
                          sendChatMessage(cand.id, chatInput);
                          setChatInput('');
                        }}
                        style={styles.sendBtn}
                      >
                        <Send size={16} color={COLORS.white} />
                      </Pressable>
                    </View>
                  </View>
                )}
              </View>
            );
          })}

          <Text style={styles.disclaimer}>
            ※ 사주·띠·MBTI 기반 매칭은 즐거운 대화를 돕기 위한 재미용 기능입니다. 맹신하지 말고 가볍게 즐겨 주세요.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 18, paddingBottom: 40, gap: 14 },
  eyebrow: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  title: { color: COLORS.textPrimary, fontSize: FONT.xl, fontWeight: '900', marginTop: 2 },
  modeRow: { flexDirection: 'row', gap: 9 },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.goldMuted,
  },
  modeBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary, ...SHADOW.soft },
  modeText: { color: COLORS.textSecondary, fontSize: FONT.sm, fontWeight: '800' },
  modeTextActive: { color: COLORS.white },
  sectionStack: { gap: 14 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.goldMuted,
    padding: 17,
    gap: 11,
    ...SHADOW.soft,
  },
  label: { color: COLORS.textPrimary, fontSize: FONT.md, fontWeight: '900' },
  helperSmall: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bg,
    borderWidth: 1.2,
    borderColor: COLORS.goldMuted,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '700' },
  chipTextActive: { color: COLORS.white, fontWeight: '800' },
  row: { flexDirection: 'row', gap: 8 },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1.4,
    borderColor: COLORS.goldMuted,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 13,
    paddingVertical: 12,
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  optionalToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.sm,
    padding: 12,
  },
  optionalTitle: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  errorText: {
    color: COLORS.danger,
    backgroundColor: COLORS.bgTintPink,
    padding: 10,
    borderRadius: RADIUS.sm,
    fontSize: 13,
    fontWeight: '800',
  },
  ctaBtn: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: RADIUS.md,
    ...SHADOW.soft,
  },
  ctaText: { color: COLORS.white, fontSize: 16, fontWeight: '900' },
  resultCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1.8,
    borderColor: COLORS.primarySoft,
    padding: 18,
    gap: 11,
    ...SHADOW.card,
  },
  dualRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  miniTarot: {
    flex: 1,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1.2,
    borderColor: COLORS.goldBorder,
    borderRadius: RADIUS.md,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  miniTag: { color: COLORS.primary, fontSize: 18, fontWeight: '900' },
  miniName: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '900' },
  miniTitle: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '600' },
  scoreCenter: { alignItems: 'center', paddingHorizontal: 4 },
  scoreBig: { color: COLORS.primary, fontSize: 32, fontWeight: '900' },
  scoreSub: { color: COLORS.textMuted, fontSize: 11, fontWeight: '700' },
  synergyTitle: { color: COLORS.primary, fontSize: 17, fontWeight: '900', textAlign: 'center' },
  summaryText: { color: COLORS.textPrimary, fontSize: 14, lineHeight: 20 },
  subScoreRow: { flexDirection: 'row', gap: 8 },
  subScorePill: {
    flex: 1,
    backgroundColor: COLORS.bgTintButter,
    borderRadius: RADIUS.sm,
    paddingVertical: 8,
    alignItems: 'center',
  },
  subScoreText: { color: COLORS.goldSoft, fontSize: 12, fontWeight: '800' },
  listHeading: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '900', marginTop: 4 },
  bulletText: { color: COLORS.textPrimary, fontSize: 13, lineHeight: 20 },
  tipBox: {
    backgroundColor: COLORS.bgTintMint,
    borderRadius: RADIUS.sm,
    padding: 12,
    color: COLORS.textPrimary,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
  },
  purposeBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.bg,
    borderWidth: 1.4,
    borderColor: COLORS.goldMuted,
    alignItems: 'center',
  },
  purposeBtnActive: { backgroundColor: COLORS.bgTintPink, borderColor: COLORS.primary },
  purposeText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '800' },
  purposeTextActive: { color: COLORS.primary },
  matchCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.4,
    borderColor: COLORS.goldMuted,
    padding: 15,
    gap: 10,
    ...SHADOW.soft,
  },
  matchHeader: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  matchCrest: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.bgTintPink,
    borderWidth: 1.5,
    borderColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchCrestHanja: { color: COLORS.primary, fontSize: 17, fontWeight: '900' },
  matchCrestSub: { color: COLORS.textMuted, fontSize: 10, fontWeight: '700' },
  matchName: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '900' },
  matchArcana: { color: COLORS.primary, fontSize: 13, fontWeight: '800', marginTop: 1 },
  matchBio: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  matchScoreBadge: { alignItems: 'center', paddingHorizontal: 6 },
  matchScoreNum: { color: COLORS.primary, fontSize: 24, fontWeight: '900' },
  matchScoreUnit: { color: COLORS.textMuted, fontSize: 11, fontWeight: '700' },
  matchSynergy: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '700' },
  matchActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: RADIUS.sm,
  },
  matchActionText: { color: COLORS.white, fontSize: 14, fontWeight: '800' },
  chatToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.bgTintPink,
    borderWidth: 1.2,
    borderColor: COLORS.primarySoft,
    paddingVertical: 11,
    borderRadius: RADIUS.sm,
  },
  chatToggleText: { color: COLORS.primary, fontSize: 13, fontWeight: '800' },
  chatBox: {
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.sm,
    padding: 12,
    gap: 8,
  },
  bubble: { maxWidth: '85%', paddingHorizontal: 12, paddingVertical: 9, borderRadius: 14 },
  bubbleMe: { alignSelf: 'flex-end', backgroundColor: COLORS.primary },
  bubblePartner: { alignSelf: 'flex-start', backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.goldMuted },
  bubbleText: { color: COLORS.textPrimary, fontSize: 13, lineHeight: 19 },
  chatInputRow: { flexDirection: 'row', gap: 7, marginTop: 4 },
  chatInput: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1.2,
    borderColor: COLORS.goldMuted,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.textPrimary,
    fontSize: 13,
  },
  sendBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disclaimer: { color: COLORS.textMuted, fontSize: 12, textAlign: 'center', lineHeight: 18 },
});
