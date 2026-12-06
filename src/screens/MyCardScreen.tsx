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
import { COLORS, RADIUS } from '../theme/tokens.ts';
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
    setTimeout(() => setToastMsg(null), 3200);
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
      {/* Minimal Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>MY SAJU ARCANA</Text>
          <Text style={styles.title}>{profile.nickname}님의 아르카나</Text>
        </View>
        <Pressable onPress={resetOnboarding} style={styles.editBtn}>
          <Edit3 size={14} color={COLORS.gold} />
          <Text style={styles.editBtnText}>정보 수정</Text>
        </Pressable>
      </View>

      {/* Yearly Seun Edition Switcher (해마다 바뀌는 외부 기운 반영) */}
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
                {yr} · {seun.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Main 3D Flip Tarot Card */}
      <TarotFlipCard
        analysis={analysis}
        frontImageUri={generated?.imageUri ?? null}
        isBackUnlocked={unlocks.backCard}
        onPressUnlockBack={() => setPaywallTarget('backCard')}
      />

      {/* Generate / Refresh AI Front Art & Share / Export Controls */}
      <View style={styles.actionStack}>
        <Pressable
          onPress={generateCardForSelectedYear}
          disabled={isGeneratingCard}
          style={styles.generateBtn}
        >
          {isGeneratingCard ? (
            <ActivityIndicator size="small" color={COLORS.goldSoft} />
          ) : (
            <Wand2 size={15} color={COLORS.goldSoft} />
          )}
          <Text style={styles.generateBtnText}>
            {isGeneratingCard
              ? 'OpenAI 타로카드 생성 중...'
              : `${selectedYear}년 세운 반영 AI 앞면 생성`}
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
            <Share2 size={14} color={COLORS.goldSoft} />
            <Text style={styles.shareBtnText}>카드 공유</Text>
          </Pressable>
          <Pressable
            onPress={async () => {
              const msg = await downloadBackCardPngOnWeb(profile.nickname, analysis, unlocks.backCard);
              showToast(msg);
            }}
            style={styles.shareBtn}
          >
            <Download size={14} color={COLORS.goldSoft} />
            <Text style={styles.shareBtnText}>뒷면 PNG 저장</Text>
          </Pressable>
        </View>
      </View>

      {toastMsg && <Text style={styles.toastBanner}>✨ {toastMsg}</Text>}

      <Text style={styles.sourceCaption}>
        {isSupabaseConfigured
          ? '🟢 Supabase + OpenAI 실연동 활성'
          : '🟡 로컬 프리뷰 모드 (.env 설정 시 OpenAI gpt-image-1 실연동)'}
        {generated?.errorNotice ? ` · ${generated.errorNotice}` : ''}
      </Text>

      {/* 990 KRW Micro-DLC Section: Career & Feng Shui */}
      <Text style={styles.sectionTitle}>심화 해독 확장팩 (각 990원)</Text>
      <View style={styles.dlcRow}>
        <Pressable
          onPress={() => handleOpenDlc('career')}
          style={[styles.dlcCard, activeDlcTab === 'career' && styles.dlcCardActive]}
        >
          <View style={styles.dlcTop}>
            <Briefcase size={16} color={COLORS.gold} />
            {unlocks.career ? (
              <Unlock size={13} color={COLORS.emerald} />
            ) : (
              <Lock size={13} color={COLORS.textMuted} />
            )}
          </View>
          <Text style={styles.dlcTitle}>직업 · 재물 추천</Text>
          <Text style={styles.dlcSub}>
            {unlocks.career ? '해독 완료 · 눌러서 보기' : '990원 · 적성 & 수익 구조'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => handleOpenDlc('fengShui')}
          style={[styles.dlcCard, activeDlcTab === 'fengShui' && styles.dlcCardActive]}
        >
          <View style={styles.dlcTop}>
            <Compass size={16} color={COLORS.gold} />
            {unlocks.fengShui ? (
              <Unlock size={13} color={COLORS.emerald} />
            ) : (
              <Lock size={13} color={COLORS.textMuted} />
            )}
          </View>
          <Text style={styles.dlcTitle}>풍수 · 개운 점수화</Text>
          <Text style={styles.dlcSub}>
            {unlocks.fengShui ? '해독 완료 · 점수 계산기' : '990원 · 색·물건·방위·지역'}
          </Text>
        </Pressable>
      </View>

      {/* Unlocked Career Panel */}
      {activeDlcTab === 'career' && unlocks.career && (
        <View style={styles.panel}>
          <View style={styles.panelHeader}>
            <Sparkles size={15} color={COLORS.gold} />
            <Text style={styles.panelTitle}>{analysis.career.headline}</Text>
          </View>
          <Text style={styles.roleTag}>최적 포지션 · {analysis.career.archetypeRole}</Text>
          <View style={styles.tagWrap}>
            {analysis.career.recommendedFields.map((f) => (
              <View key={f} style={styles.fieldChip}>
                <Text style={styles.fieldChipText}>{f}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.panelLine}>
            <Text style={styles.panelStrong}>재물 흐름: </Text>
            {analysis.career.wealthStyle}
          </Text>
          <Text style={styles.panelLine}>
            <Text style={styles.panelStrong}>보완 조언: </Text>
            {analysis.career.cautionTip}
          </Text>
        </View>
      )}

      {/* Unlocked Interactive Feng Shui Scorer Panel */}
      {activeDlcTab === 'fengShui' && unlocks.fengShui && (
        <View style={styles.panel}>
          <FengShuiScorer profile={analysis.fengShui} />
        </View>
      )}

      <Text style={styles.footerDisclaimer}>
        ※ 해마다 세운(외부 기운)이 달라지므로 연도별 타로카드는 매해 새롭게 변화합니다. 본 분석은 재미와 자기탐구용으로 참고해 주세요.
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
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: 18,
    paddingBottom: 36,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: {
    color: COLORS.gold,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 21,
    fontWeight: '900',
    marginTop: 2,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  editBtnText: {
    color: COLORS.goldSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  yearRow: {
    flexDirection: 'row',
    gap: 8,
  },
  yearPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
  },
  yearPillActive: {
    backgroundColor: 'rgba(226,184,87,0.18)',
    borderColor: COLORS.gold,
  },
  yearText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  yearTextActive: {
    color: COLORS.goldSoft,
  },
  actionStack: {
    alignItems: 'center',
    gap: 8,
  },
  shareRow: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    maxWidth: 340,
  },
  shareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  shareBtnText: {
    color: COLORS.goldSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  toastBanner: {
    color: COLORS.goldSoft,
    backgroundColor: 'rgba(226,184,87,0.14)',
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    borderRadius: RADIUS.sm,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    width: '100%',
    maxWidth: 340,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
  },
  generateBtnText: {
    color: COLORS.goldSoft,
    fontSize: 13,
    fontWeight: '700',
  },
  sourceCaption: {
    color: COLORS.textMuted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: -6,
  },
  sectionTitle: {
    color: COLORS.goldSoft,
    fontSize: 13,
    fontWeight: '800',
    marginTop: 6,
  },
  dlcRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dlcCard: {
    flex: 1,
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.goldMuted,
    padding: 14,
    gap: 6,
  },
  dlcCardActive: {
    borderColor: COLORS.gold,
    backgroundColor: COLORS.bgCard,
  },
  dlcTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dlcTitle: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  dlcSub: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  panel: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    padding: 16,
    gap: 10,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  panelTitle: {
    color: COLORS.goldSoft,
    fontSize: 15,
    fontWeight: '800',
  },
  roleTag: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  fieldChip: {
    backgroundColor: 'rgba(226,184,87,0.14)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  fieldChipText: {
    color: COLORS.goldSoft,
    fontSize: 11,
    fontWeight: '700',
  },
  panelLine: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  panelStrong: {
    color: COLORS.textPrimary,
    fontWeight: '800',
  },
  footerDisclaimer: {
    color: COLORS.textMuted,
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
    marginTop: 4,
  },
});
