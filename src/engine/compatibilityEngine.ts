// Relationship-Aware Saju + Optional Dual-MBTI Compatibility Engine (v2)
// Fixes applied from cross-review:
// - Balanced MBTI score range (50–96) so mismatches can adjust both up and down
// - Non-fatalistic synergy labels ('역동적 자극' instead of '불꽃 대립')
// - Strict dual-MBTI activation check

import {
  BRANCH_CLASHES,
  BRANCH_SIX_COMBINATIONS,
  BRANCH_TRINES,
  BRANCH_WONJIN,
  ELEMENT_META,
  STEM_COMBINATIONS,
  type BranchHanja,
  type FiveElement,
  type StemHanja,
} from '../data/myeongriReference.ts';
import type { SajuAnalysis } from './sajuAnalyzer.ts';

export type RelationshipType = 'lover' | 'spouse' | 'friend' | 'coworker' | 'family' | 'partner';
export type MatchPurpose = 'friendship' | 'romance';

export const RELATIONSHIP_LABELS: Readonly<Record<RelationshipType, string>> = {
  lover: '연인 · 썸',
  spouse: '부부 · 평생 동반자',
  friend: '친구 · 친목',
  coworker: '직장 동료 · 상사/후배',
  family: '가족 · 부모/자녀',
  partner: '동업 · 비즈니스 파트너',
};

export interface CompatibilityPartnerInput {
  nickname: string;
  gender: 'male' | 'female' | 'other';
  mbti?: string | null;
  analysis: SajuAnalysis;
}

export interface CompatibilityReport {
  relationshipType: RelationshipType;
  relationshipLabel: string;
  sajuScore: number;
  mbtiHybridScore: number | null;
  finalScore: number;
  synergyTitle: string;
  summary: string;
  strengths: string[];
  cautions: string[];
  conversationTip: string;
  disclaimer: string;
}

function hasPair<T>(list: ReadonlyArray<readonly [T, T]>, a: T, b: T): boolean {
  return list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

function isBranchTrine(a: BranchHanja, b: BranchHanja): boolean {
  return BRANCH_TRINES.some(([x, y, z]) => {
    const set = [x, y, z];
    return a !== b && set.includes(a) && set.includes(b);
  });
}

function computeMbtiCompatibility(mbtiA: string, mbtiB: string, rel: RelationshipType): {
  score: number;
  note: string;
} {
  let score = 68;
  const sameE = mbtiA[0] === mbtiB[0];
  const sameN = mbtiA[1] === mbtiB[1];
  const sameT = mbtiA[2] === mbtiB[2];
  const sameJ = mbtiA[3] === mbtiB[3];

  // Shared N/S perception lens eases communication; opposite N/S requires deliberate translation
  score += sameN ? 11 : -8;

  if (rel === 'lover' || rel === 'spouse' || rel === 'partner') {
    score += !sameE ? 6 : 1;
    score += !sameJ ? 5 : -3;
    score += sameT ? 5 : -4;
  } else {
    score += sameE ? 5 : -2;
    score += sameT ? 6 : -4;
    score += sameJ ? 5 : -3;
  }

  const finalMbti = Math.max(50, Math.min(96, score));
  const note = `${mbtiA} × ${mbtiB} 교차 분석: ${
    sameN
      ? '세상을 바라보는 감각(N/S 축)이 통하고 있어 대화 몰입도가 높습니다.'
      : '현실 감각(S)과 상상 직관(N)이 서로의 사각지대를 메워주지만, 설명 방식의 차이를 배려하면 좋습니다.'
  } ${
    !sameE
      ? '외향과 내향의 리듬이 달라 초반 속도만 맞추면 균형이 잘 잡힙니다.'
      : '에너지 충전 방식이 비슷해 함께 있을 때 피로감이 적습니다.'
  }`;

  return { score: finalMbti, note };
}

export function analyzeCompatibility(
  self: CompatibilityPartnerInput,
  partner: CompatibilityPartnerInput,
  relationshipType: RelationshipType
): CompatibilityReport {
  const a = self.analysis;
  const b = partner.analysis;

  let sajuScore = 66;
  const strengths: string[] = [];
  const cautions: string[] = [];

  const dmA: StemHanja = a.manse.dayMaster.hanja;
  const dmB: StemHanja = b.manse.dayMaster.hanja;
  const elA: FiveElement = a.manse.dayMaster.element;
  const elB: FiveElement = b.manse.dayMaster.element;

  // 1. 천간합 / 상생 / 비화 / 상극
  const stemCombo = STEM_COMBINATIONS.find(
    ([x, y]) => (x === dmA && y === dmB) || (x === dmB && y === dmA)
  );
  if (stemCombo) {
    sajuScore += 14;
    strengths.push(
      `일간 천간합(${dmA}·${dmB} 합): 첫인상부터 서로 강하게 끌리며 자연스럽게 호흡이 맞물립니다.`
    );
  } else if (ELEMENT_META[elA].generates === elB || ELEMENT_META[elB].generates === elA) {
    sajuScore += 10;
    const giver = ELEMENT_META[elA].generates === elB ? self.nickname : partner.nickname;
    strengths.push(
      `일간 상생 흐름(${ELEMENT_META[elA].ko}↔${ELEMENT_META[elB].ko}): ${giver} 쪽에서 에너지를 자연스럽게 북돋아 주는 따뜻한 구조입니다.`
    );
  } else if (elA === elB) {
    sajuScore += 5;
    strengths.push(
      `동류 오행(${ELEMENT_META[elA].ko}): 말하지 않아도 결이 비슷해 ${RELATIONSHIP_LABELS[relationshipType]} 관계에서 동질감이 큽니다.`
    );
  } else {
    cautions.push(
      `일간 상극 긴장(${ELEMENT_META[elA].ko}×${ELEMENT_META[elB].ko}): 서로 주도권이나 기준이 다를 수 있으니 역할 경계를 미리 합의하면 좋습니다.`
    );
  }

  // 2. 일지 상호작용
  const dbA = a.manse.dayPillar.branch;
  const dbB = b.manse.dayPillar.branch;
  if (hasPair(BRANCH_SIX_COMBINATIONS, dbA, dbB)) {
    sajuScore += 11;
    strengths.push(`일지 육합(${dbA}·${dbB}): 일상의 리듬과 속마음의 온도가 부드럽게 맞닿아 있습니다.`);
  } else if (isBranchTrine(dbA, dbB)) {
    sajuScore += 8;
    strengths.push(`일지 삼합 기운(${dbA}·${dbB}): 같은 목표를 향할 때 시너지가 크게 증폭됩니다.`);
  }

  if (hasPair(BRANCH_CLASHES, dbA, dbB)) {
    sajuScore -= 7;
    cautions.push(
      `일지 육충(${dbA}·${dbB}): 감정 표현 속도와 생활 습관이 정반대로 튈 수 있어, 다툼 시 '20분 쿨다운' 규칙이 효과적입니다.`
    );
  } else if (hasPair(BRANCH_WONJIN, dbA, dbB)) {
    sajuScore -= 4;
    cautions.push(
      `일지 원진(${dbA}·${dbB}): 사소한 말투에 서운함이 쌓이기 쉬우므로, 추측 대신 직관적인 질문으로 확인하는 습관이 좋습니다.`
    );
  }

  // 3. 오행 보완
  const bHelpsA = b.elementsPct[a.supportElement] >= 22;
  const aHelpsB = a.elementsPct[b.supportElement] >= 22;
  if (bHelpsA && aHelpsB) {
    sajuScore += 10;
    strengths.push(
      `쌍방 오행 보완: ${self.nickname}님에게 필요한 ${ELEMENT_META[a.supportElement].ko}과 ${partner.nickname}님에게 필요한 ${ELEMENT_META[b.supportElement].ko}을 서로 채워주는 균형 조합입니다.`
    );
  } else if (bHelpsA || aHelpsB) {
    sajuScore += 5;
    strengths.push(
      `한쪽의 부족한 기운을 상대방이 자연스럽게 메워주어, 함께 있을 때 에너지가 안정됩니다.`
    );
  }

  // 4. 띠(연지) 조화
  const ybA = a.manse.yearPillar.branch;
  const ybB = b.manse.yearPillar.branch;
  if (hasPair(BRANCH_SIX_COMBINATIONS, ybA, ybB) || isBranchTrine(ybA, ybB)) {
    sajuScore += 5;
    strengths.push(
      `띠 조화(${a.manse.zodiacAnimalKo}띠 × ${b.manse.zodiacAnimalKo}띠): 외부 활동과 사회적 호흡이 경쾌하게 맞물립니다.`
    );
  }

  sajuScore = Math.max(42, Math.min(98, sajuScore));

  // 5. Optional Dual-MBTI Hybrid (STRICT: ONLY when BOTH provided valid MBTI)
  const validMbti = (m?: string | null): m is string => Boolean(m && /^[IE][NS][TF][JP]$/.test(m));
  let mbtiHybridScore: number | null = null;
  if (validMbti(self.mbti) && validMbti(partner.mbti)) {
    const mbtiRes = computeMbtiCompatibility(self.mbti, partner.mbti, relationshipType);
    mbtiHybridScore = mbtiRes.score;
    strengths.push(mbtiRes.note);
  }

  if (cautions.length === 0) {
    cautions.push(
      '큰 충돌은 없지만, 너무 편안해질수록 서로의 기대치를 생략하기 쉬우니 정기적으로 솔직한 피드백을 나누세요.'
    );
  }

  const finalScore =
    mbtiHybridScore !== null ? Math.round(sajuScore * 0.65 + mbtiHybridScore * 0.35) : sajuScore;

  const synergyTitle = `${a.manse.dayMaster.natureKo.split(' ').pop()}과(와) ${b.manse.dayMaster.natureKo.split(' ').pop()}의 ${
    finalScore >= 85 ? '황금 공명' : finalScore >= 72 ? '균형 교차' : '역동적 자극'
  }`;

  const relTipMap: Record<RelationshipType, string> = {
    lover: '감정이 뜨거울 때 결론 내리기보다, 산책이나 드라이브처럼 나란히 움직이며 대화할 때 오해가 가장 잘 풀립니다.',
    spouse: '생활의 역할(재무·집안일·휴식 시간)을 암묵적으로 두지 말고 명문화하면 두 카드의 장점이 2배로 살아납니다.',
    friend: '억지로 빈도를 맞추기보다, 서로의 취미나 프로젝트를 공유할 때 가장 오래가는 베스트 프렌드 구도입니다.',
    coworker: '업무 시작 전 완료 기준과 마감선만 명확히 맞추면 최고의 시너지를 내는 조합입니다.',
    family: '가까울수록 상대를 내 방식으로 바꾸려 하기 쉽습니다. 각자의 기질 차이를 인정할 때 집안 기운이 편안해집니다.',
    partner: '기획/확장 담당과 관리/실행 담당을 명확히 나눌수록 매출과 신뢰가 동시에 커지는 파트너십입니다.',
  };

  return {
    relationshipType,
    relationshipLabel: RELATIONSHIP_LABELS[relationshipType],
    sajuScore,
    mbtiHybridScore,
    finalScore,
    synergyTitle,
    summary: `${RELATIONSHIP_LABELS[relationshipType]} 기준으로 두 사람의 원국을 교차 분석한 결과, 사주 공명도 ${sajuScore}점${
      mbtiHybridScore !== null ? ` · MBTI 결합 ${mbtiHybridScore}점` : ''
    }으로 '${synergyTitle}' 형국입니다.`,
    strengths,
    cautions,
    conversationTip: relTipMap[relationshipType],
    disclaimer:
      '※ 본 궁합 및 매칭 결과는 명리학 상징과 성향 데이터를 바탕으로 한 재미용 콘텐츠입니다. 결과를 맹신하지 마시고 서로를 이해하는 즐거운 대화 소재로 활용해 주세요.',
  };
}
