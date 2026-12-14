// Adorable Pastel Fairy-Tale Watercolor Chibi Guardian Tarot SVG
// Every Saju chart immediately gets its own irresistibly cute pastel storybook guardian character
// with rosy cheeks, sparkling eyes, elemental headgear, Zodiac corner badge, and warm cream frame!

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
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

const PASTEL_PALETTE: Record<
  FiveElement,
  {
    skyTop: string;
    skyMid: string;
    meadow: string;
    spiritBody: string;
    spiritAccent: string;
    ribbon: string;
    sparkle: string;
  }
> = {
  wood: {
    skyTop: '#E4F7EE',
    skyMid: '#FFF6E8',
    meadow: '#C9ECD8',
    spiritBody: '#F4FFF8',
    spiritAccent: '#5BC28E',
    ribbon: '#4DA97A',
    sparkle: '#F6C25B',
  },
  fire: {
    skyTop: '#FFE7DF',
    skyMid: '#FFF4DE',
    meadow: '#FFD4C6',
    spiritBody: '#FFF9F2',
    spiritAccent: '#F28472',
    ribbon: '#E6736B',
    sparkle: '#F7B955',
  },
  earth: {
    skyTop: '#FFF1D6',
    skyMid: '#FFF9EB',
    meadow: '#F2DCB9',
    spiritBody: '#FFFBF3',
    spiritAccent: '#DFA24B',
    ribbon: '#C98935',
    sparkle: '#E88A7E',
  },
  metal: {
    skyTop: '#EFEAFF',
    skyMid: '#FAF6FF',
    meadow: '#DFD7F7',
    spiritBody: '#FFFFFF',
    spiritAccent: '#9A88D6',
    ribbon: '#7E6BBF',
    sparkle: '#F2BD66',
  },
  water: {
    skyTop: '#DFF1FF',
    skyMid: '#F4F9FF',
    meadow: '#C8E4FB',
    spiritBody: '#F7FCFF',
    spiritAccent: '#69ACEF',
    ribbon: '#4F92DB',
    sparkle: '#F7B89C',
  },
};

const ZODIAC_CUTE_EMOJI: Record<string, string> = {
  쥐: '🐭',
  소: '🐮',
  호랑이: '🐯',
  토끼: '🐰',
  용: '🐲',
  뱀: '🐍',
  말: '🐴',
  양: '🐑',
  원숭이: '🐵',
  닭: '🐥',
  개: '🐶',
  돼지: '🐷',
};

export function DynamicTarotArt({ analysis }: DynamicTarotArtProps) {
  const { manse, dominantTenGod, deepReading } = analysis;
  const dm = manse.dayMaster;
  const pal = PASTEL_PALETTE[dm.element];
  const zodiacEmoji = ZODIAC_CUTE_EMOJI[manse.zodiacAnimalKo] ?? '✨';
  const dmMeta = ELEMENT_META[dm.element];

  return (
    <View style={styles.root}>
      <Svg width="100%" height="100%" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <SvgLinearGradient id="pastelSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={pal.skyTop} />
            <Stop offset="62%" stopColor={pal.skyMid} />
            <Stop offset="100%" stopColor={pal.meadow} />
          </SvgLinearGradient>
          <RadialGradient id="softHalo" cx="50%" cy="45%" r="42%">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <Stop offset="65%" stopColor={pal.spiritAccent} stopOpacity="0.22" />
            <Stop offset="100%" stopColor={pal.skyMid} stopOpacity="0" />
          </RadialGradient>
          <SvgLinearGradient id="honeyGold" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#F2C886" />
            <Stop offset="50%" stopColor="#D99B52" />
            <Stop offset="100%" stopColor="#EBB978" />
          </SvgLinearGradient>
        </Defs>

        {/* Warm Pastel Watercolor Background */}
        <Rect x="0" y="0" width="400" height="600" fill="url(#pastelSky)" />
        <Rect x="0" y="0" width="400" height="600" fill="url(#softHalo)" />

        {/* Soft Rolling Storybook Hills & Fluffy Clouds */}
        <Ellipse cx="95" cy="145" rx="52" ry="22" fill="#FFFFFF" opacity="0.65" />
        <Ellipse cx="122" cy="140" rx="34" ry="18" fill="#FFFFFF" opacity="0.72" />
        <Ellipse cx="305" cy="160" rx="48" ry="20" fill="#FFFFFF" opacity="0.62" />
        <Path d="M0 445 Q110 398 205 426 T400 412 L400 600 L0 600 Z" fill={pal.meadow} opacity="0.88" />
        <Path d="M0 480 Q160 445 270 472 T400 460 L400 600 L0 600 Z" fill="#FFFDF9" opacity="0.55" />

        {/* Cute Twinkling Pastel Stars & Petals */}
        {[
          [82, 200, 5], [320, 210, 6], [104, 340, 4.5], [306, 336, 5],
          [148, 128, 4], [258, 122, 4.5],
        ].map(([cx, cy, r], i) => (
          <G key={i} transform={`translate(${cx}, ${cy})`}>
            <Path
              d={`M0 ${-r * 1.8} Q0 0 ${r * 1.8} 0 Q0 0 0 ${r * 1.8} Q0 0 ${-r * 1.8} 0 Q0 0 0 ${-r * 1.8} Z`}
              fill={pal.sparkle}
              opacity="0.85"
            />
          </G>
        ))}

        {/* ADORABLE CHIBI ELEMENTAL GUARDIAN SPIRIT */}
        <G transform="translate(200, 286)">
          {/* Cozy Ground Shadow */}
          <Ellipse cx="0" cy="108" rx="68" ry="16" fill={pal.spiritAccent} opacity="0.22" />

          {/* Glowing Storybook Halo Ring */}
          <Circle cx="0" cy="-6" r="106" fill="none" stroke="url(#honeyGold)" strokeWidth="1.8" strokeDasharray="5 6" opacity="0.75" />

          {/* Cozy Cape / Chibi Body */}
          <Path
            d="M-54 34 C-62 84 -42 104 0 104 C42 104 62 84 54 34 C42 14 -42 14 -54 34 Z"
            fill={pal.spiritAccent}
            opacity="0.86"
            stroke="#5A4037"
            strokeWidth="2.4"
          />
          {/* Cute Cream Collar / Scarf */}
          <Path
            d="M-40 34 Q0 58 40 34 Q22 22 0 26 Q-22 22 -40 34 Z"
            fill="#FFFDF9"
            stroke="#5A4037"
            strokeWidth="2"
          />
          {/* Tiny Chibi Hands Holding a Glowing Heart-Star Charm */}
          <Circle cx="-34" cy="60" r="11" fill={pal.spiritBody} stroke="#5A4037" strokeWidth="2.2" />
          <Circle cx="34" cy="60" r="11" fill={pal.spiritBody} stroke="#5A4037" strokeWidth="2.2" />
          <Circle cx="0" cy="66" r="16" fill="#FFF7DF" stroke="url(#honeyGold)" strokeWidth="2.2" />
          <SvgText x="0" y="72" textAnchor="middle" fontSize="15" fontWeight="bold" fill={pal.ribbon}>
            {dmMeta.hanja}
          </SvgText>

          {/* Element-Specific Adorable Headgear / Ears */}
          {dm.element === 'wood' && (
            <G transform="translate(0, -76)">
              <Path d="M0 14 Q-2 -8 -22 -18 Q-28 -2 -4 10 Z" fill="#63C792" stroke="#5A4037" strokeWidth="2.2" />
              <Path d="M0 14 Q2 -12 24 -22 Q30 -4 4 10 Z" fill="#82D9A9" stroke="#5A4037" strokeWidth="2.2" />
            </G>
          )}
          {dm.element === 'fire' && (
            <G transform="translate(0, -74)">
              <Path d="M-24 14 Q-18 -14 0 -28 Q18 -14 24 14 Z" fill="#FF9E7A" stroke="#5A4037" strokeWidth="2.2" />
              <Path d="M-12 12 Q0 -12 12 12 Z" fill="#FFE08C" />
            </G>
          )}
          {dm.element === 'earth' && (
            <G>
              <Circle cx="-46" cy="-58" r="20" fill="#E8B978" stroke="#5A4037" strokeWidth="2.4" />
              <Circle cx="-46" cy="-58" r="11" fill="#FFD9CF" />
              <Circle cx="46" cy="-58" r="20" fill="#E8B978" stroke="#5A4037" strokeWidth="2.4" />
              <Circle cx="46" cy="-58" r="11" fill="#FFD9CF" />
            </G>
          )}
          {dm.element === 'metal' && (
            <G transform="translate(0, -74)">
              <Ellipse cx="0" cy="10" rx="52" ry="18" fill="#B5A4E8" stroke="#5A4037" strokeWidth="2.2" />
              <Circle cx="0" cy="-8" r="8" fill="#FFE29A" stroke="#5A4037" strokeWidth="2" />
            </G>
          )}
          {dm.element === 'water' && (
            <G>
              <Circle cx="-44" cy="-58" r="22" fill="#E6F4FF" stroke="#5A4037" strokeWidth="2.2" />
              <Circle cx="44" cy="-58" r="22" fill="#E6F4FF" stroke="#5A4037" strokeWidth="2.2" />
              <Circle cx="0" cy="-76" r="24" fill="#F2F9FF" stroke="#5A4037" strokeWidth="2.2" />
            </G>
          )}

          {/* Soft Round Chibi Head */}
          <Circle cx="0" cy="-18" r="58" fill={pal.spiritBody} stroke="#5A4037" strokeWidth="2.6" />

          {/* Sparkling Cute Eyes + White Catchlights */}
          <Circle cx="-21" cy="-16" r="7.2" fill="#3F2B24" />
          <Circle cx="-18.5" cy="-19" r="2.6" fill="#FFFFFF" />
          <Circle cx="-23" cy="-13.5" r="1.3" fill="#FFFFFF" />

          <Circle cx="21" cy="-16" r="7.2" fill="#3F2B24" />
          <Circle cx="23.5" cy="-19" r="2.6" fill="#FFFFFF" />
          <Circle cx="19" cy="-13.5" r="1.3" fill="#FFFFFF" />

          {/* Soft Rosy Peach Cheeks */}
          <Ellipse cx="-34" cy="-5" rx="10" ry="6" fill="#FF9FA8" opacity="0.62" />
          <Ellipse cx="34" cy="-5" rx="10" ry="6" fill="#FF9FA8" opacity="0.62" />

          {/* Sweet Gentle Cat/Storybook Smile */}
          <Path d="M-7 -4 Q-3.5 2 0 -2 Q3.5 2 7 -4" fill="none" stroke="#5A4037" strokeWidth="2.4" strokeLinecap="round" />

          {/* Tiny Floating Crown/Sparkle Accent for Ten God */}
          <Polygon points="-12,-88 -6,-98 0,-90 6,-98 12,-88" fill="#F7C96B" stroke="#7A5638" strokeWidth="1.6" />
        </G>

        {/* Cozy Cream & Honey-Gold Storybook Tarot Border */}
        <Rect x="14" y="14" width="372" height="572" rx="24" fill="none" stroke="#FFFDF9" strokeWidth="8" />
        <Rect x="14" y="14" width="372" height="572" rx="24" fill="none" stroke="url(#honeyGold)" strokeWidth="3" />
        <Rect x="24" y="24" width="352" height="552" rx="18" fill="none" stroke={pal.spiritAccent} strokeWidth="1.4" opacity="0.55" />

        {/* Top Center Cute Day Master Crest */}
        <Circle cx="200" cy="48" r="30" fill="#FFFDF9" stroke="url(#honeyGold)" strokeWidth="2.8" />
        <SvgText x="200" y="54" textAnchor="middle" fontSize="25" fontWeight="bold" fill="#3A2822">
          {dm.hanja}
        </SvgText>
        <SvgText x="200" y="69" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={pal.ribbon}>
          {`${dm.hangul}${dmMeta.ko}`}
        </SvgText>

        {/* 4 Adorable Corner Charms (TL: Season, TR: Zodiac Animal, BL: Year Seun, BR: Ten God) */}
        {[
          { cx: 54, cy: 54, top: dmMeta.ko, sub: '내 기운' },
          { cx: 346, cy: 54, top: zodiacEmoji, sub: `${manse.zodiacAnimalKo}띠` },
          { cx: 54, cy: 542, top: String(manse.seunYear).slice(2) + '년', sub: manse.seunPillar.hangul },
          { cx: 346, cy: 542, top: dominantTenGod, sub: '대표별' },
        ].map((c, idx) => (
          <G key={idx}>
            <Circle cx={c.cx} cy={c.cy} r="25" fill="#FFFDF9" stroke="url(#honeyGold)" strokeWidth="2" />
            <SvgText x={c.cx} y={c.cy + 2} textAnchor="middle" fontSize="13.5" fontWeight="bold" fill="#3A2822">
              {c.top}
            </SvgText>
            <SvgText x={c.cx} y={c.cy + 16} textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#8C6E63">
              {c.sub}
            </SvgText>
          </G>
        ))}

        {/* Bottom Cozy Storybook Ribbon Banner (Korean Cute Spirit Name!) */}
        <Rect
          x="88"
          y="518"
          width="224"
          height="46"
          rx="16"
          fill="#FFFDF9"
          stroke="url(#honeyGold)"
          strokeWidth="2.2"
        />
        <SvgText x="200" y="539" textAnchor="middle" fontSize="13.5" fontWeight="bold" fill="#3A2822">
          {deepReading.cuteSpiritNameKo}
        </SvgText>
        <SvgText x="200" y="555" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={pal.ribbon}>
          {`${manse.dayPillar.label}(${manse.dayPillar.hangul}) · ${deepReading.dayUnseong.easyKeyword}`}
        </SvgText>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFF8F2',
  },
});
