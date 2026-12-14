// Deep Classical Myeongrihak Reference Data
// Grounded in 명리학_이론_조견표_범용_배포본.md (Sections 7-8, 26, 31-32, 43-53, 61)
// Paired with warm, easy-to-read Korean translations for women & 40-60+ audiences.

import {
  BRANCHES,
  BRANCH_BY_HANJA,
  STEM_BY_HANJA,
  type BranchHanja,
  type StemHanja,
} from './myeongriReference.ts';

export type UnseongName =
  | '장생'
  | '목욕'
  | '관대'
  | '건록'
  | '제왕'
  | '쇠'
  | '병'
  | '사'
  | '묘'
  | '절'
  | '태'
  | '양';

export const UNSEONG_SEQUENCE: readonly UnseongName[] = [
  '장생',
  '목욕',
  '관대',
  '건록',
  '제왕',
  '쇠',
  '병',
  '사',
  '묘',
  '절',
  '태',
  '양',
];

export interface UnseongMeta {
  name: UnseongName;
  hanja: string;
  energyGroup: '상승·성장' | '안정·전성' | '성숙·깊이' | '잠재·전환';
  easyKeyword: string;
  warmDescKo: string;
}

export const UNSEONG_META: Readonly<Record<UnseongName, UnseongMeta>> = {
  장생: {
    name: '장생',
    hanja: '長生',
    energyGroup: '상승·성장',
    easyKeyword: '새싹 같은 시작운',
    warmDescKo: '새로운 일을 시작할 때 주변의 도움과 행운이 자연스럽게 따라오는 생기 넘치는 기운이에요.',
  },
  목욕: {
    name: '목욕',
    hanja: '沐浴',
    energyGroup: '상승·성장',
    easyKeyword: '반짝이는 매력·도화운',
    warmDescKo: '사람들의 시선을 끄는 사랑스러운 매력과 예술적 감수성이 풍부해, 꾸미고 표현할수록 빛나요.',
  },
  관대: {
    name: '관대',
    hanja: '冠帶',
    energyGroup: '상승·성장',
    easyKeyword: '당당한 자립·성장운',
    warmDescKo: '어른으로 첫발을 내딛듯 자존감과 추진력이 힘차게 뻗어 나가는 시기예요.',
  },
  건록: {
    name: '건록',
    hanja: '建祿',
    energyGroup: '안정·전성',
    easyKeyword: '탄탄한 복록·자수성가',
    warmDescKo: '내 힘으로 든든한 터전을 일구고 꾸준히 복이 쌓이는 가장 안정적인 복록의 기운이에요.',
  },
  제왕: {
    name: '제왕',
    hanja: '帝旺',
    energyGroup: '안정·전성',
    easyKeyword: '최고조 카리스마·주도권',
    warmDescKo: '에너지가 절정에 달해 주변을 이끄는 힘이 강해요. 부드러운 여유를 더하면 완벽해요.',
  },
  쇠: {
    name: '쇠',
    hanja: '衰',
    energyGroup: '성숙·깊이',
    easyKeyword: '지혜로운 원숙미',
    warmDescKo: '무리하지 않고 상황을 차분히 읽는 노련함과 포근한 배려심이 돋보이는 기운이에요.',
  },
  병: {
    name: '병',
    hanja: '病',
    energyGroup: '성숙·깊이',
    easyKeyword: '섬세한 감성·배려',
    warmDescKo: '남들이 놓치는 작은 감정까지 알아채는 따뜻한 공감력과 상상력이 뛰어나요.',
  },
  사: {
    name: '사',
    hanja: '死',
    energyGroup: '성숙·깊이',
    easyKeyword: '깊은 집중·장인정신',
    warmDescKo: '한 가지에 몰입해 깊은 통찰을 끌어내는 힘이 강해 전문 분야에서 크게 인정받아요.',
  },
  묘: {
    name: '묘',
    hanja: '墓',
    energyGroup: '잠재·전환',
    easyKeyword: '알뜰한 저장·보물창고',
    warmDescKo: '재물과 지혜를 차곡차곡 모아두는 보물창고 같은 기운이라 실속이 아주 탄탄해요.',
  },
  절: {
    name: '절',
    hanja: '絕',
    energyGroup: '잠재·전환',
    easyKeyword: '새 판을 여는 반전운',
    warmDescKo: '낡은 흐름을 과감히 정리하고 전혀 새로운 기회의 문을 여는 놀라운 전환력이에요.',
  },
  태: {
    name: '태',
    hanja: '胎',
    energyGroup: '잠재·전환',
    easyKeyword: '무한한 가능성의 씨앗',
    warmDescKo: '호기심과 아이디어가 샘솟아, 늘 새로운 꿈을 품고 젊게 살아가는 에너지를 지녔어요.',
  },
  양: {
    name: '양',
    hanja: '養',
    energyGroup: '잠재·전환',
    easyKeyword: '따뜻한 보살핌·인덕',
    warmDescKo: '주변의 사랑과 보살핌을 받으며 편안하게 성장하고, 가족과 인연의 복이 깊어요.',
  },
};

// Starting branch index (0=子..11=亥) for 장생(長生) of each Heavenly Stem
const JANGSAENG_START_BRANCH: Readonly<Record<StemHanja, number>> = {
  甲: 11, // 亥
  乙: 6, // 午 (reverse)
  丙: 2, // 寅
  丁: 9, // 酉 (reverse)
  戊: 2, // 寅
  己: 9, // 酉 (reverse)
  庚: 5, // 巳
  辛: 0, // 子 (reverse)
  壬: 8, // 申
  癸: 3, // 卯 (reverse)
};

/**
 * Computes classical 12-Unseong (십이운성) for a Day Master on a given Earthly Branch.
 */
export function getTwelveUnseong(dayMaster: StemHanja, branch: BranchHanja): UnseongMeta {
  const isYang = STEM_BY_HANJA[dayMaster].yinYang === 'yang';
  const startIdx = JANGSAENG_START_BRANCH[dayMaster];
  const branchIdx = BRANCH_BY_HANJA[branch].index;
  const offset = isYang
    ? ((branchIdx - startIdx) + 12) % 12
    : ((startIdx - branchIdx) + 12) % 12;
  return UNSEONG_META[UNSEONG_SEQUENCE[offset]];
}

/**
 * Computes classical 60-Gapja Gongmang (공망 — two empty branches of the day's 10-day Xun).
 * Section 61: 甲子旬→戌亥, 甲戌旬→申酉, 甲申旬→午未, 甲午旬→辰巳, 甲辰旬→寅卯, 甲寅旬→子丑
 */
export function getGongmangBranches(dayStem: StemHanja, dayBranch: BranchHanja): readonly [BranchHanja, BranchHanja] {
  const stemIdx = STEM_BY_HANJA[dayStem].index;
  const branchIdx = BRANCH_BY_HANJA[dayBranch].index;
  // Find starting branch of the Xun (when stem was 甲=0)
  const xunStartBranch = ((branchIdx - stemIdx) + 12) % 12;
  const gm1 = BRANCHES[(xunStartBranch + 10) % 12].hanja;
  const gm2 = BRANCHES[(xunStartBranch + 11) % 12].hanja;
  return [gm1, gm2];
}

// 『적천수』 천간장 원문 + 따뜻한 현대 감성 풀이 (Section 31-32)
export interface JeokcheonsuInsight {
  classicQuote: string;
  warmMeaningKo: string;
  cuteSpiritNameKo: string;
  cuteSpiritVisualEn: string;
}

export const JEOKCHEONSU_BY_STEM: Readonly<Record<StemHanja, JeokcheonsuInsight>> = {
  甲: {
    classicQuote: '甲木參天，脫胎要火。地潤天和，植立千古。',
    warmMeaningKo:
      '하늘을 향해 곧게 자라는 큰 나무처럼 든든한 기둥 같은 분이에요. 따뜻한 온기와 촉촉한 배려가 더해지면 오래도록 흔들리지 않고 큰 그늘이 되어 줍니다.',
    cuteSpiritNameKo: '새싹 왕관 숲요정',
    cuteSpiritVisualEn:
      'an adorable chibi forest spirit wearing a leafy sprout crown and cozy mossy cloak, holding a tiny glowing acorn lantern',
  },
  乙: {
    classicQuote: '乙木雖柔，刲羊解牛。藤蘿繫甲，可春可秋。',
    warmMeaningKo:
      '부드러운 들꽃과 덩굴처럼 보이지만 사실 누구보다 끈기 있고 유연해요. 좋은 인연과 손을 잡으면 봄에도 가을에도 예쁘게 꽃을 피워내는 사랑스러운 생명력이에요.',
    cuteSpiritNameKo: '들꽃 리본 정령',
    cuteSpiritVisualEn:
      'a sweet pastel fairy-tale blossom sprite wrapped in soft ribbon vines and tiny cherry flowers, smiling gently',
  },
  丙: {
    classicQuote: '丙火猛烈，欺霜侮雪。土眾成慈，水猖顯節。',
    warmMeaningKo:
      '서리와 눈도 녹여버리는 환한 태양 같은 분이에요! 존재만으로도 주변을 밝히고, 포용력 있는 사람들과 어울릴수록 따뜻하고 다정한 매력이 배가 됩니다.',
    cuteSpiritNameKo: '햇살 망토 아기태양',
    cuteSpiritVisualEn:
      'a cheerful cozy little sun spirit with rosy cheeks, fluffy warm golden flame hair, and a soft peach cape radiating gentle sunbeams',
  },
  丁: {
    classicQuote: '丁火柔中，內性昭融。旺而不烈，衰而不窮。',
    warmMeaningKo:
      '어둠 속을 은은하게 비추는 촛불과 별빛처럼 겉은 부드럽지만 속마음은 아주 따뜻하고 단단해요. 쉽게 꺼지지 않는 깊은 정성과 세심함이 가장 큰 복이에요.',
    cuteSpiritNameKo: '별빛 초롱 수호령',
    cuteSpiritVisualEn:
      'a gentle storybook little lantern spirit hugging a warm glowing candle-star, surrounded by floating golden fireflies',
  },
  戊: {
    classicQuote: '戊土固重，既中且正。水潤物生，火燥物病。',
    warmMeaningKo:
      '믿음직한 큰 산처럼 한 번 마음을 주면 끝까지 지켜주는 듬직한 분이에요. 너무 메마르지 않게 여유와 촉촉한 휴식을 챙길 때 가장 건강하고 풍요로워집니다.',
    cuteSpiritNameKo: '포근한 꽃동산 곰요정',
    cuteSpiritVisualEn:
      'a huggable cozy little mountain spirit resembling a round pastel bear-sprite wearing a flower-dotted mossy pebble hat',
  },
  己: {
    classicQuote: '己土卑濕，中正蓄藏。不愁木盛，不畏水狂。',
    warmMeaningKo:
      '씨앗을 품어 꽃을 피우는 비옥한 정원 같은 분이에요. 어떤 상황도 차분히 품어내는 넓은 마음과 야무진 살림·관리 감각이 삶에 복을 불러옵니다.',
    cuteSpiritNameKo: '꽃화분 정원 요정',
    cuteSpiritVisualEn:
      'a cute little garden keeper spirit holding a pastel celadon teacup with tiny blooming sprouts and warm honey-cream scarf',
  },
  庚: {
    classicQuote: '庚金帶煞，剛健為最。得水而清，得火而銳。',
    warmMeaningKo:
      '의리가 깊고 맺고 끊음이 분명한 보석 원석 같은 분이에요. 따뜻한 칭찬과 맑은 휴식을 만나면 거친 면이 둥글게 다듬어져 아주 멋지게 빛납니다.',
    cuteSpiritNameKo: '은빛 방패 꼬마기사',
    cuteSpiritVisualEn:
      'an adorable chibi silver-star knight spirit with round sparkling eyes, wearing a pastel pearl-silver beret and holding a cute star-tipped wand',
  },
  辛: {
    classicQuote: '辛金軟弱，溫潤而清。畏土之疊，樂水之盈。',
    warmMeaningKo:
      '섬세하고 맑게 세공된 진주와 보석 같은 분이에요. 깔끔하고 예쁜 환경을 좋아하며, 맑은 물처럼 시원한 대화와 따뜻한 응원을 받을 때 매력이 활짝 피어나요.',
    cuteSpiritNameKo: '진주 구슬 눈꽃요정',
    cuteSpiritVisualEn:
      'a dainty fairy-tale pearl spirit adorned with pastel crystal bows and tiny shimmering dewdrop jewels, beaming softly',
  },
  壬: {
    classicQuote: '壬水通河，能洩金氣。剛中之德，周流不滯。',
    warmMeaningKo:
      '시원하게 흐르는 넓은 강과 바다처럼 스케일이 크고 지혜로운 분이에요. 한 곳에 고여 있기보다 여행·배움·새로운 만남으로 흐를수록 행운이 커집니다.',
    cuteSpiritNameKo: '구름 파도 고래요정',
    cuteSpiritVisualEn:
      'a whimsical pastel ocean-cloud spirit riding a tiny fluffy sky-blue whale amidst sparkling moonlight ripples',
  },
  癸: {
    classicQuote: '癸水至弱，達於天津。得龍而運，功化斯神。',
    warmMeaningKo:
      '고요한 새벽 이슬과 포근한 안개처럼 섬세하지만 은하수까지 닿는 깊은 직관을 지녔어요. 마음의 온기를 잃지 않으면 작은 정성이 큰 기적으로 돌아옵니다.',
    cuteSpiritNameKo: '몽글 안개 구름요정',
    cuteSpiritVisualEn:
      'an irresistibly cute translucent pastel sky-blue mist cloud spirit with rosy cheeks, floating gently above a tiny mossy stone pond warmed by cozy golden embers',
  },
};

/**
 * 『궁통보감』 기반 계절별 조후(기후 균형) 따뜻한 생활 처방
 */
export function getJohuGuidance(dayMaster: StemHanja, monthBranch: BranchHanja): string {
  const b = BRANCH_BY_HANJA[monthBranch];
  const dm = STEM_BY_HANJA[dayMaster];

  if (b.season === 'winter') {
    return `추운 겨울(${b.hangul}월)에 태어난 ${dm.hangul} 기운이라, 마음과 공간에 '따뜻한 불빛·햇살·온기'를 가까이 두는 것이 궁통보감에서 꼽는 최고의 개운 비결이에요.`;
  }
  if (b.season === 'summer') {
    return `뜨거운 여름(${b.hangul}월)에 태어난 ${dm.hangul} 기운이라, 열기를 식혀주는 '시원한 물가·충분한 수분·차분한 휴식 시간'을 챙길 때 운의 흐름이 훨씬 매끄러워져요.`;
  }
  if (b.season === 'spring') {
    return `생기가 돋아나는 봄(${b.hangul}월)에 태어난 ${dm.hangul} 기운이에요. 적당한 햇살과 맑은 이슬처럼, 무리하지 않는 규칙적인 생활 리듬이 복을 키워줍니다.`;
  }
  return `결실의 가을(${b.hangul}월)에 태어난 ${dm.hangul} 기운이에요. 서늘한 기운을 감싸줄 따뜻한 대화와 정돈된 목표가 재물과 인연운을 단단하게 묶어줍니다.`;
}
