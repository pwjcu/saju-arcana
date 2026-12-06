// Bespoke Dynamic Art Nouveau Gold-Leaf Tarot SVG Canvas
// Renders a unique visual Tarot Card matching each person's exact Day Master (甲~癸),
// Five-Element palette, Month Season, Zodiac Animal (띠), Annual Seun, and Dominant Ten God
// BEFORE OpenAI raster artwork is generated — so two different Saju charts NEVER show the same image!

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { ELEMENT_META, type FiveElement } from '../data/myeongriReference.ts';
import type { SajuAnalysis } from '../engine/sajuAnalyzer.ts';

interface DynamicTarotArtProps {
  analysis: SajuAnalysis;
}

const ELEMENT_PALETTE: Record<
  FiveElement,
  { bgTop: string; bgMid: string; bgBot: string; glow: string; accent: string }
> = {
  wood: { bgTop: '#081D18', bgMid: '#0F362B', bgBot: '#07120F', glow: '#3ECF8E', accent: '#A8F5CE' },
  fire: { bgTop: '#240B0C', bgMid: '#4D1714', bgBot: '#130709', glow: '#FF6B4A', accent: '#FFD199' },
  earth: { bgTop: '#1E170B', bgMid: '#3C2D14', bgBot: '#100C06', glow: '#E5B454', accent: '#F7E0A3' },
  metal: { bgTop: '#0E1522', bgMid: '#1F2C42', bgBot: '#090D16', glow: '#C9D6E8', accent: '#EEF5FF' },
  water: { bgTop: '#071124', bgMid: '#11274D', bgBot: '#060A15', glow: '#4DA6FF', accent: '#B8E0FF' },
};

const ZODIAC_EMOJI: Record<string, string> = {
  쥐: '鼠',
  소: '牛',
  호랑이: '虎',
  토끼: '兎',
  용: '龍',
  뱀: '蛇',
  말: '馬',
  양: '羊',
  원숭이: '猴',
  닭: '酉',
  개: '犬',
  돼지: '亥',
};

export function DynamicTarotArt({ analysis }: DynamicTarotArtProps) {
  const { manse, strongestElement, supportElement, dominantTenGod, titleEn } = analysis;
  const dm = manse.dayMaster;
  const pal = ELEMENT_PALETTE[dm.element];
  const seunPal = ELEMENT_PALETTE[manse.seunPillar.stemMeta.element];
  const supPal = ELEMENT_PALETTE[supportElement];

  const zodiacChar = ZODIAC_EMOJI[manse.zodiacAnimalKo] ?? manse.yearPillar.branch;
  const seunElHanja = ELEMENT_META[manse.seunPillar.stemMeta.element].hanja;
  const strongElHanja = ELEMENT_META[strongestElement].hanja;

  return (
    <View style={styles.root}>
      <Svg width="100%" height="100%" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <SvgLinearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={pal.bgTop} />
            <Stop offset="55%" stopColor={pal.bgMid} />
            <Stop offset="100%" stopColor={pal.bgBot} />
          </SvgLinearGradient>
          <RadialGradient id="coreAura" cx="50%" cy="46%" r="44%">
            <Stop offset="0%" stopColor={pal.glow} stopOpacity="0.48" />
            <Stop offset="55%" stopColor={supPal.glow} stopOpacity="0.16" />
            <Stop offset="100%" stopColor={pal.bgBot} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="seunRim" cx="50%" cy="84%" r="45%">
            <Stop offset="0%" stopColor={seunPal.glow} stopOpacity="0.42" />
            <Stop offset="100%" stopColor={pal.bgBot} stopOpacity="0" />
          </RadialGradient>
          <SvgLinearGradient id="goldLeaf" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#F5DC93" />
            <Stop offset="50%" stopColor="#D4A43C" />
            <Stop offset="100%" stopColor="#F0CF7A" />
          </SvgLinearGradient>
        </Defs>

        {/* Deep Atmospheric Backdrop */}
        <Rect x="0" y="0" width="400" height="600" fill="url(#bgGrad)" />
        <Rect x="0" y="0" width="400" height="600" fill="url(#coreAura)" />
        <Rect x="0" y="0" width="400" height="600" fill="url(#seunRim)" />

        {/* Subtle Starfield / Constellations */}
        {[
          [75, 130, 1.5], [115, 165, 1.2], [290, 120, 1.8], [325, 175, 1.3],
          [85, 290, 1.2], [318, 285, 1.6], [140, 105, 1.1], [260, 105, 1.1],
        ].map(([cx, cy, r], i) => (
          <Circle key={i} cx={cx} cy={cy} r={r} fill="#F5DC93" opacity="0.7" />
        ))}

        {/* Sacred Art Nouveau Halo & Geometric Emblem tailored to Element */}
        <G transform="translate(200, 275)">
          <Circle r="126" fill="none" stroke="url(#goldLeaf)" strokeWidth="1.2" opacity="0.55" />
          <Circle r="108" fill="none" stroke={pal.accent} strokeWidth="0.9" strokeDasharray="4 6" opacity="0.65" />
          <Circle r="84" fill={pal.bgTop} fillOpacity="0.55" stroke="url(#goldLeaf)" strokeWidth="2" />

          {/* Element-specific Centerpiece Geometry */}
          {dm.element === 'wood' && (
            <G stroke={pal.accent} strokeWidth="2" fill="none" opacity="0.9">
              <Path d="M0 78 L0 -68" />
              <Path d="M0 10 C-36 -8 -58 -36 -66 -62" />
              <Path d="M0 10 C36 -8 58 -36 66 -62" />
              <Path d="M0 -24 C-28 -40 -42 -58 -46 -76" />
              <Path d="M0 -24 C28 -40 42 -58 46 -76" />
              <Path d="M-44 68 C-18 46 18 46 44 68" stroke="url(#goldLeaf)" />
            </G>
          )}
          {dm.element === 'fire' && (
            <G stroke={pal.accent} strokeWidth="2" fill="none">
              <Polygon points="0,-78 68,42 -68,42" stroke="url(#goldLeaf)" fill={pal.glow} fillOpacity="0.16" />
              <Polygon points="0,-54 46,28 -46,28" stroke={pal.accent} />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <Line
                  key={deg}
                  x1="0"
                  y1="-88"
                  x2="0"
                  y2="-104"
                  stroke="url(#goldLeaf)"
                  strokeWidth="2"
                  transform={`rotate(${deg})`}
                />
              ))}
            </G>
          )}
          {dm.element === 'earth' && (
            <G stroke="url(#goldLeaf)" strokeWidth="2" fill="none">
              <Rect x="-54" y="-54" width="108" height="108" transform="rotate(45)" fill={pal.glow} fillOpacity="0.12" />
              <Path d="M-76 44 L-26 -34 L12 18 L44 -22 L76 44 Z" fill={pal.bgTop} fillOpacity="0.6" stroke={pal.accent} />
              <Line x1="-82" y1="44" x2="82" y2="44" stroke="url(#goldLeaf)" strokeWidth="2.4" />
            </G>
          )}
          {dm.element === 'metal' && (
            <G stroke={pal.accent} strokeWidth="2" fill="none">
              <Polygon points="0,-82 22,0 0,82 -22,0" fill={pal.glow} fillOpacity="0.16" stroke="url(#goldLeaf)" />
              <Line x1="-70" y1="0" x2="70" y2="0" stroke="url(#goldLeaf)" strokeWidth="1.6" />
              <Line x1="-48" y1="-48" x2="48" y2="48" opacity="0.65" />
              <Line x1="48" y1="-48" x2="-48" y2="48" opacity="0.65" />
            </G>
          )}
          {dm.element === 'water' && (
            <G stroke={pal.accent} strokeWidth="2" fill="none">
              <Path d="M-74 14 Q-36 -18 0 14 T74 14" />
              <Path d="M-66 36 Q-32 8 0 36 T66 36" opacity="0.8" />
              <Path d="M0 -72 C24 -36 32 -12 0 16 C-32 -12 -24 -36 0 -72 Z" fill={pal.glow} fillOpacity="0.2" stroke="url(#goldLeaf)" />
            </G>
          )}

          {/* Central Iconic Day Master Hanja */}
          <SvgText
            x="0"
            y="18"
            textAnchor="middle"
            fontSize="64"
            fontWeight="bold"
            fill="url(#goldLeaf)"
          >
            {dm.hanja}
          </SvgText>
          <SvgText
            x="0"
            y="58"
            textAnchor="middle"
            fontSize="13"
            fontWeight="bold"
            letterSpacing="2"
            fill={pal.accent}
          >
            {`${manse.dayPillar.label} · ${dominantTenGod}`}
          </SvgText>
        </G>

        {/* Ornate Art Nouveau Gold-Leaf Rectangular Border */}
        <Rect x="14" y="14" width="372" height="572" rx="18" fill="none" stroke="url(#goldLeaf)" strokeWidth="3.5" />
        <Rect x="22" y="22" width="356" height="556" rx="13" fill="none" stroke="url(#goldLeaf)" strokeWidth="1.1" opacity="0.7" />

        {/* Top Center Day Master Crest Medallion */}
        <Circle cx="200" cy="46" r="28" fill="#0A0F1F" stroke="url(#goldLeaf)" strokeWidth="2.8" />
        <SvgText x="200" y="56" textAnchor="middle" fontSize="28" fontWeight="bold" fill="url(#goldLeaf)">
          {dm.hanja}
        </SvgText>

        {/* 4 Corner Circular Medallions (TL: Element, TR: Zodiac 띠, BL: Annual Seun, BR: Strongest Force) */}
        {[
          { cx: 52, cy: 52, char: ELEMENT_META[dm.element].hanja, sub: '일간' },
          { cx: 348, cy: 52, char: zodiacChar, sub: `${manse.zodiacAnimalKo}띠` },
          { cx: 52, cy: 544, char: seunElHanja, sub: String(manse.seunYear) },
          { cx: 348, cy: 544, char: strongElHanja, sub: '주성' },
        ].map((m, idx) => (
          <G key={idx}>
            <Circle cx={m.cx} cy={m.cy} r="24" fill="#0B1122" stroke="url(#goldLeaf)" strokeWidth="2" />
            <SvgText x={m.cx} y={m.cy + 5} textAnchor="middle" fontSize="19" fontWeight="bold" fill="#F5DC93">
              {m.char}
            </SvgText>
            <SvgText x={m.cx} y={m.cy + 18} textAnchor="middle" fontSize="7.5" fill="#B3BACB">
              {m.sub}
            </SvgText>
          </G>
        ))}

        {/* Bottom English Title Ribbon Banner */}
        <Rect
          x="86"
          y="524"
          width="228"
          height="40"
          rx="10"
          fill="#090E1C"
          stroke="url(#goldLeaf)"
          strokeWidth="1.8"
        />
        <SvgText
          x="200"
          y="549"
          textAnchor="middle"
          fontSize="13"
          fontWeight="bold"
          letterSpacing="1.6"
          fill="#F5DC93"
        >
          {titleEn.slice(0, 22)}
        </SvgText>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: '100%',
    backgroundColor: '#080C17',
  },
});
