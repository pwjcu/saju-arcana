// Locked Art Nouveau × East Asian Gold-Leaf Tarot Prompt Builder
// Faithfully reproduces the verified visual DNA of 안개의 가시 수호자.png
// while layering Annual Seun (해마다 바뀌는 세운) and Zodiac Animal (띠).

import { ELEMENT_META, TEN_GOD_VISUALS, type FiveElement } from '../data/myeongriReference.ts';
import type { SajuAnalysis } from './sajuAnalyzer.ts';

export interface TarotPromptPayload {
  imagePrompt: string;
  cornerMedallions: {
    topLeft: string;
    topRight: string;
    bottomLeft: string;
    bottomRight: string;
  };
  stylePresetId: 'art-nouveau-gold-v1';
}

const ELEMENT_SCENE_EN: Readonly<Record<FiveElement, string>> = {
  wood: 'ancient emerald roots and sprouting luminous branches weaving around the base',
  fire: 'glowing rivers of amber fire and curling crimson flames radiating warmth from the outer ring',
  earth: 'a circular ancient stone embankment and weathered granite cliffs cradling the center',
  metal: 'gleaming silver-steel monoliths and sharp frosted metallic rays framing the horizon',
  water: 'a deep reflective midnight pool swirling with silver mist and rising vapor',
};

const SEUN_ATMOSPHERE_EN: Readonly<Record<FiveElement, string>> = {
  wood: 'rising emerald aurora winds and drifting golden spring petals signaling new growth',
  fire: 'dramatic solar-crimson twilight flames and warm golden embers illuminating the outer sky',
  earth: 'gilded mountain mist and amber celestial dust grounding the horizon',
  metal: 'crisp silver starlight, frost constellations, and razor-clear moonlight',
  water: 'deep obsidian-indigo rain clouds, glowing celestial tides, and ethereal mist',
};

export function buildTarotCardPrompt(analysis: SajuAnalysis): TarotPromptPayload {
  const { manse, dominantTenGod, strongestElement, supportElement, titleEn } = analysis;
  const dm = manse.dayMaster;
  const tgSpec = TEN_GOD_VISUALS[dominantTenGod];
  const seunEl = manse.seunPillar.stemMeta.element;

  // 4 corner circular gold medallions mirroring 안개의 가시 수호자.png layout:
  // TL = Day Master element, TR = Birth Year Zodiac Animal (띠), BL = Annual Seun energy, BR = Dominant Ten God/Shinsal
  const cornerMedallions = {
    topLeft: dm.cornerMotifEn,
    topRight: manse.yearPillar.branchMeta.zodiacMotifEn,
    bottomLeft: `${manse.seunPillar.stemMeta.cornerMotifEn} (${manse.seunYear} Seun)`,
    bottomRight: tgSpec.cornerMotifEn,
  };

  const physicalInteraction = [
    `The scene beneath the figure features ${manse.monthPillar.branchMeta.envVisualEn}, combined with ${ELEMENT_SCENE_EN[strongestElement]}.`,
    `Surrounding the outer edge, ${ELEMENT_SCENE_EN[supportElement]} interacts dynamically with the center, creating rising steam, sparks, or ethereal shimmer.`,
    `In the upper sky, ${SEUN_ATMOSPHERE_EN[seunEl]} reflects the external influence of the year ${manse.seunYear} (${manse.seunPillar.label}, Year of the ${manse.seunPillar.branchMeta.zodiacEn}), while subtle spectral echoes of a ${manse.zodiacAnimalEn} guardian motif appear carved into the base.`,
  ].join(' ');

  const imagePrompt = [
    'Create a vertical 2:3 collectible mystical tarot card illustration in a fusion of Alphonse Mucha Art Nouveau linework, intricate East Asian gold-leaf fine art, and atmospheric dark fantasy painting.',
    '',
    `[Central Figure — Day Master ${dm.hanja} (${ELEMENT_META[dm.element].ko}) & ${tgSpec.ko}]`,
    `At the center rises ${dm.avatarVisualEn}. Its posture is stoic, dignified, and magnetic, ${tgSpec.visualDualEn}. Avoid graphic gore or literal blood; depict any scars strictly as luminous crimson ruby-like kintsugi cracks and metallic light.`,
    '',
    `[Five Elements Landscape & ${manse.seunYear} Annual Seun]`,
    physicalInteraction,
    '',
    '[Locked Tarot Card Frame & Typography]',
    'Ornate antique gold-leaf Art Nouveau rectangular border decorated with delicate ginkgo leaves and blooming plum branches against a deep obsidian-navy backing.',
    `At the top center emblem, place ONLY the single bold golden calligraphy Hanja character "${dm.hanja}" inside a circular gold crest.`,
    `Place four ornate circular gold-framed medallions in the four corners: top-left depicting ${cornerMedallions.topLeft}; top-right depicting ${cornerMedallions.topRight}; bottom-left depicting ${cornerMedallions.bottomLeft}; bottom-right depicting ${cornerMedallions.bottomRight}.`,
    `At the bottom curved dark-navy gold-trimmed banner ribbon, render ONLY clean serif uppercase English text: "${titleEn}". NO Korean text, NO other random Chinese characters anywhere else on the card.`,
    'Museum-grade tarot card print detail, dramatic chiaroscuro warm-vs-cool lighting, subtle metallic gold-leaf sheen.',
  ].join('\n');

  return {
    imagePrompt,
    cornerMedallions,
    stylePresetId: 'art-nouveau-gold-v1',
  };
}
