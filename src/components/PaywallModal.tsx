import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, Crown, Lock, X } from 'lucide-react-native';
import type { UnlockModule } from '../store/useAppStore.ts';
import { COLORS, RADIUS } from '../theme/tokens.ts';

interface PaywallModalProps {
  visible: boolean;
  targetYear: number;
  requestedModule: Exclude<UnlockModule, 'allInOne'>;
  onClose: () => void;
  onPurchase: (module: UnlockModule) => void;
}

const MODULE_COPY: Record<
  Exclude<UnlockModule, 'allInOne'>,
  { title: string; desc: string; price: string }
> = {
  backCard: {
    title: '타로카드 뒷면 완전 해독',
    desc: '핵심 무기(십성·신살의 양면성), 올해 세운 돌파 전략, 사주×MBTI 반전 인사이트를 모두 해제합니다.',
    price: '990원',
  },
  career: {
    title: '직업 · 재물 커리어 리포트',
    desc: '내 원국에 최적화된 직군, 돈이 모이는 재물 구조, 번아웃 방지 파트너 성향을 분석합니다.',
    price: '990원',
  },
  fengShui: {
    title: '풍수 · 개운 스타일 점수화',
    desc: '옷 색깔·방위·행운 소품·추천 지역을 직접 조합해 실시간 사주 싱크로율 점수를 확인합니다.',
    price: '990원',
  },
};

export function PaywallModal({
  visible,
  targetYear,
  requestedModule,
  onClose,
  onPurchase,
}: PaywallModalProps) {
  const single = MODULE_COPY[requestedModule];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.badge}>
              <Crown size={14} color={COLORS.gold} />
              <Text style={styles.badgeText}>{targetYear}년 에디션 해독</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={12}>
              <X size={20} color={COLORS.textMuted} />
            </Pressable>
          </View>

          <Text style={styles.title}>{single.title}</Text>
          <Text style={styles.desc}>{single.desc}</Text>

          {/* Option 1: Single 990 KRW */}
          <Pressable
            onPress={() => onPurchase(requestedModule)}
            style={styles.singleOption}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.optionTitle}>단건 해독 열기</Text>
              <Text style={styles.optionSub}>{single.title} 1종</Text>
            </View>
            <View style={styles.priceBadge}>
              <Lock size={12} color={COLORS.goldSoft} />
              <Text style={styles.priceText}>{single.price}</Text>
            </View>
          </Pressable>

          {/* Option 2: Recommended All-In-One Pass */}
          <Pressable
            onPress={() => onPurchase('allInOne')}
            style={styles.bundleOption}
          >
            <View style={styles.recommendTag}>
              <Text style={styles.recommendTagText}>BEST · 20% 할인</Text>
            </View>
            <View style={styles.bundleTop}>
              <Text style={styles.bundleTitle}>올인원 완전 해독 패스</Text>
              <Text style={styles.bundlePrice}>2,400원</Text>
            </View>
            <View style={styles.checkList}>
              {['뒷면 핵심 상징 & 세운 완전 해독', '직업·재물 커리어 리포트', '풍수·스타일링 실시간 점수 계산기'].map(
                (item) => (
                  <View key={item} style={styles.checkRow}>
                    <Check size={13} color={COLORS.bg} />
                    <Text style={styles.checkText}>{item}</Text>
                  </View>
                )
              )}
            </View>
          </Pressable>

          <Text style={styles.footnote}>
            ※ 현재 로컬 데모 모드에서는 결제 시뮬레이션으로 즉시 잠금이 해제됩니다. (실출시 시 StoreKit / Play Billing 연동)
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 7, 15, 0.8)',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.goldBorder,
    padding: 20,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(226,184,87,0.14)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  badgeText: {
    color: COLORS.goldSoft,
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 19,
    fontWeight: '800',
  },
  desc: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  singleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
    borderRadius: RADIUS.md,
    padding: 14,
  },
  optionTitle: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  optionSub: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  priceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  priceText: {
    color: COLORS.goldSoft,
    fontSize: 13,
    fontWeight: '800',
  },
  bundleOption: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.md,
    padding: 16,
    gap: 8,
  },
  recommendTag: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.bg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  recommendTagText: {
    color: COLORS.goldSoft,
    fontSize: 10,
    fontWeight: '800',
  },
  bundleTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bundleTitle: {
    color: COLORS.bg,
    fontSize: 16,
    fontWeight: '800',
  },
  bundlePrice: {
    color: COLORS.bg,
    fontSize: 18,
    fontWeight: '900',
  },
  checkList: {
    gap: 4,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  checkText: {
    color: '#1A1405',
    fontSize: 12,
    fontWeight: '700',
  },
  footnote: {
    color: COLORS.textMuted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 2,
  },
});
