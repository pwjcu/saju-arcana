// Secure Tarot Card Generation Service
// Security rule (enforced after cross-model audit):
// NEVER embed an OpenAI API key in client EXPO_PUBLIC_* variables!
// Production calls go strictly through the authenticated Supabase Edge Function `generate-tarot-card`.
// When Supabase is not configured locally, the app runs seamlessly in deterministic local preview mode.

import type { SajuAnalysis } from '../engine/sajuAnalyzer.ts';
import { buildTarotCardPrompt } from '../engine/tarotPromptBuilder.ts';
import { isSupabaseConfigured, supabase } from './supabase.ts';

export interface GeneratedCardResult {
  imageUri: string | null;
  imagePrompt: string;
  titleKo: string;
  titleEn: string;
  oneLiner: string;
  source: 'supabase-edge' | 'local-preview';
  errorNotice?: string;
}

export async function generateTarotCardArtwork(
  analysis: SajuAnalysis,
  profileId?: string
): Promise<GeneratedCardResult> {
  const promptPayload = buildTarotCardPrompt(analysis);

  // 1. Secure Server Path: Authenticated Supabase Edge Function
  if (isSupabaseConfigured && supabase && profileId) {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData.session) {
        const { data, error } = await supabase.functions.invoke('generate-tarot-card', {
          body: {
            profileId,
            targetYear: analysis.manse.seunYear,
            basePrompt: promptPayload.imagePrompt,
            sajuSummary: {
              pillars: {
                year: analysis.manse.yearPillar.label,
                month: analysis.manse.monthPillar.label,
                day: analysis.manse.dayPillar.label,
                hour: analysis.manse.hourPillar?.label ?? null,
              },
              isTimeUnknown: analysis.manse.isTimeUnknown,
              dayMaster: analysis.manse.dayMaster.hanja,
              zodiac: analysis.manse.zodiacAnimalKo,
              dominantTenGod: analysis.dominantTenGod,
              elementsPct: analysis.elementsPct,
            },
            generateImage: true,
          },
        });

        if (!error && data?.frontImageUrl) {
          return {
            imageUri: data.frontImageUrl,
            imagePrompt: promptPayload.imagePrompt,
            titleKo: data.narrative?.titleKo ?? analysis.titleKo,
            titleEn: data.narrative?.titleEn ?? analysis.titleEn,
            oneLiner: data.narrative?.oneLiner ?? analysis.oneLiner,
            source: 'supabase-edge',
          };
        }

        let notice = error?.message ?? '서버 응답이 지연되어 동적 아르카나 프리뷰로 표시합니다.';
        if (error && 'context' in error && error.context) {
          try {
            const errBody = await (error.context as Response).json();
            if (errBody?.error) notice = String(errBody.error);
          } catch {
            // Keep default notice
          }
        }
        return {
          imageUri: null,
          imagePrompt: promptPayload.imagePrompt,
          titleKo: analysis.titleKo,
          titleEn: analysis.titleEn,
          oneLiner: analysis.oneLiner,
          source: 'local-preview',
          errorNotice: notice,
        };
      }
    } catch {
      return {
        imageUri: null,
        imagePrompt: promptPayload.imagePrompt,
        titleKo: analysis.titleKo,
        titleEn: analysis.titleEn,
        oneLiner: analysis.oneLiner,
        source: 'local-preview',
        errorNotice: '네트워크 연결을 확인해 주세요. 로컬 프리뷰 카드로 표시합니다.',
      };
    }
  }

  // 2. Instant Local Preview Mode (zero API keys bundled in client!)
  return {
    imageUri: null,
    imagePrompt: promptPayload.imagePrompt,
    titleKo: analysis.titleKo,
    titleEn: analysis.titleEn,
    oneLiner: analysis.oneLiner,
    source: 'local-preview',
  };
}
