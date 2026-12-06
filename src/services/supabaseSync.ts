// Supabase Session & Profile Sync Helper
// Handles automatic anonymous sign-in (so zero-friction onboarding works seamlessly)
// and persists the user's private Saju profile so `generate-tarot-card` Edge Function has a valid owned `profileId`.

import type { SajuAnalysis } from '../engine/sajuAnalyzer.ts';
import type { UserProfile } from '../store/useAppStore.ts';
import { isSupabaseConfigured, supabase } from './supabase.ts';

export async function ensureSupabaseProfileSynced(
  profile: UserProfile,
  analysis: SajuAnalysis
): Promise<{ userId: string; profileId: string } | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  try {
    let { data: sessionRes } = await supabase.auth.getSession();
    if (!sessionRes.session) {
      const { data: anonData, error: anonErr } = await supabase.auth.signInAnonymously();
      if (anonErr || !anonData.user) return null;
      sessionRes = { session: anonData.session };
    }

    const userId = sessionRes.session?.user?.id;
    if (!userId) return null;

    const pad = (n: number) => String(n).padStart(2, '0');
    const birthDate = `${profile.birth.year}-${pad(profile.birth.month)}-${pad(profile.birth.day)}`;
    const birthTime =
      profile.birth.isTimeUnknown || profile.birth.hour === null || profile.birth.hour === undefined
        ? null
        : `${pad(profile.birth.hour)}:${pad(profile.birth.minute ?? 0)}:00`;

    const { data: existing } = await supabase
      .from('saju_profiles')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle();

    if (existing?.id) {
      await supabase
        .from('saju_profiles')
        .update({
          nickname: profile.nickname,
          gender: profile.birth.gender,
          birth_date: birthDate,
          birth_time: birthTime,
          is_time_unknown: Boolean(profile.birth.isTimeUnknown),
          mbti: profile.mbti,
          blood_type: profile.bloodType,
          nationality: profile.nationality,
        })
        .eq('id', existing.id);
      return { userId, profileId: existing.id };
    }

    const { data: inserted, error: insertErr } = await supabase
      .from('saju_profiles')
      .insert({
        user_id: userId,
        nickname: profile.nickname,
        gender: profile.birth.gender,
        birth_date: birthDate,
        birth_time: birthTime,
        is_time_unknown: Boolean(profile.birth.isTimeUnknown),
        mbti: profile.mbti,
        blood_type: profile.bloodType,
        nationality: profile.nationality,
        year_pillar: analysis.manse.yearPillar.label,
        month_pillar: analysis.manse.monthPillar.label,
        day_pillar: analysis.manse.dayPillar.label,
        hour_pillar: analysis.manse.hourPillar?.label ?? null,
        day_master: analysis.manse.dayMaster.hanja,
        zodiac_animal: analysis.manse.zodiacAnimalKo,
        elements_pct: analysis.elementsPct,
        rarity_index: analysis.rarityPct,
      })
      .select('id')
      .single();

    if (insertErr || !inserted?.id) return null;
    return { userId, profileId: inserted.id };
  } catch {
    return null;
  }
}
