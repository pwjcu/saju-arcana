// Cross-platform Cute Pastel Diary Tarot Card Share & High-Res Back-Card PNG Export

import { Platform, Share } from 'react-native';
import { ELEMENT_META, type FiveElement } from '../data/myeongriReference.ts';
import type { SajuAnalysis } from '../engine/sajuAnalyzer.ts';

export async function shareTarotCardSummary(
  nickname: string,
  analysis: SajuAnalysis
): Promise<string> {
  const { manse, titleKo, oneLiner, elementsPct, deepReading } = analysis;
  const pillarsText = `${manse.yearPillar.hangul}(${manse.yearPillar.label}) · ${manse.monthPillar.hangul}(${manse.monthPillar.label}) · ${manse.dayPillar.hangul}(${manse.dayPillar.label})${
    manse.hourPillar ? ` · ${manse.hourPillar.hangul}(${manse.hourPillar.label})` : ' (삼주)'
  }`;

  const message = [
    `🌸 [${manse.seunYear} 사주 아르카나] ${nickname}님의 꼬마 수호령 카드`,
    `✨ ${titleKo}`,
    `“${oneLiner}”`,
    ``,
    `• 내 사주: ${pillarsText} (${manse.zodiacAnimalKo}띠)`,
    `• 12운성: ${deepReading.dayUnseong.name} (${deepReading.dayUnseong.easyKeyword})`,
    `• 오행 균형: 목${elementsPct.wood}% · 화${elementsPct.fire}% · 토${elementsPct.earth}% · 금${elementsPct.metal}% · 수${elementsPct.water}%`,
    ``,
    `내 귀여운 사주 카드 뽑고 우리 궁합도 같이 봐요! 🍑`,
  ].join('\n');

  if (Platform.OS === 'web') {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(message);
      return '공유 문구가 복사되었어요! 카톡이나 인스타에 바로 붙여넣어 보세요 💌';
    }
    return '공유 문구를 준비했어요!';
  }

  await Share.share({ message, title: `사주 아르카나 · ${titleKo}` });
  return '공유 창을 열었어요!';
}

/**
 * Generates and downloads a warm Peach & Milk-Tea Pastel Diary Back-of-Card PNG (900x1350)
 */
export async function downloadBackCardPngOnWeb(
  nickname: string,
  analysis: SajuAnalysis,
  isBackUnlocked: boolean
): Promise<string> {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    return '이미지 직접 저장은 웹 브라우저에서 지원돼요. 모바일에서는 공유 버튼을 눌러주세요!';
  }

  const width = 900;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '이미지 생성 준비에 실패했어요.';

  // Warm Peach Cream Gradient Background
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#FFF8F2');
  grad.addColorStop(1, '#FFEFE6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Cozy Honey-Gold & Soft White Diary Border
  ctx.strokeStyle = '#E6B78B';
  ctx.lineWidth = 8;
  ctx.strokeRect(28, 28, width - 56, height - 56);
  ctx.strokeStyle = '#F3D8C2';
  ctx.lineWidth = 3;
  ctx.strokeRect(46, 46, width - 92, height - 92);

  // Header
  ctx.fillStyle = '#D97B6C';
  ctx.font = '700 22px sans-serif';
  ctx.fillText(`${analysis.manse.seunYear}년 나의 사주 수호령 도감`, 76, 108);

  ctx.fillStyle = '#3A2822';
  ctx.font = '800 44px sans-serif';
  ctx.fillText(analysis.titleKo, 76, 168);

  ctx.fillStyle = '#7A6056';
  ctx.font = '600 24px sans-serif';
  ctx.fillText(
    `${nickname}님 · ${analysis.manse.zodiacAnimalKo}띠 · ${analysis.deepReading.dayUnseong.easyKeyword}`,
    76,
    212
  );

  // 4 Pillars Row (with friendly Hangul + Hanja!)
  const pillars = [
    { label: '태어난 시', val: analysis.manse.hourPillar?.hangul ?? '미상', sub: analysis.manse.hourPillar?.label ?? '-' },
    { label: '태어난 날', val: analysis.manse.dayPillar.hangul, sub: analysis.manse.dayPillar.label },
    { label: '태어난 달', val: analysis.manse.monthPillar.hangul, sub: analysis.manse.monthPillar.label },
    { label: '태어난 해', val: analysis.manse.yearPillar.hangul, sub: analysis.manse.yearPillar.label },
  ];
  pillars.forEach((p, idx) => {
    const x = 76 + idx * 192;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, 248, 174, 118);
    ctx.strokeStyle = '#EED5C1';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 248, 174, 118);

    ctx.fillStyle = '#987E74';
    ctx.font = '600 20px sans-serif';
    ctx.fillText(p.label, x + 44, 282);

    ctx.fillStyle = '#3A2822';
    ctx.font = '800 34px sans-serif';
    ctx.fillText(p.val, x + 52, 326);

    ctx.fillStyle = '#C98935';
    ctx.font = '700 20px serif';
    ctx.fillText(p.sub, x + 64, 354);
  });

  // Five Elements Bars
  ctx.fillStyle = '#B9721B';
  ctx.font = '800 24px sans-serif';
  ctx.fillText('내 사주 오행 기운', 76, 422);

  const elements: FiveElement[] = ['wood', 'fire', 'earth', 'metal', 'water'];
  const pastelBars: Record<FiveElement, string> = {
    wood: '#4CAF7D',
    fire: '#EE6E62',
    earth: '#D99B3E',
    metal: '#8A9BB8',
    water: '#5B9CE6',
  };
  elements.forEach((el, idx) => {
    const y = 450 + idx * 48;
    const meta = ELEMENT_META[el];
    const pct = analysis.elementsPct[el];

    ctx.fillStyle = '#3A2822';
    ctx.font = '700 22px sans-serif';
    ctx.fillText(`${meta.ko}(${meta.hanja})`, 76, y + 22);

    ctx.fillStyle = '#F3E5D8';
    ctx.fillRect(190, y + 4, 540, 22);
    ctx.fillStyle = pastelBars[el];
    ctx.fillRect(190, y + 4, Math.max(24, (540 * pct) / 100), 22);

    ctx.fillStyle = '#3A2822';
    ctx.font = '800 22px sans-serif';
    ctx.fillText(`${pct}%`, 754, y + 22);
  });

  // Deep Reading Highlights (Jeokcheonsu & Johu)
  ctx.fillStyle = '#B9721B';
  ctx.font = '800 24px sans-serif';
  ctx.fillText('타고난 기질과 계절 처방', 76, 738);

  const cards = [
    {
      title: `✨ 적천수 한마디 · ${analysis.deepReading.jeokcheonsu.cuteSpiritNameKo}`,
      body: analysis.deepReading.jeokcheonsu.warmMeaningKo,
    },
    {
      title: `☀️ 궁통보감 계절 조언`,
      body: analysis.deepReading.johuGuidanceKo,
    },
    {
      title: `🌱 현재 10년 대운 흐름`,
      body: isBackUnlocked
        ? analysis.deepReading.currentDaeunNoteKo
        : '🔒 앱에서 뒷면 해독(990원)을 열면 지금 지나가는 10년 대운이 공개돼요!',
    },
  ];

  cards.forEach((c, idx) => {
    const y = 768 + idx * 155;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(76, y, 748, 134);
    ctx.strokeStyle = '#EED5C1';
    ctx.lineWidth = 2;
    ctx.strokeRect(76, y, 748, 134);

    ctx.fillStyle = '#E6736B';
    ctx.font = '800 22px sans-serif';
    ctx.fillText(c.title, 102, y + 42);

    ctx.fillStyle = '#5B453C';
    ctx.font = '500 20px sans-serif';
    const line1 = c.body.slice(0, 38);
    const line2 = c.body.slice(38, 76) + (c.body.length > 76 ? '...' : '');
    ctx.fillText(line1, 102, y + 80);
    if (line2) ctx.fillText(line2, 102, y + 110);
  });

  // Footer
  ctx.fillStyle = '#987E74';
  ctx.font = '600 19px sans-serif';
  ctx.fillText('사주 아르카나 · 포근한 내 사주 수호령 카드 · 재미로 참고해 주세요', 160, 1296);

  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `saju-arcana-diary-${analysis.manse.seunYear}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  return '예쁜 피치 밀크티 뒷면 카드 PNG를 저장했어요! 🍑';
}
