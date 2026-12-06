-- Fix PostgreSQL table-level UPDATE override so authenticated users can ONLY update editable profile columns
-- and can NEVER tamper with battle_rating, battle_wins, battle_losses, rarity_index, or server pillars!

revoke update on public.saju_profiles from authenticated;

grant update (
  nickname,
  gender,
  birth_date,
  birth_time,
  is_time_unknown,
  mbti,
  blood_type,
  nationality,
  match_opt_in,
  leaderboard_opt_in,
  match_purpose
) on public.saju_profiles to authenticated;
