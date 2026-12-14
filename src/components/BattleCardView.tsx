import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ELEMENT_META, type FiveElement } from '../data/myeongriReference.ts';
import type { BattleCard } from '../engine/battleEngine.ts';
import { COLORS, RADIUS, SHADOW } from '../theme/tokens.ts';

interface BattleCardViewProps {
  card: BattleCard;
  disabled?: boolean;
  selected?: boolean;
  onPress?: () => void;
}

const ELEMENT_CHIP_STYLES: Record<FiveElement, { bg: string; border: string; text: string }> = {
  wood: { bg: '#EAF8F1', border: '#AEE1C7', text: '#2E8B5B' },
  fire: { bg: '#FFEAE6', border: '#F8BCB4', text: '#D65A50' },
  earth: { bg: '#FFF6DE', border: '#F0D394', text: '#B57B20' },
  metal: { bg: '#F2EEFF', border: '#D4C7F5', text: '#725CB5' },
  water: { bg: '#E8F4FF', border: '#B6D9FA', text: '#3A7CC2' },
};

export function BattleCardView({ card, disabled, selected, onPress }: BattleCardViewProps) {
  const elMeta = ELEMENT_META[card.element];
  const elStyle = ELEMENT_CHIP_STYLES[card.element];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.card,
        { borderColor: selected ? COLORS.primary : elStyle.border },
        disabled && styles.cardDisabled,
      ]}
    >
      <View style={styles.topRow}>
        <Text style={styles.slotLabel} numberOfLines={1}>
          {card.slotLabelKo}
        </Text>
        <View style={[styles.elBadge, { backgroundColor: elStyle.bg, borderColor: elStyle.border }]}>
          <Text style={[styles.elText, { color: elStyle.text }]}>
            {elMeta.ko}({elMeta.hanja})
          </Text>
        </View>
      </View>

      <Text style={styles.name} numberOfLines={1}>
        {card.nameKo}
      </Text>
      <Text style={styles.subtitle} numberOfLines={1}>
        {card.subtitleKo}
      </Text>

      <View style={styles.bottomRow}>
        <View style={styles.skillBadge}>
          <Text style={styles.skillLabel} numberOfLines={1}>
            ✨ {card.skillLabelKo}
          </Text>
        </View>
        <Text style={styles.power}>{card.basePower}</Text>
      </View>
      <Text style={styles.skillDesc} numberOfLines={2}>
        {card.skillDescKo}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48.4%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.8,
    padding: 12,
    gap: 4,
    ...SHADOW.soft,
  },
  cardDisabled: {
    opacity: 0.4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 4,
  },
  slotLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
  },
  elBadge: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  elText: {
    fontSize: 11,
    fontWeight: '800',
  },
  name: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '900',
    marginTop: 2,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
  },
  skillBadge: {
    backgroundColor: COLORS.bgTintButter,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    maxWidth: '68%',
  },
  skillLabel: {
    color: COLORS.goldSoft,
    fontSize: 11,
    fontWeight: '800',
  },
  power: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: '900',
  },
  skillDesc: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 15,
    marginTop: 2,
  },
});
