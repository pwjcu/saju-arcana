// Deterministic Saju Feature Extractor, Authentic Samhap Shinsal Detector,
// MBTI Cross-Insight, Career Recommendation, and Interactive Feng Shui Scorer (v2).

import {
  ELEMENT_META,
  STEM_BY_HANJA,
  TEN_GOD_VISUALS,
  getTenGod,
  type BranchHanja,
  type FiveElement,
  type StemHanja,
  type TenGod,
} from '../data/myeongriReference.ts';
import {
  JEOKCHEONSU_BY_STEM,
  getGongmangBranches,
  getJohuGuidance,
  getTwelveUnseong,
  type JeokcheonsuInsight,
  type UnseongMeta,
} from '../data/deepMyeongriData.ts';
import type { DaeunCycle, ManseResult, Pillar } from './manseEngine.ts';

export type BloodType = 'A' | 'B' | 'O' | 'AB';

export interface ElementsPct {
  wood: number;
  fire: number;
  earth: number;
  metal: number;
  water: number;
}

export interface ArcanaStats {
  drive: number;
  resilience: number;
  aura: number;
  structure: number;
}

export interface SymbolExplanation {
  part: string;
  meaning: string;
  isLockedPreview?: boolean;
}

export interface CareerInsight {
  headline: string;
  archetypeRole: string;
  recommendedFields: string[];
  wealthStyle: string;
  cautionTip: string;
}

export interface FengShuiProfile {
  supportElement: FiveElement;
  cautionElement: FiveElement;
  luckyColors: readonly string[];
  luckyDirection: string;
  luckyItems: readonly string[];
  avoidItems: readonly string[];
  luckyRegions: readonly string[];
  summary: string;
}

export interface FengShuiSelection {
  outfitColorElement: FiveElement;
  directionElement: FiveElement;
  itemElement: FiveElement;
  regionElement: FiveElement;
}

export interface FengShuiScoreResult {
  score: number;
  grade: '최상 조화' | '안정 보완' | '중립 균형' | '기운 과열/충돌';
  feedback: string;
}

export interface DeepSajuReading {
  cuteSpiritNameKo: string;
  dayUnseong: UnseongMeta;
  monthUnseong: UnseongMeta;
  gongmangBranches: readonly [BranchHanja, BranchHanja];
  gongmangNoteKo: string;
  jeokcheonsu: JeokcheonsuInsight;
  johuGuidanceKo: string;
  currentDaeun: DaeunCycle | null;
  currentDaeunNoteKo: string;
}

export interface SajuAnalysis {
  manse: ManseResult;
  elementsPct: ElementsPct;
  strongestElement: FiveElement;
  weakestElement: FiveElement;
  supportElement: FiveElement;
  dominantTenGod: TenGod;
  tenGodCounts: Record<TenGod, number>;
  shinsalList: string[];
  rarityPct: number;
  cardCode: string;
  titleKo: string;
  titleEn: string;
  oneLiner: string;
  arcanaStats: ArcanaStats;
  symbols: SymbolExplanation[];
  seunOutlookKo: string;
  mbtiBridgeKo: string | null;
  deepReading: DeepSajuReading;
  career: CareerInsight;
  fengShui: FengShuiProfile;
}

const SEASON_KO: Readonly<Record<'spring' | 'summer' | 'autumn' | 'winter', string>> = {
  spring: '봄',
  summer: '여름',
  autumn: '가을',
  winter: '겨울',
};

const SEASON_HANJA: Readonly<Record<'spring' | 'summer' | 'autumn' | 'winter', string>> = {
  spring: '春',
  summer: '夏',
  autumn: '秋',
  winter: '冬',
};

// Authentic Samhap (삼합국) lookup for 도화 / 역마 / 화개 (anchored on Year or Day branch)
// 申子辰 -> 도화 酉 / 역마 寅 / 화개 辰
// 寅午戌 -> 도화 卯 / 역마 申 / 화개 戌
// 巳酉丑 -> 도화 午 / 역마 亥 / 화개 丑
// 亥卯未 -> 도화 子 / 역마 巳 / 화개 未
const SAMHAP_SHINSAL_MAP: Readonly<
  Record<BranchHanja, { dohwa: BranchHanja; yeokma: BranchHanja; hwagae: BranchHanja }>
> = {
  申: { dohwa: '酉', yeokma: '寅', hwagae: '辰' },
  子: { dohwa: '酉', yeokma: '寅', hwagae: '辰' },
  辰: { dohwa: '酉', yeokma: '寅', hwagae: '辰' },
  寅: { dohwa: '卯', yeokma: '申', hwagae: '戌' },
  午: { dohwa: '卯', yeokma: '申', hwagae: '戌' },
  戌: { dohwa: '卯', yeokma: '申', hwagae: '戌' },
  巳: { dohwa: '午', yeokma: '亥', hwagae: '丑' },
  酉: { dohwa: '午', yeokma: '亥', hwagae: '丑' },
  丑: { dohwa: '午', yeokma: '亥', hwagae: '丑' },
  亥: { dohwa: '子', yeokma: '巳', hwagae: '未' },
  卯: { dohwa: '子', yeokma: '巳', hwagae: '未' },
  未: { dohwa: '子', yeokma: '巳', hwagae: '未' },
};

export function detectShinsal(manse: ManseResult): string[] {
  const found = new Set<string>();
  const pillars: Pillar[] = [manse.yearPillar, manse.monthPillar, manse.dayPillar];
  if (manse.hourPillar) pillars.push(manse.hourPillar);

  const branches = pillars.map((p) => p.branch);
  const stems = pillars.map((p) => p.stem);
  const dm = manse.dayMaster.hanja;

  // Authentic Samhap check anchored on Year Branch & Day Branch against other branches
  const anchors: BranchHanja[] = [manse.yearPillar.branch, manse.dayPillar.branch];
  for (const anchor of anchors) {
    const rule = SAMHAP_SHINSAL_MAP[anchor];
    if (branches.includes(rule.dohwa)) found.add('도화살');
    if (branches.includes(rule.yeokma)) found.add('역마살');
    if (branches.includes(rule.hwagae)) found.add('화개살');
  }

  // 양인 (양일간 전용 — 조견표 58항)
  const yanginMap: Partial<Record<StemHanja, BranchHanja>> = {
    甲: '卯',
    丙: '午',
    戊: '午',
    庚: '酉',
    壬: '子',
  };
  if (yanginMap[dm] && branches.includes(yanginMap[dm]!)) found.add('양인살');

  // 천을귀인 (조견표 58항)
  const gwiinMap: Record<StemHanja, readonly BranchHanja[]> = {
    甲: ['丑', '未'],
    戊: ['丑', '未'],
    庚: ['丑', '未'],
    乙: ['子', '申'],
    己: ['子', '申'],
    丙: ['亥', '酉'],
    丁: ['亥', '酉'],
    辛: ['寅', '午'],
    壬: ['卯', '巳'],
    癸: ['卯', '巳'],
  };
  if (branches.some((b) => gwiinMap[dm].includes(b))) found.add('천을귀인');

  // 괴강 (일주 기준 — 광의 포함 庚辰·庚戌·壬辰·壬戌·戊戌)
  const goegang = ['庚辰', '庚戌', '壬辰', '壬戌', '戊戌'];
  if (goegang.includes(manse.dayPillar.label)) found.add('괴강살');

  // 백호 (기둥 간지 기준 — 조견표 59항)
  const baekho = ['甲辰', '乙未', '丙戌', '丁丑', '戊辰', '壬戌', '癸丑'];
  if (pillars.some((p) => baekho.includes(p.label))) found.add('백호살');

  // 현침 (甲·辛·卯·午·申·未 중 2개 이상 — 조견표 60항)
  const hyeonchimSet = new Set<string>(['甲', '辛', '卯', '午', '申', '未']);
  const hyeonCount = [...stems, ...branches].filter((c) => hyeonchimSet.has(c)).length;
  if (hyeonCount >= 2) found.add('현침살');

  return Array.from(found);
}

function buildMbtiBridge(manse: ManseResult, dominantTenGod: TenGod, mbti?: string | null): string | null {
  if (!mbti || !/^[IE][NS][TF][JP]$/.test(mbti)) return null;
  const dm = manse.dayMaster;
  const isIntrovert = mbti[0] === 'I';
  const isIntuitive = mbti[1] === 'N';
  const isThinking = mbti[2] === 'T';
  const isJudging = mbti[3] === 'J';

  const energyLine =
    dm.yinYang === 'yang' && isIntrovert
      ? `겉은 차분한 ${mbti}이지만, 내면의 사주 일간(${dm.hanja}·양)에는 뜨거운 확장 에너지가 숨어 있는 '외유내강 반전형'입니다.`
      : dm.yinYang === 'yin' && !isIntrovert
        ? `사교적인 ${mbti}의 활력 뒤에, 섬세하고 깊은 ${dm.hanja}(음)의 내면 레이더가 작동하는 입체적 매력의 소유자입니다.`
        : `${mbti}의 인지 방식과 ${dm.hanja}(${dm.natureKo})의 타고난 기질이 같은 방향으로 정렬되어 추진 속도가 빠릅니다.`;

  const tacticLine = `${isIntuitive ? '직관(N)' : '현실 감각(S)'}과 ${isThinking ? '냉철한 기준(T)' : '깊은 공감(F)'}이 ${TEN_GOD_VISUALS[dominantTenGod].ko} 기운과 결합해, ${isJudging ? '체계적인 완결성' : '상황에 맞춘 기민한 돌파력'}으로 발휘됩니다.`;

  return `${energyLine} ${tacticLine}`;
}

export function analyzeSaju(manse: ManseResult, mbti?: string | null): SajuAnalysis {
  const pillars: Pillar[] = [manse.yearPillar, manse.monthPillar, manse.dayPillar];
  if (manse.hourPillar) pillars.push(manse.hourPillar);

  // 1. Weighted Five-Element distribution (Month branch carries seasonal authority 1.8x)
  const rawWeights: Record<FiveElement, number> = {
    wood: 0,
    fire: 0,
    earth: 0,
    metal: 0,
    water: 0,
  };

  pillars.forEach((p, idx) => {
    const isMonth = idx === 1;
    rawWeights[p.stemMeta.element] += 1.0;
    rawWeights[p.branchMeta.element] += isMonth ? 1.8 : 1.1;
    p.branchMeta.hiddenStems.forEach((hs, hIdx) => {
      rawWeights[STEM_BY_HANJA[hs].element] += hIdx === 0 ? 0.45 : 0.2;
    });
  });

  const totalW = Object.values(rawWeights).reduce((a, b) => a + b, 0) || 1;
  const elementsPct: ElementsPct = {
    wood: Math.round((rawWeights.wood / totalW) * 100),
    fire: Math.round((rawWeights.fire / totalW) * 100),
    earth: Math.round((rawWeights.earth / totalW) * 100),
    metal: Math.round((rawWeights.metal / totalW) * 100),
    water: Math.round((rawWeights.water / totalW) * 100),
  };
  const pctSum =
    elementsPct.wood + elementsPct.fire + elementsPct.earth + elementsPct.metal + elementsPct.water;
  const maxKey = (Object.keys(elementsPct) as FiveElement[]).reduce((a, b) =>
    elementsPct[a] >= elementsPct[b] ? a : b
  );
  elementsPct[maxKey] += 100 - pctSum;

  const sortedElements = (Object.keys(elementsPct) as FiveElement[]).sort(
    (a, b) => elementsPct[b] - elementsPct[a]
  );
  const strongestElement = sortedElements[0];
  const weakestElement = sortedElements[sortedElements.length - 1];

  const monthMeta = manse.monthPillar.branchMeta;
  let supportElement: FiveElement = weakestElement;
  if (monthMeta.temperature === 'cold' && elementsPct.fire < 22) {
    supportElement = 'fire';
  } else if (monthMeta.temperature === 'hot' && elementsPct.water < 22) {
    supportElement = 'water';
  }

  // 2. Ten Gods count with deterministic Month-Branch tie-breaker (fixes 비견 insertion-order bias)
  const tenGodCounts: Record<TenGod, number> = {
    비견: 0,
    겁재: 0,
    식신: 0,
    상관: 0,
    편재: 0,
    정재: 0,
    편관: 0,
    정관: 0,
    편인: 0,
    정인: 0,
  };

  pillars.forEach((p, idx) => {
    const isMonth = idx === 1;
    if (idx !== 2) {
      const tgStem = getTenGod(manse.dayMaster.hanja, p.stem);
      tenGodCounts[tgStem] += 1.0;
    }
    const mainHidden = p.branchMeta.hiddenStems[0];
    const tgBranch = getTenGod(manse.dayMaster.hanja, mainHidden);
    tenGodCounts[tgBranch] += isMonth ? 1.6 : 1.0;
  });

  const monthMainTenGod = getTenGod(manse.dayMaster.hanja, manse.monthPillar.branchMeta.hiddenStems[0]);
  const dayBranchTenGod = getTenGod(manse.dayMaster.hanja, manse.dayPillar.branchMeta.hiddenStems[0]);

  const dominantTenGod = (Object.keys(tenGodCounts) as TenGod[]).reduce((best, cur) => {
    if (tenGodCounts[cur] > tenGodCounts[best]) return cur;
    if (tenGodCounts[cur] === tenGodCounts[best]) {
      if (cur === monthMainTenGod) return cur;
      if (best !== monthMainTenGod && cur === dayBranchTenGod) return cur;
    }
    return best;
  });

  const shinsalList = detectShinsal(manse);

  // 3. Formula-based Profile Rarity Index (clearly labeled as 조합 희소 지수, not census claim)
  const spread = elementsPct[strongestElement] - elementsPct[weakestElement];
  const rarityIndex = Math.max(
    1.2,
    Math.min(12.5, Number((9.8 - spread * 0.11 - shinsalList.length * 0.65).toFixed(1)))
  );

  // 4. Card Naming (Cute Storybook Guardian Archetype + Easy Korean)
  const dm = manse.dayMaster;
  const tgSpec = TEN_GOD_VISUALS[dominantTenGod];
  const seasonKo = SEASON_KO[monthMeta.season];
  const seasonHanja = SEASON_HANJA[monthMeta.season];
  const jeokcheonsu = JEOKCHEONSU_BY_STEM[dm.hanja];
  const titleKo = `${seasonKo} ${jeokcheonsu.cuteSpiritNameKo}`;
  const titleEn = `THE ${tgSpec.archetypeEn} OF ${dm.avatarTitleEn.split(' ').pop()}`;
  const cardCode = `ARCANA ${dm.hanja}-${seasonHanja} · ${manse.seunYear}`;

  // 4.5 Deep Classical Reading (12-Unseong, Gongmang, Jeokcheonsu, Johu, Current Daeun)
  const dayUnseong = getTwelveUnseong(dm.hanja, manse.dayPillar.branch);
  const monthUnseong = getTwelveUnseong(dm.hanja, manse.monthPillar.branch);
  const gongmangBranches = getGongmangBranches(manse.dayPillar.stem, manse.dayPillar.branch);
  const presentBranches = pillars.map((p) => p.branch);
  const hitGongmang = gongmangBranches.filter((gb) => presentBranches.includes(gb));
  const gongmangNoteKo =
    hitGongmang.length > 0
      ? `내 사주 속 공망(${gongmangBranches.join('·')}) 중 '${hitGongmang.join(', ')}' 자리가 비어 있어, 오히려 고정관념을 벗어나 예술·영감·힐링 분야에서 특별한 재능이 열려요.`
      : `공망(${gongmangBranches.join('·')})이 원국에 비어 있지 않아 현실감이 탄탄하고, 마음먹은 일을 착실히 손에 쥐는 실속형 구조예요.`;
  const johuGuidanceKo = getJohuGuidance(dm.hanja, manse.monthPillar.branch);
  const currentDaeun = manse.daeunCycles.find((c) => c.isCurrent) ?? manse.daeunCycles[0] ?? null;
  const currentDaeunNoteKo = currentDaeun
    ? `지금 지나고 있는 10년 대운은 ${currentDaeun.startAge}~${currentDaeun.endAge}세 '${currentDaeun.pillar.label}(${currentDaeun.pillar.hangul})' 시기예요. ${ELEMENT_META[currentDaeun.pillar.stemMeta.element].ko}(${ELEMENT_META[currentDaeun.pillar.stemMeta.element].hanja})의 ${TEN_GOD_VISUALS[getTenGod(dm.hanja, currentDaeun.pillar.stem)].ko} 기운이 큰 무대를 열어주고 있어요.`
    : '10년 대운의 흐름이 차분히 이어지고 있어요.';

  const deepReading: DeepSajuReading = {
    cuteSpiritNameKo: jeokcheonsu.cuteSpiritNameKo,
    dayUnseong,
    monthUnseong,
    gongmangBranches,
    gongmangNoteKo,
    jeokcheonsu,
    johuGuidanceKo,
    currentDaeun,
    currentDaeunNoteKo,
  };

  // 5. Four Arcana Stats
  const clampStat = (n: number) => Math.max(42, Math.min(97, Math.round(n)));
  const arcanaStats: ArcanaStats = {
    drive: clampStat(54 + (tenGodCounts.편관 + tenGodCounts.상관 + tenGodCounts.겁재) * 9 + elementsPct.fire * 0.35),
    resilience: clampStat(52 + (tenGodCounts.편관 + tenGodCounts.정인 + tenGodCounts.비견) * 8 + elementsPct.earth * 0.45),
    aura: clampStat(55 + (tenGodCounts.식신 + tenGodCounts.편인) * 8 + shinsalList.length * 6 + elementsPct.water * 0.3),
    structure: clampStat(50 + (tenGodCounts.정관 + tenGodCounts.정재 + tenGodCounts.편재) * 9 + elementsPct.metal * 0.4),
  };

  // 6. Seun Narrative
  const seunEl = ELEMENT_META[manse.seunPillar.stemMeta.element];
  const seunTenGod = getTenGod(dm.hanja, manse.seunPillar.stem);
  const seunOutlookKo = `${manse.seunYear}년(${manse.seunPillar.label}·${manse.seunZodiacKo}띠 해)은 바깥에서 ${seunEl.ko}(${seunEl.hanja})의 ${TEN_GOD_VISUALS[seunTenGod].ko} 기운이 밀려드는 해입니다. 올해 배경에 깃든 ${seunEl.ko} 기운을 활용하면 ${TEN_GOD_VISUALS[seunTenGod].strengthKo}이(가) 크게 열립니다.`;

  // 7. 4 Card Symbols
  const symbols: SymbolExplanation[] = [
    {
      part: `중앙 영체 · ${dm.hanja}(${dm.hangul}${ELEMENT_META[dm.element].ko})`,
      meaning: `${dm.natureKo}의 본질을 지녔으며, 핵심 키워드는 '${dm.keywords.join(' · ')}'입니다.`,
      isLockedPreview: false,
    },
    {
      part: `대지와 기후 · ${manse.monthPillar.branchMeta.envKo}`,
      meaning: `${seasonKo}의 ${monthMeta.temperature === 'cold' ? '서늘한' : monthMeta.temperature === 'hot' ? '뜨거운' : '온화한'} 기운 위에 ${ELEMENT_META[strongestElement].ko}(${elementsPct[strongestElement]}%)이 중심을 잡고, ${manse.zodiacAnimalKo}띠 수호 문양이 뿌리를 지킵니다.`,
      isLockedPreview: false,
    },
    {
      part: `빛과 그림자 · ${tgSpec.ko}${shinsalList.length ? ` + ${shinsalList.slice(0, 2).join(', ')}` : ''}`,
      meaning: `강점으로는 '${tgSpec.strengthKo}'이(가) 무기가 되며, 과열될 때는 '${tgSpec.shadowKo}'을(를) 경계해야 합니다.`,
      isLockedPreview: true,
    },
    {
      part: `올해 세운(${manse.seunYear} ${manse.seunPillar.label}) 돌파 전략`,
      meaning: seunOutlookKo,
      isLockedPreview: true,
    },
  ];

  const oneLiner = `${seasonKo}에 태어난 ${jeokcheonsu.cuteSpiritNameKo} · ${dayUnseong.easyKeyword}과 ${tgSpec.ko}의 반짝이는 매력을 품었어요`;

  // 8. Career DLC Insight
  const careerByTenGod: Record<TenGod, { role: string; fields: string[]; wealth: string }> = {
    편관: {
      role: '위기 해결사 · 전략 리더',
      fields: ['프로덕트/프로젝트 총괄', '보안·위기관리·법무', '스타트업 창업·투자', '전문직/메디컬'],
      wealth: '안정 월급보다 책임과 난이도가 높은 프로젝트에서 큰 보상이 터지는 구조',
    },
    정관: {
      role: '질서 설계자 · 조직 핵심 매니저',
      fields: ['대기업 전략/기획', '공공·금융·컨설팅', '브랜드 운영 총괄', '인사·거버넌스'],
      wealth: '신뢰와 직급이 쌓일수록 자산이 우상향하는 정통 축적형',
    },
    식신: {
      role: '콘텐츠 장인 · 브랜드 크리에이터',
      fields: ['디자인·영상·콘텐츠 제작', 'F&B·라이프스타일 브랜드', '교육·연구·R&D', 'UX 설계'],
      wealth: '내 취향과 전문성이 팬덤·IP로 전환될 때 꾸준히 수익이 쌓이는 구조',
    },
    상관: {
      role: '트렌드 파괴자 · 크리에이티브 디렉터',
      fields: ['마케팅·바이럴 기획', '미디어·엔터·크리에이터', '신사업/AI 서비스 기획', '강연·세일즈'],
      wealth: '대중의 주목도와 임팩트가 곧 현금흐름으로 연결되는 폭발형',
    },
    편재: {
      role: '시장 개척자 · 딜메이커',
      fields: ['비즈니스 개발(BD)·영업', '커머스·무역·유통', '부동산/금융 트레이딩', '연쇄 창업'],
      wealth: '자금 회전과 네트워크 확장에서 큰 수익을 만드는 확장형',
    },
    정재: {
      role: '자산 설계가 · 운영 최적화 전문가',
      fields: ['재무·회계·자산운용', '데이터 분석·운영(Ops)', '프랜차이즈·구독형 사업', '품질 관리'],
      wealth: '누수 없는 시스템과 반복 수익(MRR)을 구축할 때 가장 빛나는 안정형',
    },
    편인: {
      role: '인사이트 설계자 · 딥테크/기획자',
      fields: ['AI·소프트웨어 아키텍처', '심리·브랜딩·스토리텔링', '리서치·독립 컨설팅', '예술/게임 기획'],
      wealth: '남들이 못 보는 틈새 시장과 독점적 노하우에서 고부가가치를 창출하는 구조',
    },
    정인: {
      role: '지식 큐레이터 · 멘토/기획자',
      fields: ['교육·에듀테크·출판', 'HRD·조직문화', '라이선스/지식재산 사업', '연구·기획'],
      wealth: '자격·평판·문서 자산이 장기적인 수익 파이프라인이 되는 구조',
    },
    비견: {
      role: '독립 스페셜리스트 · 1인 브랜드',
      fields: ['프리랜서/1인 스튜디오', '전문 기술 엔지니어', '스포츠·피트니스·코칭', '독립 커머스'],
      wealth: '남의 틀보다 내 이름을 걸고 주도권을 쥘 때 수익 효율이 극대화되는 구조',
    },
    겁재: {
      role: '승부사 · 커뮤니티/팀 빌더',
      fields: ['경쟁 세일즈·에이전시', '커뮤니티/소셜 앱 창업', '이벤트·프로모션', '투자·중개'],
      wealth: '강한 추진력과 동업·협업의 판을 키우되 수익 배분 규칙을 문서화해야 크게 버는 구조',
    },
  };

  const cInfo = careerByTenGod[dominantTenGod];
  const career: CareerInsight = {
    headline: `${dm.natureKo} × ${tgSpec.ko}형 커리어 설계`,
    archetypeRole: cInfo.role,
    recommendedFields: cInfo.fields,
    wealthStyle: cInfo.wealth,
    cautionTip: `${ELEMENT_META[supportElement].ko}(${ELEMENT_META[supportElement].hanja}) 성향의 동료나 환경을 곁에 두면 장기 번아웃을 막고 성취 속도가 2배 빨라집니다.`,
  };

  const supMeta = ELEMENT_META[supportElement];
  const cauMeta = ELEMENT_META[strongestElement];
  const fengShui: FengShuiProfile = {
    supportElement,
    cautionElement: strongestElement,
    luckyColors: supMeta.fengShuiColors,
    luckyDirection: supMeta.fengShuiDirection,
    luckyItems: supMeta.fengShuiItems,
    avoidItems: cauMeta.fengShuiItems,
    luckyRegions: supMeta.fengShuiRegions,
    summary: `현재 원국은 ${cauMeta.ko}(${elementsPct[strongestElement]}%) 기운이 강하므로, 일상에 ${supMeta.ko}(${supMeta.hanja})의 색감·방위·오브제를 더할 때 기운의 균형 점수가 가장 높아집니다.`,
  };

  return {
    manse,
    elementsPct,
    strongestElement,
    weakestElement,
    supportElement,
    dominantTenGod,
    tenGodCounts,
    shinsalList,
    rarityPct: rarityIndex,
    cardCode,
    titleKo,
    titleEn,
    oneLiner,
    arcanaStats,
    symbols,
    seunOutlookKo,
    mbtiBridgeKo: buildMbtiBridge(manse, dominantTenGod, mbti),
    deepReading,
    career,
    fengShui,
  };
}

export function scoreFengShuiSelection(
  profile: FengShuiProfile,
  selection: FengShuiSelection
): FengShuiScoreResult {
  const picks: FiveElement[] = [
    selection.outfitColorElement,
    selection.directionElement,
    selection.itemElement,
    selection.regionElement,
  ];

  let score = 58;
  for (const el of picks) {
    if (el === profile.supportElement) {
      score += 10;
    } else if (ELEMENT_META[el].generates === profile.supportElement) {
      score += 6;
    } else if (el === profile.cautionElement) {
      score -= 6;
    } else if (ELEMENT_META[el].controls === profile.supportElement) {
      score -= 4;
    } else {
      score += 2;
    }
  }

  const finalScore = Math.max(25, Math.min(99, score));
  const supName = ELEMENT_META[profile.supportElement].ko;
  const cauName = ELEMENT_META[profile.cautionElement].ko;

  if (finalScore >= 85) {
    return {
      score: finalScore,
      grade: '최상 조화',
      feedback: `완벽한 개운 조합입니다! 부족한 ${supName}의 기운이 스타일과 공간 전반에 자연스럽게 스며들어 에너지 흐름이 매끄럽습니다.`,
    };
  }
  if (finalScore >= 70) {
    return {
      score: finalScore,
      grade: '안정 보완',
      feedback: `균형이 아주 좋습니다. 여기에 ${supName} 계열 소품이나 컬러를 1개만 더 매치하면 90점대 최상 조화에 도달합니다.`,
    };
  }
  if (finalScore >= 52) {
    return {
      score: finalScore,
      grade: '중립 균형',
      feedback: `무난한 조합이지만 ${cauName} 기운이 다소 겹칩니다. 옷 색이나 방위 중 하나를 ${supName} 쪽으로 바꿔보세요.`,
    };
  }
  return {
    score: finalScore,
    grade: '기운 과열/충돌',
    feedback: `이미 강한 ${cauName} 기운을 외부 환경에서도 과하게 키우고 있습니다. ${ELEMENT_META[profile.supportElement].fengShuiColors[0]} 포인트로 열기/편중을 식혀주세요.`,
  };
}
