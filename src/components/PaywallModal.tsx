import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, Crown, Lock, X } from 'lucide-react-native';
import type { UnlockModule } from '../store/useAppStore.ts';
import { COLORS, FONT, RADIUS, SHADOW } from '../theme/tokens.ts';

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
    title: '뒷면 상세 풀이 전부 열기',
    desc: '지금 지나가는 10년 대운 흐름, 숨은 재능(공망), 올해 돌파 전략, 사주×MBTI 풀이까지 모두 확인해요.',
    price: '990원',
  },
  career: {
    title: '직업 · 재물복 풀이 열기',
    desc: '내 사주와 잘 맞는 일, 돈이 잘 모이는 재물 스타일, 함께하면 좋은 파트너 성향을 쉽게 알려드려요.',
    price: '990원',
  },
  fengShui: {
    title: '행운 스타일 · 풍수 점수 열기',
    desc: '오늘 입는 옷 색깔·방위·행운 소품·잘 맞는 동네를 톡톡 눌러 내 사주와의 행운 점수를 확인해요.',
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
              <Crown size={14} color={COLORS.primary} />
              <Text style={styles.badgeText}>{targetYear}년 에디션 풀이</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={14} style={styles.closeBtn}>
              <X size={20} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <Text style={styles.title}>{single.title}</Text>
          <Text style={styles.desc}>{single.desc}</Text>

          <Pressable onPress={() => onPurchase(requestedModule)} style={styles.singleOption}>
            <View style={{ flex: 1 }}>
              <Text style={styles.optionTitle}>이 풀이만 가볍게 열기</Text>
              <Text style={styles.optionSub}>{single.title} 1종</Text>
            </View>
            <View style={styles.priceBadge}>
              <Lock size={13} color={COLORS.primary} />
              <Text style={styles.priceText}>{single.price}</Text>
            </View>
          </Pressable>

          <Pressable onPress={() => onPurchase('allInOne')} style={styles.bundleOption}>
            <View style={styles.recommendTag}>
              <Text style={styles.recommendTagText}>🍑 가장 인기 · 20% 할인</Text>
            </View>
            <View style={styles.bundleTop}>
              <Text style={styles.bundleTitle}>올인원 전체 풀이 패스</Text>
              <Text style={styles.bundlePrice}>2,400원</Text>
            </View>
            <View style={styles.checkList}>
              {[
                '뒷면 10년 대운·공망·세운 전체 풀이',
                '직업·재물복 맞춤 리포트',
                '옷 색·방위·소품 실시간 풍수 점수표',
              ].map((item) => (
                <View key={item} style={styles.checkRow}>
                  <Check size={14} color={COLORS.white} />
                  <Text style={styles.checkText}>{item}</Text>
                </View>
              ))}
            </View>
          </Pressable>

          <Text style={styles.footnote}>
            ※ 미리보기 버전에서는 버튼을 누르면 체험용으로 바로 열립니다.
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(58, 40, 34, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: COLORS.goldBorder,
    padding: 22,
    gap: 14,
    ...SHADOW.card,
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
    backgroundColor: COLORS.bgTintPink,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  badgeText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 4,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 21,
    fontWeight: '900',
  },
  desc: {
    color: COLORS.textSecondary,
    fontSize: FONT.sm,
    lineHeight: 21,
  },
  singleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderWidth: 1.5,
    borderColor: COLORS.goldBorder,
    borderRadius: RADIUS.md,
    padding: 16,
  },
  optionTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT.md,
    fontWeight: '800',
  },
  optionSub: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  priceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.white,
    borderWidth: 1.2,
    borderColor: COLORS.primarySoft,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  priceText: {
    color: COLORS.primary,
    fontSize: FONT.sm,
    fontWeight: '900',
  },
  bundleOption: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: 18,
    gap: 9,
    ...SHADOW.soft,
  },
  recommendTag: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  recommendTagText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '800',
  },
  bundleTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bundleTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '900',
  },
  bundlePrice: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '900',
  },
  checkList: {
    gap: 5,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  checkText: {
    color: '#FFF8F5',
    fontSize: 13,
    fontWeight: '700',
  },
  footnote: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
});
