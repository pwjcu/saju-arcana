import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ELEMENT_META } from '../data/myeongriReference.ts';
import type { BattleCard } from '../engine/battleEngine.ts';
import { COLORS, RADIUS } from '../theme/tokens.ts';

interface BattleCardViewProps {
  card: BattleCard;
  disabled?: boolean;
  selected?: boolean;
  onPress?: () => void;
}

export function BattleCardView({ card, disabled, selected, onPress }: BattleCardViewProps) {
  const elMeta = ELEMENT_META[card.element];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.card,
        { borderColor: selected ? COLORS.gold : elMeta.color },
        disabled && styles.cardDisabled,
      ]}
    >
      <View style={styles.topRow}>
        <Text style={styles.slotLabel} numberOfLines={1}>
          {card.slotLabelKo}
        </Text>
        <View style={[styles.elBadge, { backgroundColor: `${elMeta.color}25`, borderColor: elMeta.color }]}>
          <Text style={[styles.elText, { color: elMeta.color }]}>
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
            {card.skillLabelKo}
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
    width: '48.5%',
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1.2,
    padding: 11,
    gap: 4,
  },
  cardDisabled: {
    opacity: 0.35,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 4,
  },
  slotLabel: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '700',
    flex: 1,
  },
  elBadge: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  elText: {
    fontSize: 10,
    fontWeight: '800',
  },
  name: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  skillBadge: {
    backgroundColor: 'rgba(226,184,87,0.14)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    maxWidth: '68%',
  },
  skillLabel: {
    color: COLORS.goldSoft,
    fontSize: 10,
    fontWeight: '800',
  },
  power: {
    color: COLORS.goldSoft,
    fontSize: 18,
    fontWeight: '900',
  },
  skillDesc: {
    color: COLORS.textMuted,
    fontSize: 10,
    lineHeight: 14,
    marginTop: 2,
  },
});
