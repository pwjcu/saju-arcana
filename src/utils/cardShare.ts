// Cross-platform Tarot Card Share & High-Res Back-Card PNG Export (Web Canvas + Native Share)

import { Platform, Share } from 'react-native';
import { ELEMENT_META, type FiveElement } from '../data/myeongriReference.ts';
import type { SajuAnalysis } from '../engine/sajuAnalyzer.ts';

export async function shareTarotCardSummary(
  nickname: string,
  analysis: SajuAnalysis
): Promise<string> {
  const { manse, titleKo, oneLiner, elementsPct, arcanaStats } = analysis;
  const pillarsText = `${manse.yearPillar.label} · ${manse.monthPillar.label} · ${manse.dayPillar.label}${
    manse.hourPillar ? ` · ${manse.hourPillar.label}` : ' (삼주)'
  }`;

  const message = [
    `✨ [${manse.seunYear} 사주 아르카나] ${nickname}님의 타로카드`,
    `🃏 ${titleKo} (${analysis.titleEn})`,
    `“${oneLiner}”`,
    ``,
    `• 만세력: ${pillarsText} (${manse.zodiacAnimalKo}띠)`,
    `• 오행: 목${elementsPct.wood}% · 화${elementsPct.fire}% · 토${elementsPct.earth}% · 금${elementsPct.metal}% · 수${elementsPct.water}%`,
    `• 스탯: 추진 ${arcanaStats.drive} / 방어 ${arcanaStats.resilience} / 오라 ${arcanaStats.aura} / 구조 ${arcanaStats.structure}`,
    ``,
    `내 사주 타로카드 뽑고 나랑 궁합 보러 와! 🔮`,
  ].join('\n');

  if (Platform.OS === 'web') {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(message);
      return '공유 문구가 클립보드에 복사되었습니다!';
    }
    return '브라우저 환경에서 공유 문구를 준비했습니다.';
  }

  await Share.share({ message, title: `사주 아르카나 · ${titleKo}` });
  return '공유 시트를 열었습니다.';
}

/**
 * Generates and downloads a crisp 900x1350 Gold Art Nouveau Back-of-Card PNG on Web
 * (Ideal for 2-slide Instagram/Azit carousel: Slide 1 Front Art + Slide 2 Back Stats/Analysis)
 */
export async function downloadBackCardPngOnWeb(
  nickname: string,
  analysis: SajuAnalysis,
  isBackUnlocked: boolean
): Promise<string> {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    return '이미지 파일 직접 저장은 웹 브라우저에서 지원됩니다. 모바일에서는 공유 버튼을 이용해 주세요.';
  }

  const width = 900;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return 'Canvas 초기화에 실패했습니다.';

  // Background Gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#10172C');
  grad.addColorStop(1, '#070B16');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Outer & Inner Antique Gold Art Nouveau Frames
  ctx.strokeStyle = '#E2B857';
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, width - 56, height - 56);
  ctx.strokeStyle = 'rgba(226, 184, 87, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 44, width - 88, height - 88);

  // Header
  ctx.fillStyle = '#E2B857';
  ctx.font = '700 22px serif';
  ctx.fillText(analysis.cardCode, 76, 108);

  ctx.fillStyle = '#F7F3E8';
  ctx.font = '800 44px sans-serif';
  ctx.fillText(analysis.titleKo, 76, 166);

  ctx.fillStyle = '#B3BACB';
  ctx.font = '500 24px sans-serif';
  ctx.fillText(`${nickname} · ${analysis.manse.zodiacAnimalKo}띠 · 희소 지수 ${analysis.rarityPct}`, 76, 208);

  // 4 Pillars Row
  const pillars = [
    { label: '시주', val: analysis.manse.hourPillar?.label ?? '미상' },
    { label: '일주', val: analysis.manse.dayPillar.label },
    { label: '월주', val: analysis.manse.monthPillar.label },
    { label: '연주', val: analysis.manse.yearPillar.label },
  ];
  pillars.forEach((p, idx) => {
    const x = 76 + idx * 192;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(x, 244, 174, 110);
    ctx.strokeStyle = 'rgba(226,184,87,0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, 244, 174, 110);

    ctx.fillStyle = '#79849F';
    ctx.font = '600 20px sans-serif';
    ctx.fillText(p.label, x + 66, 278);

    ctx.fillStyle = '#F3D78B';
    ctx.font = '800 38px serif';
    ctx.fillText(p.val, x + 46, 332);
  });

  // Five Elements Bars
  ctx.fillStyle = '#E2B857';
  ctx.font = '700 24px sans-serif';
  ctx.fillText('오행 에너지 비율', 76, 412);

  const elements: FiveElement[] = ['wood', 'fire', 'earth', 'metal', 'water'];
  elements.forEach((el, idx) => {
    const y = 440 + idx * 46;
    const meta = ELEMENT_META[el];
    const pct = analysis.elementsPct[el];

    ctx.fillStyle = meta.color;
    ctx.font = '700 22px sans-serif';
    ctx.fillText(`${meta.ko}(${meta.hanja})`, 76, y + 22);

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(190, y + 6, 540, 20);
    ctx.fillStyle = meta.color;
    ctx.fillRect(190, y + 6, Math.max(20, (540 * pct) / 100), 20);

    ctx.fillStyle = '#F7F3E8';
    ctx.font = '700 22px sans-serif';
    ctx.fillText(`${pct}%`, 754, y + 22);
  });

  // 4 Arcana Stats
  ctx.fillStyle = '#E2B857';
  ctx.font = '700 24px sans-serif';
  ctx.fillText('아르카나 4대 스탯', 76, 712);

  const stats = [
    { label: '추진력', val: analysis.arcanaStats.drive },
    { label: '방어·회복', val: analysis.arcanaStats.resilience },
    { label: '직관·오라', val: analysis.arcanaStats.aura },
    { label: '현실·구조', val: analysis.arcanaStats.structure },
  ];
  stats.forEach((s, idx) => {
    const x = 76 + idx * 192;
    ctx.fillStyle = 'rgba(226,184,87,0.09)';
    ctx.fillRect(x, 734, 174, 108);
    ctx.strokeStyle = 'rgba(226,184,87,0.35)';
    ctx.strokeRect(x, 734, 174, 108);

    ctx.fillStyle = '#B3BACB';
    ctx.font = '600 20px sans-serif';
    ctx.fillText(s.label, x + 46, 770);

    ctx.fillStyle = '#F7F3E8';
    ctx.font = '900 40px sans-serif';
    ctx.fillText(String(s.val), x + 62, 822);
  });

  // Symbols Summary
  ctx.fillStyle = '#E2B857';
  ctx.font = '700 24px sans-serif';
  ctx.fillText('그림 속 핵심 상징', 76, 898);

  analysis.symbols.slice(0, 3).forEach((sym, idx) => {
    const y = 924 + idx * 116;
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(76, y, 748, 98);
    ctx.fillStyle = '#E2B857';
    ctx.fillRect(76, y, 6, 98);

    ctx.fillStyle = '#F3D78B';
    ctx.font = '700 22px sans-serif';
    ctx.fillText(sym.part, 98, y + 34);

    const locked = !isBackUnlocked && sym.isLockedPreview;
    ctx.fillStyle = locked ? '#E2B857' : '#B3BACB';
    ctx.font = '500 20px sans-serif';
    const text = locked
      ? '🔒 앱에서 990원 뒷면 해독 시 공개되는 핵심 상징입니다.'
      : sym.meaning.length > 44
        ? `${sym.meaning.slice(0, 44)}...`
        : sym.meaning;
    ctx.fillText(text, 98, y + 72);
  });

  // Footer
  ctx.fillStyle = '#79849F';
  ctx.font = '600 18px sans-serif';
  ctx.fillText('SAJU ARCANA · 내 사주 타로카드 & 궁합 · 재미로 참고해 주세요', 165, 1298);

  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `saju-arcana-back-${analysis.manse.seunYear}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  return '고화질 뒷면 해석 카드 PNG를 저장했습니다!';
}
