import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Briefcase,
  Compass,
  Download,
  Edit3,
  Lock,
  Share2,
  Sparkles,
  Unlock,
  Wand2,
} from 'lucide-react-native';
import { FengShuiScorer } from '../components/FengShuiScorer.tsx';
import { PaywallModal } from '../components/PaywallModal.tsx';
import { TarotFlipCard } from '../components/TarotFlipCard.tsx';
import { getAnnualPillar } from '../engine/manseEngine.ts';
import { isSupabaseConfigured } from '../services/supabase.ts';
import { useAppStore, type UnlockModule } from '../store/useAppStore.ts';
import { COLORS, FONT, RADIUS, SHADOW } from '../theme/tokens.ts';
import { downloadBackCardPngOnWeb, shareTarotCardSummary } from '../utils/cardShare.ts';

const EDITION_YEARS = [2026, 2027, 2028] as const;

export function MyCardScreen() {
  const {
    profile,
    selectedYear,
    analysis,
    generatedCards,
    isGeneratingCard,
    unlocksByYear,
    setSelectedYear,
    generateCardForSelectedYear,
    unlockModule,
    resetOnboarding,
  } = useAppStore();

  const [activeDlcTab, setActiveDlcTab] = useState<'none' | 'career' | 'fengShui'>('none');
  const [paywallTarget, setPaywallTarget] = useState<Exclude<UnlockModule, 'allInOne'> | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3400);
  };

  const unlocks = unlocksByYear[selectedYear] ?? {
    backCard: false,
    career: false,
    fengShui: false,
  };
  const generated = generatedCards[selectedYear];

  const handleOpenDlc = (tab: 'career' | 'fengShui') => {
    setActiveDlcTab(tab);
    if ((tab === 'career' && !unlocks.career) || (tab === 'fengShui' && !unlocks.fengShui)) {
      setPaywallTarget(tab);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Cozy Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>🌸 나의 사주 꼬마 수호령</Text>
          <Text style={styles.title}>{profile.nickname}님의 카드</Text>
        </View>
        <Pressable onPress={resetOnboarding} style={styles.editBtn}>
          <Edit3 size={14} color={COLORS.primary} />
          <Text style={styles.editBtnText}>생일 바꾸기</Text>
        </Pressable>
      </View>

      {/* Yearly Edition Switcher */}
      <View style={styles.yearRow}>
        {EDITION_YEARS.map((yr) => {
          const seun = getAnnualPillar(yr);
          const active = yr === selectedYear;
          return (
            <Pressable
              key={yr}
              onPress={() => setSelectedYear(yr)}
              style={[styles.yearPill, active && styles.yearPillActive]}
            >
              <Text style={[styles.yearText, active && styles.yearTextActive]}>
                {yr}년 ({seun.hangul})
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Adorable 3D Flip Tarot Card */}
      <TarotFlipCard
        analysis={analysis}
        frontImageUri={generated?.imageUri ?? null}
        isBackUnlocked={unlocks.backCard}
        onPressUnlockBack={() => setPaywallTarget('backCard')}
      />

      {/* Friendly Summary Banner below Card */}
      <View style={styles.summaryStrip}>
        <Text style={styles.summaryStripTitle}>✨ {analysis.titleKo}</Text>
        <Text style={styles.summaryStripDesc}>{analysis.oneLiner}</Text>
      </View>

      {/* AI Watercolor Art & Share Buttons */}
      <View style={styles.actionStack}>
        <Pressable
          onPress={generateCardForSelectedYear}
          disabled={isGeneratingCard}
          style={styles.generateBtn}
        >
          {isGeneratingCard ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <Wand2 size={16} color={COLORS.white} />
          )}
          <Text style={styles.generateBtnText}>
            {isGeneratingCard
              ? '동화 수채화 그림 그리는 중...'
              : `${selectedYear}년 AI 수채화 일러스트 새로 그리기`}
          </Text>
        </Pressable>

        <View style={styles.shareRow}>
          <Pressable
            onPress={async () => {
              const msg = await shareTarotCardSummary(profile.nickname, analysis);
              showToast(msg);
            }}
            style={styles.shareBtn}
          >
            <Share2 size={15} color={COLORS.primary} />
            <Text style={styles.shareBtnText}>카톡·SNS 공유</Text>
          </Pressable>
          <Pressable
            onPress={async () => {
              const msg = await downloadBackCardPngOnWeb(profile.nickname, analysis, unlocks.backCard);
              showToast(msg);
            }}
            style={styles.shareBtn}
          >
            <Download size={15} color={COLORS.primary} />
            <Text style={styles.shareBtnText}>풀이 카드 저장</Text>
          </Pressable>
        </View>
      </View>

      {toastMsg && <Text style={styles.toastBanner}>🍑 {toastMsg}</Text>}
      {generated?.errorNotice && (
        <Text style={styles.noticeBanner}>💡 {generated.errorNotice}</Text>
      )}
      <Text style={styles.sourceCaption}>
        {isSupabaseConfigured
          ? '🟢 서버 연동됨 · AI 수채화 생성 준비 완료'
          : '🌷 기본 꼬마 수호령 프리뷰 모드'}
      </Text>

      {/* 990 KRW Micro-DLC Section */}
      <Text style={styles.sectionTitle}>🎁 더 자세히 보는 맞춤 풀이 (각 990원)</Text>
      <View style={styles.dlcRow}>
        <Pressable
          onPress={() => handleOpenDlc('career')}
          style={[styles.dlcCard, activeDlcTab === 'career' && styles.dlcCardActive]}
        >
          <View style={styles.dlcTop}>
            <View style={styles.dlcIconWrap}>
              <Briefcase size={18} color={COLORS.primary} />
            </View>
            {unlocks.career ? (
              <Unlock size={15} color={COLORS.emerald} />
            ) : (
              <Lock size={15} color={COLORS.textMuted} />
            )}
          </View>
          <Text style={styles.dlcTitle}>직업 · 재물복</Text>
          <Text style={styles.dlcSub}>
            {unlocks.career ? '열림 · 눌러서 보기' : '990원 · 적성과 돈복'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => handleOpenDlc('fengShui')}
          style={[styles.dlcCard, activeDlcTab === 'fengShui' && styles.dlcCardActive]}
        >
          <View style={styles.dlcTop}>
            <View style={[styles.dlcIconWrap, { backgroundColor: COLORS.bgTintButter }]}>
              <Compass size={18} color={COLORS.gold} />
            </View>
            {unlocks.fengShui ? (
              <Unlock size={15} color={COLORS.emerald} />
            ) : (
              <Lock size={15} color={COLORS.textMuted} />
            )}
          </View>
          <Text style={styles.dlcTitle}>행운 스타일 · 풍수</Text>
          <Text style={styles.dlcSub}>
            {unlocks.fengShui ? '열림 · 점수 계산기' : '990원 · 색·소품·방위'}
          </Text>
        </Pressable>
      </View>

      {/* Unlocked Career Panel */}
      {activeDlcTab === 'career' && unlocks.career && (
        <View style={styles.panel}>
          <View style={styles.panelHeader}>
            <Sparkles size={16} color={COLORS.primary} />
            <Text style={styles.panelTitle}>{analysis.career.headline}</Text>
          </View>
          <Text style={styles.roleTag}>잘 어울리는 역할 · {analysis.career.archetypeRole}</Text>
          <View style={styles.tagWrap}>
            {analysis.career.recommendedFields.map((f) => (
              <View key={f} style={styles.fieldChip}>
                <Text style={styles.fieldChipText}>{f}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.panelLine}>
            <Text style={styles.panelStrong}>💰 재물복 흐름: </Text>
            {analysis.career.wealthStyle}
          </Text>
          <Text style={styles.panelLine}>
            <Text style={styles.panelStrong}>🌷 따뜻한 조언: </Text>
            {analysis.career.cautionTip}
          </Text>
        </View>
      )}

      {/* Unlocked Interactive Feng Shui Panel */}
      {activeDlcTab === 'fengShui' && unlocks.fengShui && (
        <View style={styles.panel}>
          <FengShuiScorer profile={analysis.fengShui} />
        </View>
      )}

      <Text style={styles.footerDisclaimer}>
        ※ 해마다 바뀌는 세운(올해의 기운)에 맞춰 카드가 달라져요. 마음의 위안과 재미로 즐겨 주세요.
      </Text>

      <PaywallModal
        visible={paywallTarget !== null}
        targetYear={selectedYear}
        requestedModule={paywallTarget ?? 'backCard'}
        onClose={() => setPaywallTarget(null)}
        onPurchase={(mod) => {
          unlockModule(selectedYear, mod);
          setPaywallTarget(null);
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 18, paddingBottom: 40, gap: 14 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  title: { color: COLORS.textPrimary, fontSize: FONT.xl, fontWeight: '900', marginTop: 2 },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.white,
    borderWidth: 1.4,
    borderColor: COLORS.goldBorder,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
  },
  editBtnText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  yearRow: { flexDirection: 'row', gap: 8 },
  yearPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1.4,
    borderColor: COLORS.goldMuted,
    alignItems: 'center',
  },
  yearPillActive: { backgroundColor: COLORS.bgTintPink, borderColor: COLORS.primary },
  yearText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '800' },
  yearTextActive: { color: COLORS.primary },
  summaryStrip: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.4,
    borderColor: COLORS.goldMuted,
    padding: 15,
    gap: 4,
    alignItems: 'center',
  },
  summaryStripTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '900' },
  summaryStripDesc: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19, textAlign: 'center' },
  actionStack: { alignItems: 'center', gap: 9 },
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    ...SHADOW.soft,
  },
  generateBtnText: { color: COLORS.white, fontSize: FONT.sm, fontWeight: '900' },
  shareRow: { flexDirection: 'row', gap: 8, width: '100%', maxWidth: 360 },
  shareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.white,
    borderWidth: 1.4,
    borderColor: COLORS.goldBorder,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
  },
  shareBtnText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  toastBanner: {
    color: COLORS.primary,
    backgroundColor: COLORS.bgTintPink,
    borderWidth: 1,
    borderColor: COLORS.primarySoft,
    borderRadius: RADIUS.sm,
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  noticeBanner: {
    color: COLORS.goldSoft,
    backgroundColor: COLORS.bgTintButter,
    borderRadius: RADIUS.sm,
    padding: 10,
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
  },
  sourceCaption: { color: COLORS.textMuted, fontSize: 12, textAlign: 'center' },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '900', marginTop: 4 },
  dlcRow: { flexDirection: 'row', gap: 10 },
  dlcCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.goldMuted,
    padding: 15,
    gap: 7,
    ...SHADOW.soft,
  },
  dlcCardActive: { borderColor: COLORS.primary, backgroundColor: '#FFFDFB' },
  dlcTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dlcIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.bgTintPink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dlcTitle: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '900' },
  dlcSub: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  panel: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.goldBorder,
    padding: 17,
    gap: 11,
    ...SHADOW.soft,
  },
  panelHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  panelTitle: { color: COLORS.primary, fontSize: 16, fontWeight: '900' },
  roleTag: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  tagWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  fieldChip: {
    backgroundColor: COLORS.bgTintPink,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  fieldChipText: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  panelLine: { color: COLORS.textPrimary, fontSize: 14, lineHeight: 21 },
  panelStrong: { fontWeight: '900' },
  footerDisclaimer: { color: COLORS.textMuted, fontSize: 12, textAlign: 'center', lineHeight: 18 },
});
