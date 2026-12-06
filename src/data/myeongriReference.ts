// Authoritative Myeongrihak Reference Tables
// Derived directly from user's 명리학_이론_조견표_범용_배포본.md (Sections 2, 3, 4, 5, 9, 10, 12-21, 27, 58-62)

export type FiveElement = 'wood' | 'fire' | 'earth' | 'metal' | 'water';
export type YinYang = 'yang' | 'yin';

export type StemHanja = '甲' | '乙' | '丙' | '丁' | '戊' | '己' | '庚' | '辛' | '壬' | '癸';
export type BranchHanja = '子' | '丑' | '寅' | '卯' | '辰' | '巳' | '午' | '未' | '申' | '酉' | '戌' | '亥';

export type TenGod =
  | '비견'
  | '겁재'
  | '식신'
  | '상관'
  | '편재'
  | '정재'
  | '편관'
  | '정관'
  | '편인'
  | '정인';

export interface StemMeta {
  index: number;
  hanja: StemHanja;
  hangul: string;
  element: FiveElement;
  yinYang: YinYang;
  natureKo: string;
  keywords: readonly [string, string, string];
  avatarTitleKo: string;
  avatarTitleEn: string;
  avatarVisualEn: string;
  cornerMotifEn: string;
}

export interface BranchMeta {
  index: number;
  hanja: BranchHanja;
  hangul: string;
  element: FiveElement;
  yinYang: YinYang;
  season: 'spring' | 'summer' | 'autumn' | 'winter';
  temperature: 'cold' | 'cool' | 'warm' | 'hot';
  humidity: 'wet' | 'neutral' | 'dry';
  hiddenStems: readonly StemHanja[]; // [정기, 중기?, 여기?] — index 0 is 정기
  envKo: string;
  envVisualEn: string;
  zodiacKo: string;
  zodiacEn: string;
  zodiacMotifEn: string;
}

export const STEMS: readonly StemMeta[] = [
  {
    index: 0,
    hanja: '甲',
    hangul: '갑',
    element: 'wood',
    yinYang: 'yang',
    natureKo: '하늘을 찌르는 거목',
    keywords: ['주도', '확장', '보호'],
    avatarTitleKo: '거목의 수호자',
    avatarTitleEn: 'THE ANCIENT SOVEREIGN',
    avatarVisualEn:
      'a towering noble forest guardian formed of living ancient bark, emerald moss, and golden glowing sap veins reaching upward like a world tree',
    cornerMotifEn: 'ancient golden oak branches and sprouting leaves',
  },
  {
    index: 1,
    hanja: '乙',
    hangul: '을',
    element: 'wood',
    yinYang: 'yin',
    natureKo: '유연한 덩굴과 들꽃',
    keywords: ['유연', '적응', '감수성'],
    avatarTitleKo: '덩굴의 정령',
    avatarTitleEn: 'THE VINE WEAVER',
    avatarVisualEn:
      'a graceful agile spirit woven from luminous emerald vines, wild blossoms, and woven silver roots that bend without breaking',
    cornerMotifEn: 'intertwined blooming vines and delicate wild blossoms',
  },
  {
    index: 2,
    hanja: '丙',
    hangul: '병',
    element: 'fire',
    yinYang: 'yang',
    natureKo: '타오르는 태양과 화염',
    keywords: ['밝음', '열정', '관용'],
    avatarTitleKo: '태양의 화신',
    avatarTitleEn: 'THE SOLAR CROWN',
    avatarVisualEn:
      'a radiant celestial incarnate wreathed in roaring solar flares, molten amber robes, and a halo of blazing golden sunbeams',
    cornerMotifEn: 'blazing golden sun with radiant flame rays',
  },
  {
    index: 3,
    hanja: '丁',
    hangul: '정',
    element: 'fire',
    yinYang: 'yin',
    natureKo: '어둠을 밝히는 등불과 별빛',
    keywords: ['세심', '헌신', '내면 열정'],
    avatarTitleKo: '등불의 현자',
    avatarTitleEn: 'THE EMBER LANTERN',
    avatarVisualEn:
      'a serene mystic sage holding an eternal glowing inner ember flame within a translucent chest, surrounded by floating candlelights and starlight',
    cornerMotifEn: 'ornate antique lantern glowing with warm ember flame',
  },
  {
    index: 4,
    hanja: '戊',
    hangul: '무',
    element: 'earth',
    yinYang: 'yang',
    natureKo: '굳건한 큰 산과 제방',
    keywords: ['신뢰', '포용', '인내'],
    avatarTitleKo: '산맥의 거신',
    avatarTitleEn: 'THE CITADEL TITAN',
    avatarVisualEn:
      'a monumental stoic sentinel sculpted from weathered granite mountain ridges, gold-veined cliffs, and ancient fortress stones',
    cornerMotifEn: 'majestic rocky mountain peak veined with gold',
  },
  {
    index: 5,
    hanja: '己',
    hangul: '기',
    element: 'earth',
    yinYang: 'yin',
    natureKo: '만물을 품는 비옥한 대지',
    keywords: ['세심', '조정', '수용'],
    avatarTitleKo: '대지의 정원사',
    avatarTitleEn: 'THE GOLDEN HEARTH',
    avatarVisualEn:
      'a poised earthen keeper wrapped in glazed celadon ceramic armor and fertile golden-brown soil cradling blooming sprouts',
    cornerMotifEn: 'fertile terraced earth and gilded celadon vessel',
  },
  {
    index: 6,
    hanja: '庚',
    hangul: '경',
    element: 'metal',
    yinYang: 'yang',
    natureKo: '단련되는 무쇠와 대검',
    keywords: ['결단', '정의', '원칙'],
    avatarTitleKo: '강철의 심판자',
    avatarTitleEn: 'THE IRON ARBITER',
    avatarVisualEn:
      'a fierce unyielding armored knight forged from raw hammered iron, cold silver steel plates, and an aura of sharp metallic sparks',
    cornerMotifEn: 'forged iron greatsword and striking anvil sparks',
  },
  {
    index: 7,
    hanja: '辛',
    hangul: '신',
    element: 'metal',
    yinYang: 'yin',
    natureKo: '세공된 보석과 은장도',
    keywords: ['정교', '완벽', '세련'],
    avatarTitleKo: '서리 보석의 귀족',
    avatarTitleEn: 'THE CRYSTAL BLADE',
    avatarVisualEn:
      'an aristocratic crystalline spirit adorned in faceted white-gold gemstones, frosted platinum filigree, and razor-fine silver daggers',
    cornerMotifEn: 'faceted white-gold diamond and slender silver dagger',
  },
  {
    index: 8,
    hanja: '壬',
    hangul: '임',
    element: 'water',
    yinYang: 'yang',
    natureKo: '거대한 밤바다와 폭포',
    keywords: ['지혜', '유동', '탐구'],
    avatarTitleKo: '심연의 항해자',
    avatarTitleEn: 'THE ABYSSAL TIDE',
    avatarVisualEn:
      'a majestic oceanic sovereign formed of surging deep-indigo midnight waves, cascading silver waterfalls, and swirling tidal currents',
    cornerMotifEn: 'surging deep-blue ocean wave crests',
  },
  {
    index: 9,
    hanja: '癸',
    hangul: '계',
    element: 'water',
    yinYang: 'yin',
    natureKo: '차가운 새벽 안개와 이슬',
    keywords: ['깊이', '직관', '신비'],
    avatarTitleKo: '안개의 수호자',
    avatarTitleEn: 'THE VEIL OF MIST',
    avatarVisualEn:
      'an ethereal translucent humanoid spirit formed of swirling cold silver-blue mist and luminous vapor rising like a genie from dark still water',
    cornerMotifEn: 'swirling silver mist clouds and gleaming dew drops',
  },
] as const;

export const BRANCHES: readonly BranchMeta[] = [
  {
    index: 0,
    hanja: '子',
    hangul: '자',
    element: 'water',
    yinYang: 'yang',
    season: 'winter',
    temperature: 'cold',
    humidity: 'wet',
    hiddenStems: ['癸', '壬'],
    envKo: '얼어붙은 깊은 밤의 호수',
    envVisualEn: 'a dark frozen midnight lake shimmering with frost constellations',
    zodiacKo: '쥐',
    zodiacEn: 'Rat',
    zodiacMotifEn: 'clever silver spirit rat perched on crescent moon',
  },
  {
    index: 1,
    hanja: '丑',
    hangul: '축',
    element: 'earth',
    yinYang: 'yin',
    season: 'winter',
    temperature: 'cold',
    humidity: 'wet',
    hiddenStems: ['己', '辛', '癸'],
    envKo: '서리 낀 동토와 얼음 돌둑',
    envVisualEn: 'a frost-covered ancient stone dam and frozen winter earth',
    zodiacKo: '소',
    zodiacEn: 'Ox',
    zodiacMotifEn: 'stalwart gilded ox head with winter frost horns',
  },
  {
    index: 2,
    hanja: '寅',
    hangul: '인',
    element: 'wood',
    yinYang: 'yang',
    season: 'spring',
    temperature: 'cool',
    humidity: 'neutral',
    hiddenStems: ['甲', '丙', '戊'],
    envKo: '여명이 트는 초봄의 숲',
    envVisualEn: 'a misty dawn pine forest where golden spring sunlight breaks through lingering chill',
    zodiacKo: '호랑이',
    zodiacEn: 'Tiger',
    zodiacMotifEn: 'fierce golden celestial tiger emblem',
  },
  {
    index: 3,
    hanja: '卯',
    hangul: '묘',
    element: 'wood',
    yinYang: 'yin',
    season: 'spring',
    temperature: 'warm',
    humidity: 'wet',
    hiddenStems: ['乙', '甲'],
    envKo: '이슬 맺힌 봄의 꽃밭과 연못',
    envVisualEn: 'a lush spring blossom garden beside a tranquil reflective pond',
    zodiacKo: '토끼',
    zodiacEn: 'Rabbit',
    zodiacMotifEn: 'mystical jade moon rabbit amidst spring blossoms',
  },
  {
    index: 4,
    hanja: '辰',
    hangul: '진',
    element: 'earth',
    yinYang: 'yang',
    season: 'spring',
    temperature: 'warm',
    humidity: 'wet',
    hiddenStems: ['戊', '癸', '乙'],
    envKo: '안개 자욱한 봄날의 습지와 제방',
    envVisualEn: 'a misty terraced earthen dam holding swirling spring waters',
    zodiacKo: '용',
    zodiacEn: 'Dragon',
    zodiacMotifEn: 'coiled celestial gold dragon emblem in clouds',
  },
  {
    index: 5,
    hanja: '巳',
    hangul: '사',
    element: 'fire',
    yinYang: 'yin',
    season: 'summer',
    temperature: 'warm',
    humidity: 'dry',
    hiddenStems: ['丙', '庚', '戊'],
    envKo: '열기가 피어오르는 화산 옆 온천',
    envVisualEn: 'volcanic basalt terrain glowing with amber magma veins and rising steam',
    zodiacKo: '뱀',
    zodiacEn: 'Snake',
    zodiacMotifEn: 'coiled gilded serpent crowned with amber flame',
  },
  {
    index: 6,
    hanja: '午',
    hangul: '오',
    element: 'fire',
    yinYang: 'yang',
    season: 'summer',
    temperature: 'hot',
    humidity: 'dry',
    hiddenStems: ['丁', '己', '丙'],
    envKo: '작열하는 정오의 붉은 들판',
    envVisualEn: 'a blazing crimson summer horizon shimmering with heat haze and solar flares',
    zodiacKo: '말',
    zodiacEn: 'Horse',
    zodiacMotifEn: 'flaming golden stallion galloping through solar rays',
  },
  {
    index: 7,
    hanja: '未',
    hangul: '미',
    element: 'earth',
    yinYang: 'yin',
    season: 'summer',
    temperature: 'hot',
    humidity: 'dry',
    hiddenStems: ['己', '乙', '丁'],
    envKo: '뜨거운 열기를 머금은 황금 들녘',
    envVisualEn: 'sun-baked golden canyon ridges and dry amber earth under glowing summer twilight',
    zodiacKo: '양',
    zodiacEn: 'Goat',
    zodiacMotifEn: 'serene gilded ram with curved antique gold horns',
  },
  {
    index: 8,
    hanja: '申',
    hangul: '신',
    element: 'metal',
    yinYang: 'yang',
    season: 'autumn',
    temperature: 'cool',
    humidity: 'neutral',
    hiddenStems: ['庚', '壬', '戊'],
    envKo: '서늘한 가을 절벽과 광맥',
    envVisualEn: 'crisp silver mountain cliffs gleaming with exposed metallic ore under autumn wind',
    zodiacKo: '원숭이',
    zodiacEn: 'Monkey',
    zodiacMotifEn: 'agile gilded spirit monkey holding a silver compass',
  },
  {
    index: 9,
    hanja: '酉',
    hangul: '유',
    element: 'metal',
    yinYang: 'yin',
    season: 'autumn',
    temperature: 'cool',
    humidity: 'neutral',
    hiddenStems: ['辛', '庚'],
    envKo: '서리 내린 보석 광산과 달빛',
    envVisualEn: 'silver-frosted crystalline spires glittering under a crisp autumn full moon',
    zodiacKo: '닭',
    zodiacEn: 'Rooster',
    zodiacMotifEn: 'regal golden phoenix-rooster emblem with silver plumes',
  },
  {
    index: 10,
    hanja: '戌',
    hangul: '술',
    element: 'earth',
    yinYang: 'yang',
    season: 'autumn',
    temperature: 'cool',
    humidity: 'dry',
    hiddenStems: ['戊', '丁', '辛'],
    envKo: '불씨를 품은 가을의 석조 성벽',
    envVisualEn: 'ancient dry stone citadel walls hiding warm glowing ember veins beneath autumn dusk',
    zodiacKo: '개',
    zodiacEn: 'Dog',
    zodiacMotifEn: 'loyal armored golden hound guardian crest',
  },
  {
    index: 11,
    hanja: '亥',
    hangul: '해',
    element: 'water',
    yinYang: 'yin',
    season: 'winter',
    temperature: 'cold',
    humidity: 'wet',
    hiddenStems: ['壬', '甲', '戊'],
    envKo: '겨울밤 안개 낀 깊은 바다',
    envVisualEn: 'deep nocturnal winter ocean waters veiled in drifting silver fog and starlight',
    zodiacKo: '돼지',
    zodiacEn: 'Boar',
    zodiacMotifEn: 'noble gilded wild boar spirit crest amidst midnight waves',
  },
] as const;

export const STEM_BY_HANJA: Readonly<Record<StemHanja, StemMeta>> = Object.fromEntries(
  STEMS.map((s) => [s.hanja, s])
) as Readonly<Record<StemHanja, StemMeta>>;

export const BRANCH_BY_HANJA: Readonly<Record<BranchHanja, BranchMeta>> = Object.fromEntries(
  BRANCHES.map((b) => [b.hanja, b])
) as Readonly<Record<BranchHanja, BranchMeta>>;

export interface ElementMeta {
  key: FiveElement;
  ko: string;
  hanja: string;
  color: string;
  generates: FiveElement;
  controls: FiveElement;
  fengShuiColors: readonly string[];
  fengShuiDirection: string;
  fengShuiItems: readonly string[];
  fengShuiRegions: readonly string[];
}

export const ELEMENT_META: Readonly<Record<FiveElement, ElementMeta>> = {
  wood: {
    key: 'wood',
    ko: '목',
    hanja: '木',
    color: '#3ECF8E',
    generates: 'fire',
    controls: 'earth',
    fengShuiColors: ['에메랄드 그린', '올리브', '딥 포레스트'],
    fengShuiDirection: '동쪽 (East)',
    fengShuiItems: ['관엽식물/화분', '우드 트레이·만년필', '아로마 우드 디퓨저'],
    fengShuiRegions: ['숲·공원 인접지(성수·서울숲·강원)', '동향 채광 공간'],
  },
  fire: {
    key: 'fire',
    ko: '화',
    hanja: '火',
    color: '#FF6B4A',
    generates: 'earth',
    controls: 'metal',
    fengShuiColors: ['버건디 레드', '앰버 오렌지', '로즈 골드'],
    fengShuiDirection: '남쪽 (South)',
    fengShuiItems: ['무드등/캔들 워머', '삼각형·태양 모티브 액세서리', '가죽 지갑'],
    fengShuiRegions: ['활기찬 도심·남향 고층(강남·해운대·남부)', '햇빛 강한 카페'],
  },
  earth: {
    key: 'earth',
    ko: '토',
    hanja: '土',
    color: '#E5B454',
    generates: 'metal',
    controls: 'water',
    fengShuiColors: ['샌드 베이지', '테라코타', '앤티크 골드'],
    fengShuiDirection: '중앙·남서/북동',
    fengShuiItems: ['도자기 머그/화병', '천연석 오브제', '스퀘어 프레임 시계'],
    fengShuiRegions: ['산자락·평지 주거지(평창동·분당·중부)', '안정적 저층 공간'],
  },
  metal: {
    key: 'metal',
    ko: '금',
    hanja: '金',
    color: '#C9D6E8',
    generates: 'water',
    controls: 'wood',
    fengShuiColors: ['실버 화이트', '플래티넘 그레이', '아이보리'],
    fengShuiDirection: '서쪽 (West)',
    fengShuiItems: ['메탈 손목시계', '실버 반지·안경테', '미니멀 스틸 데스크 소품'],
    fengShuiRegions: ['금융·빌딩 숲·서쪽 권역(여의도·판교·서부)', '정돈된 모던 공간'],
  },
  water: {
    key: 'water',
    ko: '수',
    hanja: '水',
    color: '#4DA6FF',
    generates: 'wood',
    controls: 'fire',
    fengShuiColors: ['미드나잇 네이비', '옵시디언 블랙', '아이스 블루'],
    fengShuiDirection: '북쪽 (North)',
    fengShuiItems: ['유리 카라페/크리스탈', '가습기·미니 수반', '유선형 실크 스카프'],
    fengShuiRegions: ['강변·바닷가(한강변·제주·부산 영도)', '고요한 야간 작업실'],
  },
};

export function getTenGod(dayMaster: StemHanja, target: StemHanja): TenGod {
  const dm = STEM_BY_HANJA[dayMaster];
  const tg = STEM_BY_HANJA[target];
  const samePolarity = dm.yinYang === tg.yinYang;

  if (dm.element === tg.element) return samePolarity ? '비견' : '겁재';
  if (ELEMENT_META[dm.element].generates === tg.element) return samePolarity ? '식신' : '상관';
  if (ELEMENT_META[dm.element].controls === tg.element) return samePolarity ? '편재' : '정재';
  if (ELEMENT_META[tg.element].controls === dm.element) return samePolarity ? '편관' : '정관';
  return samePolarity ? '편인' : '정인';
}

export interface TenGodVisualSpec {
  ko: string;
  archetypeKo: string;
  archetypeEn: string;
  visualDualEn: string;
  cornerMotifEn: string;
  strengthKo: string;
  shadowKo: string;
}

export const TEN_GOD_VISUALS: Readonly<Record<TenGod, TenGodVisualSpec>> = {
  편관: {
    ko: '편관(칠살)',
    archetypeKo: '가시 수호자',
    archetypeEn: 'THORNS',
    visualDualEn:
      'bearing luminous crimson ruby-like sword scars across the torso while dozens of razor-sharp silver blades and thorny needles orbit outward as a fierce protective halo',
    cornerMotifEn: 'crossed silver daggers wrapped in crystalline thorns',
    strengthKo: '극한의 압박을 견디는 결단력·카리스마·위기 돌파력',
    shadowKo: '스스로를 과하게 몰아붙이는 긴장과 내면의 상처',
  },
  정관: {
    ko: '정관',
    archetypeKo: '왕관의 기사',
    archetypeEn: 'CROWN',
    visualDualEn:
      'wearing a floating antique gold circlet and geometric seal rings of order that steady the posture while casting disciplined chains of light',
    cornerMotifEn: 'antique golden royal seal and balanced scales',
    strengthKo: '신뢰감·원칙·조직을 이끄는 책임감',
    shadowKo: '완벽을 지키려는 부담감과 유연성 저하',
  },
  식신: {
    ko: '식신',
    archetypeKo: '풍요의 창조자',
    archetypeEn: 'BLOOM',
    visualDualEn:
      'releasing ribbons of glowing golden stardust, blooming botanicals, and luminous melody orbs effortlessly from open palms',
    cornerMotifEn: 'glowing golden chalice overflowing with starlight',
    strengthKo: '타고난 미적 감각·꾸준한 창작력과 여유',
    shadowKo: '안주하기 쉬운 성향과 속도 조절의 어려움',
  },
  상관: {
    ko: '상관',
    archetypeKo: '파격의 불꽃',
    archetypeEn: 'SPARK',
    visualDualEn:
      'surrounded by shattering golden prism shards and electric sparks of raw expression breaking past ornate boundaries',
    cornerMotifEn: 'shattering prism emitting radiant golden lightning',
    strengthKo: '틀을 깨는 천재적 표현력·직관적 언어 감각',
    shadowKo: '예리한 직설이 부르는 마찰과 에너지 소모',
  },
  편재: {
    ko: '편재',
    archetypeKo: '황금의 개척자',
    archetypeEn: 'COMPASS',
    visualDualEn:
      'holding an ornate celestial astrolabe and swirling currents of golden coins and luminous keys radiating expansion',
    cornerMotifEn: 'gilded celestial compass rose and skeleton key',
    strengthKo: '큰 판을 읽는 사업 감각·대범한 확장성',
    shadowKo: '빠른 흐름 속에서 벌어지는 과도한 분산',
  },
  정재: {
    ko: '정재',
    archetypeKo: '성채의 관리자',
    archetypeEn: 'VAULT',
    visualDualEn:
      'cradling an intricate gilded ledger key and crystalline vault geometry glowing with steady amber stability',
    cornerMotifEn: 'ornate golden vault key and geometric shield',
    strengthKo: '현실 감각·축적의 힘·흔들리지 않는 실속',
    shadowKo: '새로운 도전을 망설이게 만드는 신중함',
  },
  편인: {
    ko: '편인',
    archetypeKo: '성좌의 예언자',
    archetypeEn: 'ORACLE',
    visualDualEn:
      'framed by floating ancient scrolls, nocturnal owl feathers, and glowing arcane constellation rings behind the head',
    cornerMotifEn: 'mystical crescent moon over an open ancient scroll',
    strengthKo: '남다른 통찰력·독창적 아이디어·심리 파악',
    shadowKo: '깊은 사색이 불러오는 고독과 의심',
  },
  정인: {
    ko: '정인',
    archetypeKo: '수호의 등불',
    archetypeEn: 'SANCTUARY',
    visualDualEn:
      'draped in an ethereal woven cloak of warm protective light and glowing ancient runes sheltering the core',
    cornerMotifEn: 'sacred golden lantern and protective laurel wreath',
    strengthKo: '포용력·학습과 축적의 지혜·귀인의 복',
    shadowKo: '생각이 길어져 실행이 늦어지는 경향',
  },
  비견: {
    ko: '비견',
    archetypeKo: '고독한 개척자',
    archetypeEn: 'PILLAR',
    visualDualEn:
      'standing tall with twin glowing elemental banners and an unshakable mirrored aura symbolizing self-reliance',
    cornerMotifEn: 'twin golden pillars etched with ancient runes',
    strengthKo: '흔들리지 않는 주체성·독립심·뚝심',
    shadowKo: '타협을 어려워하는 자존심과 고집',
  },
  겁재: {
    ko: '겁재',
    archetypeKo: '승부의 화신',
    archetypeEn: 'DUELIST',
    visualDualEn:
      'wreathed in competitive twin flames and mirrored silver lightning crackling across outstretched arms',
    cornerMotifEn: 'twin lightning bolts crossing a golden crest',
    strengthKo: '강렬한 승부욕·사람을 끌어당기는 추진력',
    shadowKo: '비교 심리와 과열된 경쟁 에너지',
  },
};

// Relationship matrices (Sections 12, 14, 16, 21)
export const STEM_COMBINATIONS: ReadonlyArray<readonly [StemHanja, StemHanja, FiveElement]> = [
  ['甲', '己', 'earth'],
  ['乙', '庚', 'metal'],
  ['丙', '辛', 'water'],
  ['丁', '壬', 'wood'],
  ['戊', '癸', 'fire'],
];

export const BRANCH_SIX_COMBINATIONS: ReadonlyArray<readonly [BranchHanja, BranchHanja]> = [
  ['子', '丑'],
  ['寅', '亥'],
  ['卯', '戌'],
  ['辰', '酉'],
  ['巳', '申'],
  ['午', '未'],
];

export const BRANCH_CLASHES: ReadonlyArray<readonly [BranchHanja, BranchHanja]> = [
  ['子', '午'],
  ['丑', '未'],
  ['寅', '申'],
  ['卯', '酉'],
  ['辰', '戌'],
  ['巳', '亥'],
];

export const BRANCH_WONJIN: ReadonlyArray<readonly [BranchHanja, BranchHanja]> = [
  ['子', '未'],
  ['丑', '午'],
  ['寅', '酉'],
  ['卯', '申'],
  ['辰', '亥'],
  ['巳', '戌'],
];

export const BRANCH_TRINES: ReadonlyArray<readonly [BranchHanja, BranchHanja, BranchHanja, FiveElement]> = [
  ['申', '子', '辰', 'water'],
  ['寅', '午', '戌', 'fire'],
  ['巳', '酉', '丑', 'metal'],
  ['亥', '卯', '未', 'wood'],
];
