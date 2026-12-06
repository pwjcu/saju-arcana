// Phase 2: Zero-Sum 300-Point 6-Card Saju/MBTI/Zodiac Strategic Battle Engine (v2)
// Fixes applied from cross-review:
// 1. Spreads rounding residual evenly across slots instead of dumping into slot 0
// 2. Diversifies Slot 0 skill (yin/yang) and Slot 1 element (user's Month Branch, not identical global year)
// 3. Makes `surge` genuinely usable in Round 2+ whenever `myWins <= oppWins`
// 4. Unpredictable weighted randomized AI card picker (no exploitable fixed 2-0 script)
// 5. True Best-of-3 match resolution with cumulative-power tiebreaker + real ELO rating (K=24, draw=0)

import {
  ELEMENT_META,
  TEN_GOD_VISUALS,
  type FiveElement,
  type TenGod,
} from '../data/myeongriReference.ts';
import type { BloodType, SajuAnalysis } from './sajuAnalyzer.ts';

export type BattleCardSlot =
  | 'day_master'
  | 'season_seun'
  | 'ten_god_shinsal'
  | 'zodiac'
  | 'mbti_tactic'
  | 'wildcard';

export type BattleSkillType =
  | 'pierce' // Ignores disadvantage penalty
  | 'shield' // +14 when opponent plays higher base power
  | 'steal' // +12 if opponent's card triggers a skill bonus
  | 'tempo' // +9 flat priority pressure
  | 'invert' // Reverses elemental disadvantage into 1.35x counter
  | 'surge'; // +14 in Round 2+ when tied or trailing

export interface BattleCard {
  id: string;
  slot: BattleCardSlot;
  slotLabelKo: string;
  nameKo: string;
  subtitleKo: string;
  element: FiveElement;
  basePower: number; // 6 cards ALWAYS sum to exactly 300
  skillType: BattleSkillType;
  skillLabelKo: string;
  skillDescKo: string;
}

export interface PlayerBattleIdentity {
  nickname: string;
  analysis: SajuAnalysis;
  mbti?: string | null;
  bloodType?: BloodType | null;
  nationality?: string;
}

export interface RoundOutcome {
  round: number;
  playerCard: BattleCard;
  opponentCard: BattleCard;
  playerFinalPower: number;
  opponentFinalPower: number;
  playerElementStatus: 'advantage' | 'disadvantage' | 'neutral' | 'inverted';
  opponentElementStatus: 'advantage' | 'disadvantage' | 'neutral' | 'inverted';
  winner: 'player' | 'opponent' | 'draw';
  commentaryKo: string;
}

export interface MatchSummary {
  winner: 'player' | 'opponent' | 'draw';
  decidedByTiebreaker: boolean;
  playerTotalPower: number;
  opponentTotalPower: number;
}

export const DECK_TOTAL_POWER = 300;
const MIN_CARD_POWER = 38;

function pickSkillByTenGod(tg: TenGod): { type: BattleSkillType; label: string; desc: string } {
  switch (tg) {
    case '편관':
    case '상관':
      return { type: 'pierce', label: '결단 관통', desc: '오행 불리 상성 페널티 무시' };
    case '정인':
    case '정관':
      return { type: 'shield', label: '철벽 수호', desc: '상대 기본 파워가 더 높으면 +14 방어 반격' };
    case '편재':
    case '겁재':
      return { type: 'steal', label: '기운 탈취', desc: '상대 스킬 발동 시 +12 역흡수' };
    case '식신':
    case '비견':
      return { type: 'tempo', label: '선공 가속', desc: '안정적인 +9 기선 제압 보너스' };
    case '편인':
      return { type: 'invert', label: '역발상 반전', desc: '오행 불리 상성을 오히려 1.35배 역공으로 전환' };
    default:
      return { type: 'surge', label: '후반 역전', desc: '2라운드 이후 동점·열세 시 +14 폭발 버프' };
  }
}

function pickSkillByMbti(mbti?: string | null): {
  title: string;
  element: FiveElement;
  type: BattleSkillType;
  label: string;
  desc: string;
} {
  if (!mbti || !/^[IE][NS][TF][JP]$/.test(mbti)) {
    return {
      title: '중립 전략가',
      element: 'earth',
      type: 'tempo',
      label: '균형 포석',
      desc: '안정적인 +9 전술 보너스',
    };
  }
  const t = mbti[2];
  const j = mbti[3];
  if (t === 'T' && j === 'J') {
    return {
      title: `${mbti} 전략 참모`,
      element: 'metal',
      type: 'pierce',
      label: '냉철 분석',
      desc: '상성 페널티를 무효화하고 정면 돌파',
    };
  }
  if (t === 'T' && j === 'P') {
    return {
      title: `${mbti} 변칙 전술가`,
      element: 'water',
      type: 'invert',
      label: '허점 역공',
      desc: '불리한 오행 상성을 1.35배 역전',
    };
  }
  if (t === 'F' && j === 'J') {
    return {
      title: `${mbti} 수호 조율자`,
      element: 'wood',
      type: 'shield',
      label: '결속 방패',
      desc: '강한 상대를 만나면 +14 수호 반격',
    };
  }
  return {
    title: `${mbti} 영감 촉매`,
    element: 'fire',
    type: 'surge',
    label: '직관 폭발',
    desc: '2라운드 이후 동점·열세 시 +14 역전 버프',
  };
}

function pickWildcardElement(bloodType?: BloodType | null, nationality = 'KR'): {
  name: string;
  element: FiveElement;
  skill: BattleSkillType;
  label: string;
  desc: string;
} {
  const bloodMap: Record<BloodType, { el: FiveElement; skill: BattleSkillType; label: string; desc: string }> = {
    A: { el: 'wood', skill: 'shield', label: '치밀한 대비', desc: '고파워 상대에게 +14 반격' },
    B: { el: 'fire', skill: 'surge', label: '자유 돌파', desc: '2라운드 이후 동점·열세 시 +14' },
    O: { el: 'earth', skill: 'tempo', label: '대담한 추진', desc: '안정적 +9 기선 제압' },
    AB: { el: 'water', skill: 'invert', label: '이중 반전', desc: '불리 상성을 1.35배 역공' },
  };
  const chosen = bloodType ? bloodMap[bloodType] : bloodMap.O;
  return {
    name: `${bloodType ? `${bloodType}형` : '유니버설'} · ${nationality} 조커`,
    element: chosen.el,
    skill: chosen.skill,
    label: chosen.label,
    desc: chosen.desc,
  };
}

/**
 * Generates a strictly balanced 6-card deck summing to EXACTLY 300 basePower
 * with residual distributed evenly across slots.
 */
export function buildBalancedBattleDeck(identity: PlayerBattleIdentity): BattleCard[] {
  const { analysis, mbti, bloodType, nationality = 'KR' } = identity;
  const { manse, dominantTenGod, arcanaStats } = analysis;

  const rawWeights = [
    55 + Math.round((arcanaStats.drive - 70) * 0.22),
    51 + Math.round((arcanaStats.aura - 70) * 0.2),
    54 + Math.round((arcanaStats.resilience - 70) * 0.22),
    48 + Math.round((arcanaStats.structure - 70) * 0.18),
    47 + (mbti ? 3 : 0),
    45,
  ];

  const rawSum = rawWeights.reduce((a, b) => a + b, 0);
  const normalized = rawWeights.map((w) => Math.max(MIN_CARD_POWER, Math.round((w / rawSum) * DECK_TOTAL_POWER)));
  let diff = DECK_TOTAL_POWER - normalized.reduce((a, b) => a + b, 0);

  // Spread rounding residual 1 point at a time across slots (preserves archetype & floor)
  let cursor = 0;
  while (diff !== 0) {
    if (diff > 0) {
      normalized[cursor] += 1;
      diff -= 1;
    } else if (normalized[cursor] > MIN_CARD_POWER) {
      normalized[cursor] -= 1;
      diff += 1;
    }
    cursor = (cursor + 1) % normalized.length;
  }

  const tgSkill = pickSkillByTenGod(dominantTenGod);
  const mbtiSpec = pickSkillByMbti(mbti);
  const wildSpec = pickWildcardElement(bloodType, nationality);
  const dmIsYang = manse.dayMaster.yinYang === 'yang';

  return [
    {
      id: 'slot-day-master',
      slot: 'day_master',
      slotLabelKo: '일간 아바타',
      nameKo: `${manse.dayMaster.hanja} · ${manse.dayMaster.avatarTitleKo}`,
      subtitleKo: `${ELEMENT_META[manse.dayMaster.element].ko}(${ELEMENT_META[manse.dayMaster.element].hanja}) 본질`,
      element: manse.dayMaster.element,
      basePower: normalized[0],
      skillType: dmIsYang ? 'tempo' : 'shield',
      skillLabelKo: dmIsYang ? '양기 선공' : '음기 수호',
      skillDescKo: dmIsYang ? '안정적인 +9 선공 압박' : '상대 기본 파워가 높으면 +14 반격',
    },
    {
      id: 'slot-season-seun',
      slot: 'season_seun',
      slotLabelKo: `월령 · ${manse.seunYear} 세운`,
      nameKo: `${manse.monthPillar.label} × ${manse.seunPillar.label}`,
      subtitleKo: `${ELEMENT_META[manse.monthPillar.branchMeta.element].ko} 계절 전장`,
      element: manse.monthPillar.branchMeta.element, // Personalized per user's birth season!
      basePower: normalized[1],
      skillType: 'surge',
      skillLabelKo: '세운 공명',
      skillDescKo: '2라운드 이후 동점·열세 시 +14 역전 버프',
    },
    {
      id: 'slot-tengod',
      slot: 'ten_god_shinsal',
      slotLabelKo: '핵심 십성·살',
      nameKo: `${TEN_GOD_VISUALS[dominantTenGod].ko}`,
      subtitleKo: analysis.shinsalList[0] ?? TEN_GOD_VISUALS[dominantTenGod].archetypeKo,
      element: analysis.strongestElement,
      basePower: normalized[2],
      skillType: tgSkill.type,
      skillLabelKo: tgSkill.label,
      skillDescKo: tgSkill.desc,
    },
    {
      id: 'slot-zodiac',
      slot: 'zodiac',
      slotLabelKo: '12지신 수호수',
      nameKo: `${manse.zodiacAnimalKo}띠 수호령`,
      subtitleKo: `${manse.yearPillar.label} 뿌리`,
      element: manse.yearPillar.branchMeta.element,
      basePower: normalized[3],
      skillType: 'shield',
      skillLabelKo: '수호 방벽',
      skillDescKo: '상대 기본 파워가 더 높으면 +14 반격',
    },
    {
      id: 'slot-mbti',
      slot: 'mbti_tactic',
      slotLabelKo: 'MBTI 전술',
      nameKo: mbtiSpec.title,
      subtitleKo: mbti ? '심리전 패시브' : '기본 전략 패시브',
      element: mbtiSpec.element,
      basePower: normalized[4],
      skillType: mbtiSpec.type,
      skillLabelKo: mbtiSpec.label,
      skillDescKo: mbtiSpec.desc,
    },
    {
      id: 'slot-wildcard',
      slot: 'wildcard',
      slotLabelKo: '와일드카드',
      nameKo: wildSpec.name,
      subtitleKo: `${manse.birthSummary.slice(0, 4)}년생 세대 감각`,
      element: wildSpec.element,
      basePower: normalized[5],
      skillType: wildSpec.skill,
      skillLabelKo: wildSpec.label,
      skillDescKo: wildSpec.desc,
    },
  ];
}

function evaluateSidePower(
  round: number,
  myCard: BattleCard,
  oppCard: BattleCard,
  myWins: number,
  oppWins: number
): { power: number; status: 'advantage' | 'disadvantage' | 'neutral' | 'inverted'; bonusTriggered: boolean } {
  const iCounterOpp = ELEMENT_META[myCard.element].controls === oppCard.element;
  const oppCountersMe = ELEMENT_META[oppCard.element].controls === myCard.element;

  let mult = 1.0;
  let status: 'advantage' | 'disadvantage' | 'neutral' | 'inverted' = 'neutral';

  if (iCounterOpp) {
    mult = 1.5;
    status = 'advantage';
  } else if (oppCountersMe) {
    if (myCard.skillType === 'invert') {
      mult = 1.35;
      status = 'inverted';
    } else if (myCard.skillType === 'pierce') {
      mult = 1.0;
      status = 'neutral';
    } else {
      mult = 0.75;
      status = 'disadvantage';
    }
  }

  let power = Math.round(myCard.basePower * mult);
  let bonusTriggered = status === 'inverted' || (oppCountersMe && myCard.skillType === 'pierce');

  if (myCard.skillType === 'tempo') {
    power += 9;
    bonusTriggered = true;
  } else if (myCard.skillType === 'shield' && oppCard.basePower > myCard.basePower) {
    power += 14;
    bonusTriggered = true;
  } else if (myCard.skillType === 'surge' && round >= 2 && myWins <= oppWins) {
    power += 14;
    bonusTriggered = true;
  }

  return { power, status, bonusTriggered };
}

export function resolveBattleRound(
  round: number,
  playerCard: BattleCard,
  opponentCard: BattleCard,
  playerWinsSoFar: number,
  opponentWinsSoFar: number
): RoundOutcome {
  const pEval = evaluateSidePower(round, playerCard, opponentCard, playerWinsSoFar, opponentWinsSoFar);
  const oEval = evaluateSidePower(round, opponentCard, playerCard, opponentWinsSoFar, playerWinsSoFar);

  let playerFinalPower = pEval.power;
  let opponentFinalPower = oEval.power;

  if (playerCard.skillType === 'steal' && oEval.bonusTriggered) {
    playerFinalPower += 12;
  }
  if (opponentCard.skillType === 'steal' && pEval.bonusTriggered) {
    opponentFinalPower += 12;
  }

  let winner: 'player' | 'opponent' | 'draw' = 'draw';
  if (playerFinalPower > opponentFinalPower) winner = 'player';
  else if (opponentFinalPower > playerFinalPower) winner = 'opponent';

  const pElKo = ELEMENT_META[playerCard.element].ko;
  const oElKo = ELEMENT_META[opponentCard.element].ko;

  let commentaryKo = `${pElKo}(${playerFinalPower}) vs ${oElKo}(${opponentFinalPower}) 정면 충돌! `;
  if (pEval.status === 'advantage') {
    commentaryKo += `${pElKo}극${oElKo} 1.5배 상극이 적중했습니다!`;
  } else if (pEval.status === 'inverted') {
    commentaryKo += `'${playerCard.skillLabelKo}' 스킬로 불리한 상성을 1.35배 역공으로 뒤집었습니다!`;
  } else if (oEval.status === 'advantage') {
    commentaryKo += `상대의 ${oElKo}극${pElKo} 상극에 기습당했습니다.`;
  } else if (winner === 'player') {
    commentaryKo += `치밀한 수싸움으로 ${playerCard.nameKo}이(가) 라운드를 제압했습니다.`;
  } else if (winner === 'opponent') {
    commentaryKo += `상대의 ${opponentCard.nameKo}이(가) 근소하게 앞섰습니다.`;
  } else {
    commentaryKo += `완벽한 호각지세로 무승부가 선언되었습니다!`;
  }

  return {
    round,
    playerCard,
    opponentCard,
    playerFinalPower,
    opponentFinalPower,
    playerElementStatus: pEval.status,
    opponentElementStatus: oEval.status,
    winner,
    commentaryKo,
  };
}

/**
 * Resolves overall Best-of-3 match winner strictly:
 * - First to 2 wins takes the match immediately.
 * - If after 3 rounds neither reached 2 wins (e.g. 1-0-2 or 1-1-1), tiebreak by cumulative total power!
 */
export function resolveMatchWinner(rounds: readonly RoundOutcome[]): MatchSummary {
  const pWins = rounds.filter((r) => r.winner === 'player').length;
  const oWins = rounds.filter((r) => r.winner === 'opponent').length;
  const playerTotalPower = rounds.reduce((s, r) => s + r.playerFinalPower, 0);
  const opponentTotalPower = rounds.reduce((s, r) => s + r.opponentFinalPower, 0);

  if (pWins >= 2) {
    return { winner: 'player', decidedByTiebreaker: false, playerTotalPower, opponentTotalPower };
  }
  if (oWins >= 2) {
    return { winner: 'opponent', decidedByTiebreaker: false, playerTotalPower, opponentTotalPower };
  }
  if (pWins !== oWins) {
    return {
      winner: pWins > oWins ? 'player' : 'opponent',
      decidedByTiebreaker: true,
      playerTotalPower,
      opponentTotalPower,
    };
  }
  if (playerTotalPower !== opponentTotalPower) {
    return {
      winner: playerTotalPower > opponentTotalPower ? 'player' : 'opponent',
      decidedByTiebreaker: true,
      playerTotalPower,
      opponentTotalPower,
    };
  }
  return { winner: 'draw', decidedByTiebreaker: true, playerTotalPower, opponentTotalPower };
}

/**
 * Unpredictable weighted-random AI card selector (prevents fixed-script 2-0 farming).
 */
export function pickOpponentCard(
  remainingOpponentCards: BattleCard[],
  round: number,
  rng: () => number = Math.random
): BattleCard {
  const weights = remainingOpponentCards.map((card) => {
    let w = card.basePower;
    if (round >= 2 && card.skillType === 'surge') w += 20;
    if (round === 1 && card.skillType === 'tempo') w += 12;
    return Math.max(10, w);
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let pick = rng() * total;
  for (let i = 0; i < remainingOpponentCards.length; i++) {
    pick -= weights[i];
    if (pick <= 0) return remainingOpponentCards[i];
  }
  return remainingOpponentCards[remainingOpponentCards.length - 1];
}

/**
 * True ELO rating delta (K = 24). Draw yields 0 RP when equal, never farming +6 RP!
 */
export function computeEloDelta(
  myRating: number,
  opponentRating: number,
  result: 'player' | 'opponent' | 'draw',
  kFactor = 24
): number {
  const expected = 1 / (1 + Math.pow(10, (opponentRating - myRating) / 400));
  const actual = result === 'player' ? 1 : result === 'draw' ? 0.5 : 0;
  if (result === 'draw') return 0; // Explicit anti-farming rule on draws
  return Math.round(kFactor * (actual - expected));
}
