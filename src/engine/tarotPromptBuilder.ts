// Cozy Studio Ghibli × Pastel Fairy-Tale Watercolor Tarot Prompt Builder
// Transforms every Saju chart into an irresistibly cute, warm storybook guardian tarot card
// featuring the user's Day Master chibi spirit + Zodiac animal companion + Annual Seun weather.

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
  stylePresetId: 'cozy-pastel-watercolor-v2';
}

const CUTE_ELEMENT_SCENE_EN: Readonly<Record<FiveElement, string>> = {
  wood: 'a sunlit pastel meadow with tiny blooming clover, soft moss stepping stones, and gentle sprouting leaves',
  fire: 'cozy floating warm golden lanterns, gentle campfire sparkles, and soft peach sunset clouds',
  earth: 'an adorable miniature mossy stone pond garden and warm sunlit ceramic stepping stones',
  metal: 'sparkling pastel crystal wind-chimes, pearl ribbons, and dreamy silver starlight dust',
  water: 'a tranquil sky-blue mirror pond with fluffy rising mist clouds and glowing lotus petals',
};

const CUTE_SEUN_SKY_EN: Readonly<Record<FiveElement, string>> = {
  wood: 'a breezy pastel mint-and-cream spring sky with floating cherry blossom petals',
  fire: 'a warm apricot-peach and butter-gold sunset sky glowing with cozy starlight',
  earth: 'a honey-cream afternoon sky with puffy cotton-candy clouds',
  metal: 'a dreamy pastel lavender-and-pearl twilight sky with twinkling silver stars',
  water: 'a serene baby-blue aurora sky with glowing crescent moon and gentle mist',
};

const CUTE_TENGOD_PROP_EN: Readonly<Record<string, string>> = {
  편관: 'wearing a tiny cute silver star-thorn crown and hugging a protective crystal shield that sparkles gently (symbolizing resilience and inner strength without any scary or violent elements)',
  정관: 'wearing a dainty miniature golden ribbon crown and holding a cozy balance charm',
  식신: 'holding a pastel teacup overflowing with glowing starlight flowers and musical notes',
  상관: 'surrounded by playful shimmering rainbow bubbles and floating watercolor paint sparkles',
  편재: 'holding a cute gilded pocket compass and floating lucky golden clover coins',
  정재: 'hugging a tiny embroidered lucky silk pouch and shiny golden key',
  편인: 'wearing a cozy wizard beret with a tiny sleepy pastel owl perched nearby and floating storybook pages',
  정인: 'wrapped in a fluffy warm cream shawl holding a glowing honey lantern',
  비견: 'standing cheerfully with a fluttering pastel banner and twin lucky star charms',
  겁재: 'leaping joyfully surrounded by bright peach confetti sparks and twin ribbon streamers',
};

export function buildTarotCardPrompt(analysis: SajuAnalysis): TarotPromptPayload {
  const { manse, dominantTenGod, strongestElement, supportElement, titleEn, deepReading } = analysis;
  const dm = manse.dayMaster;
  const tgSpec = TEN_GOD_VISUALS[dominantTenGod];
  const seunEl = manse.seunPillar.stemMeta.element;

  const cornerMedallions = {
    topLeft: `cute pastel watercolor ${ELEMENT_META[dm.element].ko} elemental charm`,
    topRight: `adorable chibi baby ${manse.zodiacAnimalEn} medallion`,
    bottomLeft: `cozy ${manse.seunYear} ${manse.seunPillar.branchMeta.zodiacEn} lucky emblem`,
    bottomRight: `storybook ${tgSpec.archetypeEn.toLowerCase()} charm`,
  };

  const imagePrompt = [
    'Create a vertical 2:3 irresistibly cute, heartwarming collectible tarot card illustration in Studio Ghibli-inspired hand-painted pastel watercolor and soft gouache storybook style.',
    '',
    `[Center Cute Guardian Spirit — Day Master ${dm.hanja} & ${manse.zodiacAnimalEn} Companion]`,
    `At the center is ${deepReading.jeokcheonsu.cuteSpiritVisualEn}, ${CUTE_TENGOD_PROP_EN[dominantTenGod] ?? 'holding a glowing lucky charm'}.`,
    `Right beside the little spirit sits a tiny, super cute baby ${manse.zodiacAnimalEn} animal friend looking up happily.`,
    'Warm pastel lighting, soft rosy cheeks, sparkling gentle eyes, cozy healing atmosphere. Strictly NO dark horror, NO blood, NO scary imagery.',
    '',
    `[Storybook Landscape & ${manse.seunYear} Seasonal Atmosphere]`,
    `The setting combines ${CUTE_ELEMENT_SCENE_EN[strongestElement]} with gentle touches of ${CUTE_ELEMENT_SCENE_EN[supportElement]} in the background, beneath ${CUTE_SEUN_SKY_EN[seunEl]} celebrating the year ${manse.seunYear}.`,
    '',
    '[Cozy Pastel Tarot Frame & Clean Typography]',
    'Warm milk-tea cream and delicate honey-gold scalloped storybook frame decorated with tiny peach blossoms, ginkgo leaves, and twinkling stars.',
    `At the top center circular cream-and-gold crest, display ONLY the single elegant golden calligraphy character "${dm.hanja}".`,
    `In the four corners, place four tiny circular watercolor charms: top-left ${cornerMedallions.topLeft}; top-right ${cornerMedallions.topRight}; bottom-left ${cornerMedallions.bottomLeft}; bottom-right ${cornerMedallions.bottomRight}.`,
    `At the bottom pastel cream ribbon banner, render ONLY clean soft-gold serif uppercase English text: "${titleEn}". NO Korean text, NO extra cluttered text anywhere else on the card.`,
    'Soft watercolor paper grain, luminous pastel peach, butter-cream, lavender, and sky-blue harmony, ultra charming and gift-worthy.',
  ].join('\n');

  return {
    imagePrompt,
    cornerMedallions,
    stylePresetId: 'cozy-pastel-watercolor-v2',
  };
}
