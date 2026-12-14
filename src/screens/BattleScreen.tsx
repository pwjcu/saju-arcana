import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RotateCcw, Shield, Sparkles, Trophy } from 'lucide-react-native';
import { BattleCardView } from '../components/BattleCardView.tsx';
import {
  DECK_TOTAL_POWER,
  buildBalancedBattleDeck,
  pickOpponentCard,
  resolveBattleRound,
  resolveMatchWinner,
  type BattleCard,
  type MatchSummary,
  type RoundOutcome,
} from '../engine/battleEngine.ts';
import { calculateManse } from '../engine/manseEngine.ts';
import { analyzeSaju } from '../engine/sajuAnalyzer.ts';
import { useAppStore, type RankedPlayer } from '../store/useAppStore.ts';
import { COLORS, FONT, RADIUS, SHADOW } from '../theme/tokens.ts';

export function BattleScreen() {
  const {
    profile,
    analysis,
    selectedYear,
    leaderboard,
    myRating,
    myWins,
    myLosses,
    recordBattleResult,
  } = useAppStore();

  const [tab, setTab] = useState<'arena' | 'ranking'>('arena');
  const [opponent, setOpponent] = useState<RankedPlayer>(leaderboard[0]);
  const [usedPlayerIds, setUsedPlayerIds] = useState<string[]>([]);
  const [usedOpponentIds, setUsedOpponentIds] = useState<string[]>([]);
  const [rounds, setRounds] = useState<RoundOutcome[]>([]);
  const [matchSummary, setMatchSummary] = useState<MatchSummary | null>(null);
  const [lastDelta, setLastDelta] = useState<number | null>(null);

  const playerDeck = useMemo(
    () =>
      buildBalancedBattleDeck({
        nickname: profile.nickname,
        analysis,
        mbti: profile.mbti,
        bloodType: profile.bloodType,
        nationality: profile.nationality,
      }),
    [profile, analysis]
  );

  const opponentAnalysis = useMemo(
    () => analyzeSaju(calculateManse(opponent.birth, selectedYear), opponent.mbti),
    [opponent, selectedYear]
  );

  const opponentDeck = useMemo(
    () =>
      buildBalancedBattleDeck({
        nickname: opponent.nickname,
        analysis: opponentAnalysis,
        mbti: opponent.mbti,
        bloodType: opponent.bloodType,
        nationality: 'KR',
      }),
    [opponent, opponentAnalysis]
  );

  const playerWins = rounds.filter((r) => r.winner === 'player').length;
  const oppWins = rounds.filter((r) => r.winner === 'opponent').length;
  const matchOver = playerWins >= 2 || oppWins >= 2 || rounds.length >= 3;

  const resetMatch = (nextOpponent?: RankedPlayer) => {
    if (nextOpponent) setOpponent(nextOpponent);
    setUsedPlayerIds([]);
    setUsedOpponentIds([]);
    setRounds([]);
    setMatchSummary(null);
    setLastDelta(null);
  };

  const handlePlayCard = (card: BattleCard) => {
    if (matchOver || usedPlayerIds.includes(card.id)) return;

    const remainingOpp = opponentDeck.filter((c) => !usedOpponentIds.includes(c.id));
    if (remainingOpp.length === 0) return;

    const roundNum = rounds.length + 1;
    const oppCard = pickOpponentCard(remainingOpp, roundNum);
    const outcome = resolveBattleRound(roundNum, card, oppCard, playerWins, oppWins);

    const nextRounds = [...rounds, outcome];
    setUsedPlayerIds([...usedPlayerIds, card.id]);
    setUsedOpponentIds([...usedOpponentIds, oppCard.id]);
    setRounds(nextRounds);

    const nextPWins = nextRounds.filter((r) => r.winner === 'player').length;
    const nextOWins = nextRounds.filter((r) => r.winner === 'opponent').length;
    const finished = nextPWins >= 2 || nextOWins >= 2 || nextRounds.length >= 3;

    if (finished) {
      const summary = resolveMatchWinner(nextRounds);
      setMatchSummary(summary);
      const delta = recordBattleResult(summary.winner, opponent.rating);
      setLastDelta(delta);
    }
  };

  const liveRanking = useMemo(() => {
    const entries = [
      ...leaderboard.map((p) => {
        const a = analyzeSaju(calculateManse(p.birth, selectedYear), p.mbti);
        return {
          id: p.id,
          isMe: false,
          nickname: p.nickname,
          dayPillar: `${a.manse.dayPillar.hangul}(${a.manse.dayPillar.label})`,
          zodiac: a.manse.zodiacAnimalKo,
          mbti: p.mbti,
          cardTitle: a.titleKo,
          rating: p.rating,
          wins: p.wins,
          losses: p.losses,
          rawPlayer: p,
        };
      }),
      {
        id: 'me',
        isMe: true,
        nickname: `${profile.nickname} (나)`,
        dayPillar: `${analysis.manse.dayPillar.hangul}(${analysis.manse.dayPillar.label})`,
        zodiac: analysis.manse.zodiacAnimalKo,
        mbti: profile.mbti,
        cardTitle: analysis.titleKo,
        rating: myRating,
        wins: myWins,
        losses: myLosses,
        rawPlayer: null as RankedPlayer | null,
      },
    ];
    return entries.sort((a, b) => b.rating - a.rating);
  }, [leaderboard, profile, analysis, selectedYear, myRating, myWins, myLosses]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.eyebrow}>🃏 가위바위보처럼 쉬운 오행 카드 대결</Text>
          <Text style={styles.title}>카드 놀이 · 명예의 전당</Text>
        </View>
        <View style={styles.ratingBadge}>
          <Trophy size={14} color={COLORS.primary} />
          <Text style={styles.ratingText}>{myRating}점</Text>
        </View>
      </View>

      <View style={styles.tabRow}>
        <Pressable
          onPress={() => setTab('arena')}
          style={[styles.tabBtn, tab === 'arena' && styles.tabBtnActive]}
        >
          <Sparkles size={15} color={tab === 'arena' ? COLORS.white : COLORS.textSecondary} />
          <Text style={[styles.tabText, tab === 'arena' && styles.tabTextActive]}>
            3판 카드 대결
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('ranking')}
          style={[styles.tabBtn, tab === 'ranking' && styles.tabBtnActive]}
        >
          <Trophy size={15} color={tab === 'ranking' ? COLORS.white : COLORS.textSecondary} />
          <Text style={[styles.tabText, tab === 'ranking' && styles.tabTextActive]}>
            명예의 전당 · 사주 구경
          </Text>
        </Pressable>
      </View>

      {tab === 'arena' ? (
        <View style={styles.stack}>
          {/* Easy Plain-Korean Rule Card */}
          <View style={styles.ruleBanner}>
            <View style={styles.ruleRow}>
              <Shield size={15} color={COLORS.emerald} />
              <Text style={styles.ruleTitle}>
                공정 놀이: 어떤 사주든 6장 합계 {DECK_TOTAL_POWER}점으로 똑같아요!
              </Text>
            </View>
            <Text style={styles.ruleSub}>
              💡 상성 보너스(1.5배): 나무(목) &gt; 흙(토) &gt; 물(수) &gt; 불(화) &gt; 쇠(금) &gt; 나무(목)
            </Text>
          </View>

          {/* Cozy Scoreboard */}
          <View style={styles.scoreboard}>
            <View style={styles.sideBox}>
              <Text style={styles.sideName}>{profile.nickname}</Text>
              <Text style={styles.sideMeta}>
                {analysis.manse.dayPillar.hangul} · {analysis.manse.zodiacAnimalKo}띠
              </Text>
              <Text style={styles.sideWins}>{playerWins}승</Text>
            </View>
            <View style={styles.vsCenter}>
              <Text style={styles.vsText}>VS</Text>
              <Text style={styles.roundBadge}>
                {matchOver ? '경기 끝!' : `${rounds.length + 1}번째 판 / 3`}
              </Text>
            </View>
            <View style={styles.sideBox}>
              <Text style={styles.sideName}>{opponent.nickname}</Text>
              <Text style={styles.sideMeta}>
                {opponentAnalysis.manse.dayPillar.hangul} · {opponentAnalysis.manse.zodiacAnimalKo}띠
              </Text>
              <Text style={[styles.sideWins, { color: COLORS.primary }]}>{oppWins}승</Text>
            </View>
          </View>

          {matchOver && matchSummary && (
            <View style={styles.resultBanner}>
              <Text style={styles.resultTitle}>
                {matchSummary.winner === 'player'
                  ? '🎉 와아, 이겼어요! 멋진 눈치 싸움이었어요!'
                  : matchSummary.winner === 'opponent'
                    ? '🌷 아쉽게 졌어요 — 다음 판엔 상성을 노려봐요!'
                    : '🤝 사이좋게 비겼어요! (점수 변동 없음)'}
              </Text>
              {matchSummary.decidedByTiebreaker && (
                <Text style={styles.ruleSub}>
                  총합 파워 판정: 나 {matchSummary.playerTotalPower} vs 상대 {matchSummary.opponentTotalPower}
                </Text>
              )}
              {lastDelta !== null && (
                <Text style={styles.resultDelta}>
                  명예 점수 {lastDelta > 0 ? `+${lastDelta}` : lastDelta}점 반영 (현재 {myRating}점)
                </Text>
              )}
              <Pressable onPress={() => resetMatch()} style={styles.rematchBtn}>
                <RotateCcw size={15} color={COLORS.white} />
                <Text style={styles.rematchText}>한 판 더 하기</Text>
              </Pressable>
            </View>
          )}

          {rounds.length > 0 && (
            <View style={styles.logBox}>
              {rounds.map((r) => (
                <View key={r.round} style={styles.logItem}>
                  <Text style={styles.logHeader}>
                    {r.round}판 · {r.playerCard.nameKo} ({r.playerFinalPower}) vs {r.opponentCard.nameKo} ({r.opponentFinalPower})
                  </Text>
                  <Text style={styles.logComment}>{r.commentaryKo}</Text>
                </View>
              ))}
            </View>
          )}

          <Text style={styles.handHeading}>
            {matchOver ? '이번 판에 쓴 내 6장 카드' : '👇 낼 카드를 1장 톡 눌러주세요!'}
          </Text>
          <View style={styles.deckGrid}>
            {playerDeck.map((card) => (
              <BattleCardView
                key={card.id}
                card={card}
                disabled={matchOver || usedPlayerIds.includes(card.id)}
                onPress={() => handlePlayCard(card)}
              />
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.stack}>
          <Text style={styles.rankIntro}>
            다른 분들의 귀여운 수호령 카드를 구경하고, 바로 3판 카드 놀이를 신청해 보세요!
          </Text>
          {liveRanking.map((row, idx) => (
            <View key={row.id} style={[styles.rankCard, row.isMe && styles.rankCardMe]}>
              <View style={[styles.rankNumBox, idx === 0 && { backgroundColor: COLORS.bgTintButter }]}>
                <Text style={styles.rankNum}>{idx === 0 ? '👑' : idx + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rankName}>
                  {row.nickname} · <Text style={{ color: COLORS.primary }}>{row.rating}점</Text>
                </Text>
                <Text style={styles.rankSaju}>
                  {row.dayPillar} · {row.zodiac}띠 {row.mbti ? `· ${row.mbti}` : ''} ({row.wins}승 {row.losses}패)
                </Text>
                <Text style={styles.rankTitle}>{row.cardTitle}</Text>
              </View>
              {!row.isMe && row.rawPlayer && (
                <Pressable
                  onPress={() => {
                    resetMatch(row.rawPlayer!);
                    setTab('arena');
                  }}
                  style={styles.challengeBtn}
                >
                  <Text style={styles.challengeBtnText}>대결하기</Text>
                </Pressable>
              )}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 18, paddingBottom: 40, gap: 14 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  title: { color: COLORS.textPrimary, fontSize: FONT.xl, fontWeight: '900', marginTop: 2 },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.bgTintPink,
    borderWidth: 1.2,
    borderColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  ratingText: { color: COLORS.primary, fontSize: 13, fontWeight: '900' },
  tabRow: { flexDirection: 'row', gap: 9 },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    borderWidth: 1.4,
    borderColor: COLORS.goldMuted,
  },
  tabBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary, ...SHADOW.soft },
  tabText: { color: COLORS.textSecondary, fontSize: FONT.sm, fontWeight: '800' },
  tabTextActive: { color: COLORS.white },
  stack: { gap: 12 },
  ruleBanner: {
    backgroundColor: COLORS.bgTintMint,
    borderRadius: RADIUS.md,
    borderWidth: 1.2,
    borderColor: '#BBE4CF',
    padding: 13,
    gap: 5,
  },
  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ruleTitle: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800', flex: 1 },
  ruleSub: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '700', lineHeight: 17 },
  scoreboard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.goldBorder,
    padding: 15,
    ...SHADOW.soft,
  },
  sideBox: { flex: 1, alignItems: 'center', gap: 2 },
  sideName: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '900' },
  sideMeta: { color: COLORS.textSecondary, fontSize: 12 },
  sideWins: { color: COLORS.emerald, fontSize: 24, fontWeight: '900', marginTop: 2 },
  vsCenter: { alignItems: 'center', paddingHorizontal: 8 },
  vsText: { color: COLORS.primary, fontSize: 17, fontWeight: '900' },
  roundBadge: { color: COLORS.textMuted, fontSize: 11, fontWeight: '800', marginTop: 2 },
  resultBanner: {
    backgroundColor: COLORS.bgTintButter,
    borderRadius: RADIUS.md,
    borderWidth: 1.6,
    borderColor: COLORS.gold,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  resultTitle: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '900', textAlign: 'center' },
  resultDelta: { color: COLORS.primary, fontSize: 13, fontWeight: '800' },
  rematchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: RADIUS.pill,
  },
  rematchText: { color: COLORS.white, fontSize: 14, fontWeight: '900' },
  logBox: { gap: 7 },
  logItem: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.sm,
    borderLeftWidth: 3.5,
    borderLeftColor: COLORS.primary,
    padding: 11,
    gap: 3,
  },
  logHeader: { color: COLORS.primary, fontSize: 13, fontWeight: '800' },
  logComment: { color: COLORS.textPrimary, fontSize: 12, lineHeight: 18 },
  handHeading: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '900' },
  deckGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  rankIntro: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19 },
  rankCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.4,
    borderColor: COLORS.goldMuted,
    padding: 13,
    ...SHADOW.soft,
  },
  rankCardMe: { borderColor: COLORS.primary, backgroundColor: COLORS.bgTintPink },
  rankNumBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNum: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '900' },
  rankName: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '900' },
  rankSaju: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  rankTitle: { color: COLORS.primary, fontSize: 12, fontWeight: '700', marginTop: 1 },
  challengeBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
  },
  challengeBtnText: { color: COLORS.white, fontSize: 12, fontWeight: '900' },
});
