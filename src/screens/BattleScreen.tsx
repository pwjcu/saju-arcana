import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RotateCcw, Shield, Swords, Trophy } from 'lucide-react-native';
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
import { COLORS, RADIUS } from '../theme/tokens.ts';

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

  // Combine user + seeded rankers into sorted live leaderboard
  const liveRanking = useMemo(() => {
    const entries = [
      ...leaderboard.map((p) => {
        const a = analyzeSaju(calculateManse(p.birth, selectedYear), p.mbti);
        return {
          id: p.id,
          isMe: false,
          nickname: p.nickname,
          dayPillar: a.manse.dayPillar.label,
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
        dayPillar: analysis.manse.dayPillar.label,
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
          <Text style={styles.eyebrow}>ARCANA MINDGAME ARENA</Text>
          <Text style={styles.title}>6장 카드 배틀 · 랭킹</Text>
        </View>
        <View style={styles.ratingBadge}>
          <Trophy size={13} color={COLORS.gold} />
          <Text style={styles.ratingText}>{myRating} RP</Text>
        </View>
      </View>

      {/* Arena vs Ranking Switch */}
      <View style={styles.tabRow}>
        <Pressable
          onPress={() => setTab('arena')}
          style={[styles.tabBtn, tab === 'arena' && styles.tabBtnActive]}
        >
          <Swords size={14} color={tab === 'arena' ? COLORS.bg : COLORS.textSecondary} />
          <Text style={[styles.tabText, tab === 'arena' && styles.tabTextActive]}>
            3라운드 심리전
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('ranking')}
          style={[styles.tabBtn, tab === 'ranking' && styles.tabBtnActive]}
        >
          <Trophy size={14} color={tab === 'ranking' ? COLORS.bg : COLORS.textSecondary} />
          <Text style={[styles.tabText, tab === 'ranking' && styles.tabTextActive]}>
            주간 랭킹 · 사주 구경
          </Text>
        </Pressable>
      </View>

      {tab === 'arena' ? (
        <View style={styles.stack}>
          {/* Zero-Sum Balance + Five Element Counter Guide */}
          <View style={styles.ruleBanner}>
            <View style={styles.ruleRow}>
              <Shield size={13} color={COLORS.emerald} />
              <Text style={styles.ruleTitle}>
                공정 밸런스: 양측 6장 덱 총합 {DECK_TOTAL_POWER}점 동일 (순수 수싸움)
              </Text>
            </View>
            <Text style={styles.ruleSub}>
              상극 ×1.5배: 木(목) → 土(토) → 水(수) → 火(화) → 金(금) → 木(목)
            </Text>
          </View>

          {/* Scoreboard */}
          <View style={styles.scoreboard}>
            <View style={styles.sideBox}>
              <Text style={styles.sideName}>{profile.nickname}</Text>
              <Text style={styles.sideMeta}>
                {analysis.manse.dayPillar.label} · {analysis.manse.zodiacAnimalKo}띠
              </Text>
              <Text style={styles.sideWins}>{playerWins}승</Text>
            </View>
            <View style={styles.vsCenter}>
              <Text style={styles.vsText}>VS</Text>
              <Text style={styles.roundBadge}>
                {matchOver ? '경기 종료' : `ROUND ${rounds.length + 1} / 3`}
              </Text>
            </View>
            <View style={styles.sideBox}>
              <Text style={styles.sideName}>{opponent.nickname}</Text>
              <Text style={styles.sideMeta}>
                {opponentAnalysis.manse.dayPillar.label} · {opponentAnalysis.manse.zodiacAnimalKo}띠
              </Text>
              <Text style={[styles.sideWins, { color: COLORS.crimson }]}>{oppWins}승</Text>
            </View>
          </View>

          {/* Match Over Banner */}
          {matchOver && matchSummary && (
            <View style={styles.resultBanner}>
              <Text style={styles.resultTitle}>
                {matchSummary.winner === 'player'
                  ? '🏆 승리! 치밀한 수싸움으로 제압했습니다'
                  : matchSummary.winner === 'opponent'
                    ? '⚔️ 아쉽게 패배했습니다 — 상성을 다시 읽어보세요'
                    : '🤝 치열한 무승부! (레이팅 변동 없음)'}
              </Text>
              {matchSummary.decidedByTiebreaker && (
                <Text style={styles.ruleSub}>
                  누적 파워 판정: 나 {matchSummary.playerTotalPower} vs 상대 {matchSummary.opponentTotalPower}
                </Text>
              )}
              {lastDelta !== null && (
                <Text style={styles.resultDelta}>
                  ELO 랭킹 {lastDelta > 0 ? `+${lastDelta}` : lastDelta} RP 반영 (현재 {myRating} RP)
                </Text>
              )}
              <Pressable onPress={() => resetMatch()} style={styles.rematchBtn}>
                <RotateCcw size={14} color={COLORS.bg} />
                <Text style={styles.rematchText}>재대결 시작하기</Text>
              </Pressable>
            </View>
          )}

          {/* Round History Log */}
          {rounds.length > 0 && (
            <View style={styles.logBox}>
              {rounds.map((r) => (
                <View key={r.round} style={styles.logItem}>
                  <Text style={styles.logHeader}>
                    R{r.round} · {r.playerCard.nameKo} ({r.playerFinalPower}) vs {r.opponentCard.nameKo} ({r.opponentFinalPower})
                  </Text>
                  <Text style={styles.logComment}>{r.commentaryKo}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Player's 6-Card Balanced Hand */}
          <Text style={styles.handHeading}>
            {matchOver ? '이번 경기 나의 6장 덱' : '출전할 카드를 1장 선택하세요 (동시 공개)'}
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
            랭커들의 사주 일주·띠·MBTI 카드를 구경하고 바로 3라운드 대결을 신청할 수 있습니다.
          </Text>
          {liveRanking.map((row, idx) => (
            <View key={row.id} style={[styles.rankCard, row.isMe && styles.rankCardMe]}>
              <View style={styles.rankNumBox}>
                <Text style={styles.rankNum}>{idx + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rankName}>
                  {row.nickname} · <Text style={{ color: COLORS.goldSoft }}>{row.rating} RP</Text>
                </Text>
                <Text style={styles.rankSaju}>
                  {row.dayPillar}일주 · {row.zodiac}띠 {row.mbti ? `· ${row.mbti}` : ''} ({row.wins}승 {row.losses}패)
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
                  <Text style={styles.challengeBtnText}>도전</Text>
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
  content: { padding: 18, paddingBottom: 36, gap: 14 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { color: COLORS.gold, fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  title: { color: COLORS.textPrimary, fontSize: 21, fontWeight: '900', marginTop: 2 },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(226,184,87,0.16)',
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  ratingText: { color: COLORS.goldSoft, fontSize: 12, fontWeight: '900' },
  tabRow: { flexDirection: 'row', gap: 8 },
  tabBtn: {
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
  tabBtnActive: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  tabText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '800' },
  tabTextActive: { color: COLORS.bg },
  stack: { gap: 12 },
  ruleBanner: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
    padding: 12,
    gap: 4,
  },
  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ruleTitle: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '800' },
  ruleSub: { color: COLORS.goldSoft, fontSize: 11, fontWeight: '600' },
  scoreboard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    padding: 14,
  },
  sideBox: { flex: 1, alignItems: 'center', gap: 2 },
  sideName: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  sideMeta: { color: COLORS.textMuted, fontSize: 11 },
  sideWins: { color: COLORS.emerald, fontSize: 22, fontWeight: '900', marginTop: 2 },
  vsCenter: { alignItems: 'center', paddingHorizontal: 8 },
  vsText: { color: COLORS.gold, fontSize: 16, fontWeight: '900' },
  roundBadge: { color: COLORS.textMuted, fontSize: 10, fontWeight: '700', marginTop: 2 },
  resultBanner: {
    backgroundColor: 'rgba(226,184,87,0.14)',
    borderRadius: RADIUS.md,
    borderWidth: 1.2,
    borderColor: COLORS.gold,
    padding: 14,
    alignItems: 'center',
    gap: 8,
  },
  resultTitle: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800', textAlign: 'center' },
  resultDelta: { color: COLORS.goldSoft, fontSize: 12, fontWeight: '700' },
  rematchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.gold,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
  },
  rematchText: { color: COLORS.bg, fontSize: 12, fontWeight: '900' },
  logBox: { gap: 6 },
  logItem: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.sm,
    borderLeftWidth: 2.5,
    borderLeftColor: COLORS.gold,
    padding: 10,
    gap: 3,
  },
  logHeader: { color: COLORS.goldSoft, fontSize: 12, fontWeight: '800' },
  logComment: { color: COLORS.textSecondary, fontSize: 11, lineHeight: 16 },
  handHeading: { color: COLORS.goldSoft, fontSize: 12, fontWeight: '800' },
  deckGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  rankIntro: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17 },
  rankCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
    padding: 12,
  },
  rankCardMe: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(226,184,87,0.1)',
  },
  rankNumBox: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNum: { color: COLORS.goldSoft, fontSize: 14, fontWeight: '900' },
  rankName: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  rankSaju: { color: COLORS.textMuted, fontSize: 11, marginTop: 2 },
  rankTitle: { color: COLORS.textSecondary, fontSize: 11, marginTop: 1 },
  challengeBtn: {
    backgroundColor: COLORS.gold,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  challengeBtnText: { color: COLORS.bg, fontSize: 12, fontWeight: '900' },
});
