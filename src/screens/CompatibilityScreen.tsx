import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Heart, MessageCircle, Send, Sparkles, Users } from 'lucide-react-native';
import { ManseValidationError, calculateManse, validateBirthInput } from '../engine/manseEngine.ts';
import { analyzeSaju } from '../engine/sajuAnalyzer.ts';
import {
  RELATIONSHIP_LABELS,
  analyzeCompatibility,
  type CompatibilityReport,
  type RelationshipType,
} from '../engine/compatibilityEngine.ts';
import { useAppStore } from '../store/useAppStore.ts';
import { COLORS, RADIUS } from '../theme/tokens.ts';

const RELATIONSHIPS: RelationshipType[] = [
  'lover',
  'friend',
  'coworker',
  'spouse',
  'partner',
  'family',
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
  const [partnerName, setPartnerName] = useState('상대방');
  const [pYear, setPYear] = useState('1997');
  const [pMonth, setPMonth] = useState('5');
  const [pDay, setPDay] = useState('21');
  const [pMbti, setPMbti] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const [report, setReport] = useState<CompatibilityReport | null>(null);
  const [partnerTitleKo, setPartnerTitleKo] = useState<string>('');
  const [partnerDayHanja, setPartnerDayHanja] = useState<string>('');

  // Destined Match Chat State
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
    setPartnerDayHanja(pManse.dayMaster.hanja);
    setReport(res);
  };

  // Filtered Destined Match Candidates (Strict: romance -> opposite gender only; friendship -> all genders)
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
        <Text style={styles.eyebrow}>ARCANA SYNASTRY & MATCH</Text>
        <Text style={styles.title}>궁합 · 운명 매칭</Text>
      </View>

      {/* Mode Switch */}
      <View style={styles.modeRow}>
        <Pressable
          onPress={() => setMode('direct')}
          style={[styles.modeBtn, mode === 'direct' && styles.modeBtnActive]}
        >
          <Heart size={14} color={mode === 'direct' ? COLORS.bg : COLORS.textSecondary} />
          <Text style={[styles.modeText, mode === 'direct' && styles.modeTextActive]}>
            관계별 궁합 보기
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setMode('match')}
          style={[styles.modeBtn, mode === 'match' && styles.modeBtnActive]}
        >
          <Users size={14} color={mode === 'match' ? COLORS.bg : COLORS.textSecondary} />
          <Text style={[styles.modeText, mode === 'match' && styles.modeTextActive]}>
            랜덤 운명 매칭
          </Text>
        </Pressable>
      </View>

      {mode === 'direct' ? (
        <View style={styles.sectionStack}>
          {/* Mandatory Relationship Picker */}
          <View style={styles.card}>
            <Text style={styles.label}>1. 두 사람의 관계 (필수 선택)</Text>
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

            <Text style={styles.label}>2. 상대방 이름 & 양력 생년월일</Text>
            <TextInput
              value={partnerName}
              onChangeText={setPartnerName}
              placeholder="상대방 별칭"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />
            <View style={styles.row}>
              <TextInput
                value={pYear}
                onChangeText={setPYear}
                keyboardType="number-pad"
                maxLength={4}
                style={[styles.input, { flex: 1.4, textAlign: 'center' }]}
              />
              <TextInput
                value={pMonth}
                onChangeText={setPMonth}
                keyboardType="number-pad"
                maxLength={2}
                style={[styles.input, { flex: 1, textAlign: 'center' }]}
              />
              <TextInput
                value={pDay}
                onChangeText={setPDay}
                keyboardType="number-pad"
                maxLength={2}
                style={[styles.input, { flex: 1, textAlign: 'center' }]}
              />
            </View>

            <Text style={styles.label}>
              3. 상대방 MBTI (양쪽 모두 입력 시에만 MBTI 결합 궁합 공개)
            </Text>
            <View style={styles.chipWrap}>
              <Pressable
                onPress={() => setPMbti(null)}
                style={[styles.chip, pMbti === null && styles.chipActive]}
              >
                <Text style={[styles.chipText, pMbti === null && styles.chipTextActive]}>
                  미입력(사주만)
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

            {dateError && (
              <Text style={{ color: COLORS.danger, fontSize: 12, fontWeight: '700' }}>
                {dateError}
              </Text>
            )}

            <Pressable onPress={runDirectCompatibility} style={styles.ctaBtn}>
              <Sparkles size={15} color={COLORS.bg} />
              <Text style={styles.ctaText}>두 카드 궁합 열어보기</Text>
            </Pressable>
          </View>

          {/* Dual Card Compatibility Result */}
          {report && (
            <View style={styles.resultCard}>
              {/* Dual Mini-Card Visual */}
              <View style={styles.dualRow}>
                <View style={styles.miniTarot}>
                  <Text style={styles.miniHanja}>{analysis.manse.dayMaster.hanja}</Text>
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
                  <Text style={styles.miniHanja}>{partnerDayHanja}</Text>
                  <Text style={styles.miniName}>{partnerName || '상대방'}</Text>
                  <Text style={styles.miniTitle} numberOfLines={1}>
                    {partnerTitleKo}
                  </Text>
                </View>
              </View>

              <Text style={styles.synergyTitle}>“{report.synergyTitle}”</Text>
              <Text style={styles.summaryText}>{report.summary}</Text>

              <View style={styles.subScoreRow}>
                <View style={styles.subScorePill}>
                  <Text style={styles.subScoreText}>사주 궁합 {report.sajuScore}점</Text>
                </View>
                <View style={styles.subScorePill}>
                  <Text style={styles.subScoreText}>
                    {report.mbtiHybridScore !== null
                      ? `MBTI 결합 ${report.mbtiHybridScore}점`
                      : 'MBTI 미결합 (쌍방 입력 시 해제)'}
                  </Text>
                </View>
              </View>

              <Text style={styles.listHeading}>잘 맞는 시너지 포인트</Text>
              {report.strengths.map((s) => (
                <Text key={s} style={styles.bulletText}>
                  • {s}
                </Text>
              ))}

              <Text style={styles.listHeading}>주의 & 대화 팁</Text>
              {report.cautions.map((c) => (
                <Text key={c} style={styles.bulletText}>
                  • {c}
                </Text>
              ))}
              <Text style={styles.tipBox}>💬 {report.conversationTip}</Text>
              <Text style={styles.disclaimer}>{report.disclaimer}</Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.sectionStack}>
          {/* Purpose Selector: Friendship (all genders) vs Romance (opposite gender only) */}
          <View style={styles.card}>
            <Text style={styles.label}>매칭 목적 선택</Text>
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
                  친목 (동성·이성 모두)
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
                  이성 매칭 (이성만)
                </Text>
              </Pressable>
            </View>
            <Text style={styles.helperSmall}>
              사주 원국·띠·MBTI 궁합 점수가 높은 상대를 타로카드와 함께 추천합니다.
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
                    <Text style={styles.matchCrestHanja}>{cAnalysis.manse.dayMaster.hanja}</Text>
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
                    <MessageCircle size={14} color={COLORS.bg} />
                    <Text style={styles.matchActionText}>운명 매칭 수락 & 대화 시작</Text>
                  </Pressable>
                ) : (
                  <Pressable
                    onPress={() => setActiveChatId(isChatOpen ? null : cand.id)}
                    style={styles.chatToggleBtn}
                  >
                    <MessageCircle size={14} color={COLORS.goldSoft} />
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
                        <Text style={styles.bubbleText}>{msg.text}</Text>
                      </View>
                    ))}
                    <View style={styles.chatInputRow}>
                      <TextInput
                        value={chatInput}
                        onChangeText={setChatInput}
                        placeholder="타로카드 이야기로 첫 인사를 건네보세요..."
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
                        <Send size={15} color={COLORS.bg} />
                      </Pressable>
                    </View>
                  </View>
                )}
              </View>
            );
          })}

          <Text style={styles.disclaimer}>
            ※ 사주·띠·MBTI 기반 매칭은 재미와 대화의 계기를 돕기 위한 기능입니다. 결과를 맹신하지 마세요.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 18, paddingBottom: 36, gap: 14 },
  eyebrow: { color: COLORS.gold, fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  title: { color: COLORS.textPrimary, fontSize: 21, fontWeight: '900', marginTop: 2 },
  modeRow: { flexDirection: 'row', gap: 8 },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
  },
  modeBtnActive: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  modeText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '800' },
  modeTextActive: { color: COLORS.bg },
  sectionStack: { gap: 12 },
  card: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
    padding: 15,
    gap: 10,
  },
  label: { color: COLORS.goldSoft, fontSize: 12, fontWeight: '700' },
  helperSmall: { color: COLORS.textMuted, fontSize: 11 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  chipActive: { backgroundColor: 'rgba(226,184,87,0.2)', borderColor: COLORS.gold },
  chipText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '700' },
  chipTextActive: { color: COLORS.goldSoft },
  row: { flexDirection: 'row', gap: 8 },
  input: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: RADIUS.sm,
    paddingHorizontal: 11,
    paddingVertical: 10,
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  ctaBtn: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.gold,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
  },
  ctaText: { color: COLORS.bg, fontSize: 14, fontWeight: '900' },
  resultCard: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.goldBorder,
    padding: 16,
    gap: 10,
  },
  dualRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  miniTarot: {
    flex: 1,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
    borderRadius: RADIUS.md,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  miniHanja: { color: COLORS.gold, fontSize: 28, fontWeight: '900' },
  miniName: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  miniTitle: { color: COLORS.textMuted, fontSize: 10 },
  scoreCenter: { alignItems: 'center', paddingHorizontal: 4 },
  scoreBig: { color: COLORS.goldSoft, fontSize: 30, fontWeight: '900' },
  scoreSub: { color: COLORS.textMuted, fontSize: 10 },
  synergyTitle: { color: COLORS.goldSoft, fontSize: 16, fontWeight: '800', textAlign: 'center' },
  summaryText: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 18 },
  subScoreRow: { flexDirection: 'row', gap: 8 },
  subScorePill: {
    flex: 1,
    backgroundColor: 'rgba(226,184,87,0.1)',
    borderRadius: RADIUS.sm,
    paddingVertical: 7,
    alignItems: 'center',
  },
  subScoreText: { color: COLORS.goldSoft, fontSize: 11, fontWeight: '700' },
  listHeading: { color: COLORS.gold, fontSize: 12, fontWeight: '800', marginTop: 4 },
  bulletText: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 18 },
  tipBox: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.sm,
    padding: 10,
    color: COLORS.textPrimary,
    fontSize: 12,
    lineHeight: 17,
  },
  purposeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
  },
  purposeBtnActive: { backgroundColor: 'rgba(226,184,87,0.2)', borderColor: COLORS.gold },
  purposeText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '700' },
  purposeTextActive: { color: COLORS.goldSoft },
  matchCard: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
    padding: 14,
    gap: 10,
  },
  matchHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  matchCrest: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchCrestHanja: { color: COLORS.goldSoft, fontSize: 22, fontWeight: '900' },
  matchName: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  matchArcana: { color: COLORS.goldSoft, fontSize: 12, fontWeight: '700', marginTop: 1 },
  matchBio: { color: COLORS.textMuted, fontSize: 11, marginTop: 2 },
  matchScoreBadge: { alignItems: 'center', paddingHorizontal: 8 },
  matchScoreNum: { color: COLORS.goldSoft, fontSize: 22, fontWeight: '900' },
  matchScoreUnit: { color: COLORS.textMuted, fontSize: 10 },
  matchSynergy: { color: COLORS.textSecondary, fontSize: 12 },
  matchActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.gold,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
  },
  matchActionText: { color: COLORS.bg, fontSize: 12, fontWeight: '800' },
  chatToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
  },
  chatToggleText: { color: COLORS.goldSoft, fontSize: 12, fontWeight: '700' },
  chatBox: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.sm,
    padding: 10,
    gap: 8,
  },
  bubble: { maxWidth: '85%', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12 },
  bubbleMe: { alignSelf: 'flex-end', backgroundColor: 'rgba(226,184,87,0.25)' },
  bubblePartner: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.08)' },
  bubbleText: { color: COLORS.textPrimary, fontSize: 12, lineHeight: 17 },
  chatInputRow: { flexDirection: 'row', gap: 6, marginTop: 4 },
  chatInput: {
    flex: 1,
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: COLORS.textPrimary,
    fontSize: 12,
  },
  sendBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disclaimer: { color: COLORS.textMuted, fontSize: 11, textAlign: 'center', lineHeight: 16 },
});
