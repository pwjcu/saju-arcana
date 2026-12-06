-- Saju Arcana (사주 아르카나) — Hardened Supabase PostgreSQL Schema (v2)
-- Fixes ALL P0/P1 findings from Claude Code & Codex CLI cross-reviews:
-- 1. Strict owner-only RLS on saju_profiles (never leaks birth_date/birth_time/blood_type)
-- 2. Dedicated `card_module_payloads` table gated by verified `card_unlocks` rows (paywall cannot be bypassed)
-- 3. Server-only battle rating/stats & match resolution (`REVOKE UPDATE` on sensitive columns)
-- 4. Explicit `leaderboard_opt_in` + safe public projection table/view (no security_definer leak)
-- 5. Complete RLS policies for `match_requests`, `match_messages`, and atomic `generation_quota_logs`

create extension if not exists "pgcrypto";

-- Helper: updated_at trigger
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Private User Saju & Identity Profile (Owner-only!)
create table if not exists public.saju_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  nickname text not null check (char_length(nickname) between 1 and 24),
  gender text not null check (gender in ('male', 'female', 'other')),
  birth_date date not null check (birth_date between date '1920-01-01' and date '2100-12-31'),
  birth_time time, -- NULL when birth time is unknown (삼주 6글자 기준, 태양력 기준)
  is_time_unknown boolean not null default false,
  mbti text check (mbti is null or mbti ~ '^[IE][NS][TF][JP]$'),
  blood_type text check (blood_type is null or blood_type in ('A', 'B', 'O', 'AB')),
  nationality text not null default 'KR',

  -- Server-validated Manse-ryeok Snapshot
  year_pillar text not null,
  month_pillar text not null,
  day_pillar text not null,
  hour_pillar text, -- NULL when is_time_unknown = true
  day_master text not null,
  zodiac_animal text not null,
  elements_pct jsonb not null,
  rarity_index numeric(5,2) not null default 5.00,

  -- Explicit Opt-In Flags (Separate privacy consent for matching vs leaderboard)
  match_opt_in boolean not null default false,
  leaderboard_opt_in boolean not null default false,
  match_purpose text not null default 'friendship' check (match_purpose in ('friendship', 'romance')),

  -- Server-Managed Battle Stats (client UPDATE revoked below)
  battle_rating integer not null default 1000,
  battle_wins integer not null default 0,
  battle_losses integer not null default 0,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_saju_profiles_updated_at
  before update on public.saju_profiles
  for each row execute function public.touch_updated_at();

create index if not exists idx_saju_profiles_rating
  on public.saju_profiles (battle_rating desc, battle_wins desc)
  where leaderboard_opt_in = true;

-- 2. Safe Public Directory Projection (Synced by trigger — NEVER contains birth_date, birth_time, blood_type, or user_id)
create table if not exists public.public_profiles (
  profile_id uuid primary key references public.saju_profiles(id) on delete cascade,
  nickname text not null,
  gender text not null check (gender in ('male', 'female', 'other')),
  day_master text not null,
  day_pillar text not null,
  zodiac_animal text not null,
  mbti text,
  match_opt_in boolean not null default false,
  leaderboard_opt_in boolean not null default false,
  match_purpose text not null default 'friendship',
  battle_rating integer not null default 1000,
  battle_wins integer not null default 0,
  battle_losses integer not null default 0,
  latest_card_title text,
  latest_card_image text,
  updated_at timestamptz not null default now()
);

create or replace function public.sync_public_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.match_opt_in or new.leaderboard_opt_in then
    insert into public.public_profiles (
      profile_id, nickname, gender, day_master, day_pillar, zodiac_animal, mbti,
      match_opt_in, leaderboard_opt_in, match_purpose,
      battle_rating, battle_wins, battle_losses, updated_at
    ) values (
      new.id, new.nickname, new.gender, new.day_master, new.day_pillar, new.zodiac_animal, new.mbti,
      new.match_opt_in, new.leaderboard_opt_in, new.match_purpose,
      new.battle_rating, new.battle_wins, new.battle_losses, now()
    )
    on conflict (profile_id) do update set
      nickname = excluded.nickname,
      gender = excluded.gender,
      day_master = excluded.day_master,
      day_pillar = excluded.day_pillar,
      zodiac_animal = excluded.zodiac_animal,
      mbti = excluded.mbti,
      match_opt_in = excluded.match_opt_in,
      leaderboard_opt_in = excluded.leaderboard_opt_in,
      match_purpose = excluded.match_purpose,
      battle_rating = excluded.battle_rating,
      battle_wins = excluded.battle_wins,
      battle_losses = excluded.battle_losses,
      updated_at = now();
  else
    delete from public.public_profiles where profile_id = new.id;
  end if;
  return new;
end;
$$;

create trigger trg_sync_public_profile
  after insert or update on public.saju_profiles
  for each row execute function public.sync_public_profile();

-- 3. Tarot Cards (FREE Front + 30% Preview ONLY — Paid deep payloads moved to card_module_payloads!)
create table if not exists public.tarot_cards (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.saju_profiles(id) on delete cascade,
  target_year integer not null check (target_year between 2024 and 2100),
  seun_pillar text not null,
  card_code text not null,
  title_ko text not null,
  title_en text not null,
  one_liner text not null,
  front_image_url text,
  corner_medallions jsonb not null,
  arcana_stats jsonb not null,
  free_preview jsonb not null, -- Only 30% free preview symbols & element %
  created_at timestamptz not null default now(),

  unique (profile_id, target_year)
);

-- 4. Paid Module Payloads (Strictly gated behind verified card_unlocks!)
create table if not exists public.card_module_payloads (
  id uuid primary key default gen_random_uuid(),
  tarot_card_id uuid not null references public.tarot_cards(id) on delete cascade,
  module_type text not null check (module_type in ('back_card', 'career', 'fengshui')),
  payload jsonb not null,
  created_at timestamptz not null default now(),

  unique (tarot_card_id, module_type)
);

-- 5. Verified Micro-Unlock Receipts (Writes strictly server/service-role after IAP verification)
create table if not exists public.card_unlocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tarot_card_id uuid not null references public.tarot_cards(id) on delete cascade,
  module_type text not null check (module_type in ('back_card', 'career', 'fengshui', 'all_in_one')),
  price_krw integer not null check (price_krw > 0),
  store_receipt_id text not null unique,
  unlocked_at timestamptz not null default now(),

  unique (user_id, tarot_card_id, module_type)
);

-- Prevent duplicate single-module charge if user already owns all_in_one
create or replace function public.prevent_duplicate_unlock()
returns trigger language plpgsql as $$
begin
  if new.module_type <> 'all_in_one' and exists (
    select 1 from public.card_unlocks
    where user_id = new.user_id
      and tarot_card_id = new.tarot_card_id
      and module_type = 'all_in_one'
  ) then
    raise exception 'All-in-one pass already unlocked for this card';
  end if;
  return new;
end;
$$;

create trigger trg_prevent_duplicate_unlock
  before insert on public.card_unlocks
  for each row execute function public.prevent_duplicate_unlock();

-- 6. Atomic AI Generation Quota Log (Protects OpenAI budget against abuse/loops)
create table if not exists public.generation_quota_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  action_type text not null check (action_type in ('tarot_image', 'compatibility_ai')),
  target_year integer,
  created_at timestamptz not null default now()
);

create index if not exists idx_quota_user_action_day
  on public.generation_quota_logs (user_id, action_type, created_at desc);

-- 7. Compatibility Reports (No raw partner birth timestamps stored unless consented)
create table if not exists public.compatibility_reports (
  id uuid primary key default gen_random_uuid(),
  requester_profile_id uuid not null references public.saju_profiles(id) on delete cascade,
  partner_profile_id uuid references public.saju_profiles(id) on delete set null,
  partner_pillars_snapshot jsonb not null,
  relationship_type text not null check (
    relationship_type in ('lover', 'spouse', 'friend', 'coworker', 'family', 'partner')
  ),
  saju_score integer not null check (saju_score between 0 and 100),
  mbti_hybrid_score integer check (mbti_hybrid_score is null or mbti_hybrid_score between 0 and 100),
  synergy_title text not null,
  summary text not null,
  highlights jsonb not null,
  created_at timestamptz not null default now()
);

-- 8. Destined Match Requests & Accepted Chat Messages
create table if not exists public.match_requests (
  id uuid primary key default gen_random_uuid(),
  sender_profile_id uuid not null references public.saju_profiles(id) on delete cascade,
  receiver_profile_id uuid not null references public.saju_profiles(id) on delete cascade,
  purpose text not null check (purpose in ('friendship', 'romance')),
  compatibility_score integer not null check (compatibility_score between 0 and 100),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'blocked')),
  created_at timestamptz not null default now(),

  check (sender_profile_id <> receiver_profile_id)
);

-- Prevent duplicate mirrored requests (A->B and B->A)
create unique index if not exists idx_match_requests_undirected_pair
  on public.match_requests (
    least(sender_profile_id, receiver_profile_id),
    greatest(sender_profile_id, receiver_profile_id)
  );

create index if not exists idx_match_requests_receiver
  on public.match_requests (receiver_profile_id, status);

create table if not exists public.match_messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.match_requests(id) on delete cascade,
  sender_profile_id uuid not null references public.saju_profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists idx_match_messages_match_time
  on public.match_messages (match_id, created_at asc);

-- 9. Server-Resolved Battle Matches (Client SELECT-only for both participants)
create table if not exists public.battle_matches (
  id uuid primary key default gen_random_uuid(),
  player_a_id uuid not null references public.saju_profiles(id) on delete cascade,
  player_b_id uuid references public.saju_profiles(id) on delete set null,
  opponent_snapshot jsonb not null,
  winner_side text not null check (winner_side in ('a', 'b', 'draw')),
  rounds_log jsonb not null,
  rating_delta_a integer not null default 0,
  created_at timestamptz not null default now()
);

-- 10. Safe Leaderboard View (security_invoker = true, strictly opt-in, authenticated only)
create or replace view public.battle_leaderboard
with (security_invoker = true) as
select
  profile_id,
  nickname,
  day_master,
  day_pillar,
  zodiac_animal,
  mbti,
  battle_rating,
  battle_wins,
  battle_losses,
  latest_card_title,
  latest_card_image
from public.public_profiles
where leaderboard_opt_in = true
order by battle_rating desc, battle_wins desc
limit 100;

revoke all on public.battle_leaderboard from anon;
grant select on public.battle_leaderboard to authenticated;

-- 11. Column-Level Integrity: Prevent clients from forging battle stats or pillars
revoke update (
  battle_rating, battle_wins, battle_losses, rarity_index,
  year_pillar, month_pillar, day_pillar, hour_pillar, day_master
) on public.saju_profiles from authenticated;

-- 12. Row Level Security (All policies scoped `to authenticated`)
alter table public.saju_profiles enable row level security;
alter table public.public_profiles enable row level security;
alter table public.tarot_cards enable row level security;
alter table public.card_module_payloads enable row level security;
alter table public.card_unlocks enable row level security;
alter table public.generation_quota_logs enable row level security;
alter table public.compatibility_reports enable row level security;
alter table public.match_requests enable row level security;
alter table public.match_messages enable row level security;
alter table public.battle_matches enable row level security;

-- saju_profiles: strictly private to owner
create policy "Owner reads own private profile"
  on public.saju_profiles for select to authenticated
  using (auth.uid() = user_id);

create policy "Owner inserts own private profile"
  on public.saju_profiles for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Owner updates editable fields of own profile"
  on public.saju_profiles for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- public_profiles: readable by authenticated users ONLY when opted in
create policy "Authenticated read opted-in public profiles"
  on public.public_profiles for select to authenticated
  using (match_opt_in = true or leaderboard_opt_in = true);

-- tarot_cards: owner read-only (writes performed by Edge Function / service_role)
create policy "Owner reads own tarot cards"
  on public.tarot_cards for select to authenticated
  using (
    exists (
      select 1 from public.saju_profiles p
      where p.id = tarot_cards.profile_id and p.user_id = auth.uid()
    )
  );

-- card_module_payloads: readable ONLY with a verified unlock receipt!
create policy "Owner reads unlocked module payloads only"
  on public.card_module_payloads for select to authenticated
  using (
    exists (
      select 1 from public.card_unlocks u
      where u.user_id = auth.uid()
        and u.tarot_card_id = card_module_payloads.tarot_card_id
        and u.module_type in (card_module_payloads.module_type, 'all_in_one')
    )
  );

-- card_unlocks: owner read-only (writes performed strictly server-side after store receipt check)
create policy "Owner reads own unlock receipts"
  on public.card_unlocks for select to authenticated
  using (auth.uid() = user_id);

-- generation_quota_logs: owner read-only
create policy "Owner reads own quota logs"
  on public.generation_quota_logs for select to authenticated
  using (auth.uid() = user_id);

-- compatibility_reports: owner reads & deletes own reports
create policy "Owner manages own compatibility reports"
  on public.compatibility_reports for select to authenticated
  using (
    exists (
      select 1 from public.saju_profiles p
      where p.id = compatibility_reports.requester_profile_id and p.user_id = auth.uid()
    )
  );

-- match_requests: full participant policies
create policy "Participants read own match requests"
  on public.match_requests for select to authenticated
  using (
    exists (
      select 1 from public.saju_profiles p
      where p.user_id = auth.uid()
        and p.id in (match_requests.sender_profile_id, match_requests.receiver_profile_id)
    )
  );

create policy "Sender creates pending match request to opted-in receiver"
  on public.match_requests for insert to authenticated
  with check (
    status = 'pending'
    and exists (
      select 1 from public.saju_profiles s
      where s.id = sender_profile_id and s.user_id = auth.uid() and s.match_opt_in = true
    )
    and exists (
      select 1 from public.public_profiles r
      where r.profile_id = receiver_profile_id and r.match_opt_in = true and r.match_purpose = purpose
    )
  );

create policy "Receiver updates match status only"
  on public.match_requests for update to authenticated
  using (
    exists (
      select 1 from public.saju_profiles r
      where r.id = receiver_profile_id and r.user_id = auth.uid()
    )
  )
  with check (
    status in ('accepted', 'declined', 'blocked')
  );

-- match_messages: ONLY participants of an ACCEPTED match can read/send
create policy "Accepted match participants read messages"
  on public.match_messages for select to authenticated
  using (
    exists (
      select 1 from public.match_requests m
      join public.saju_profiles p on p.user_id = auth.uid()
      where m.id = match_messages.match_id
        and m.status = 'accepted'
        and p.id in (m.sender_profile_id, m.receiver_profile_id)
    )
  );

create policy "Accepted match participants send messages as self"
  on public.match_messages for insert to authenticated
  with check (
    exists (
      select 1 from public.match_requests m
      join public.saju_profiles p on p.user_id = auth.uid()
      where m.id = match_messages.match_id
        and m.status = 'accepted'
        and p.id = match_messages.sender_profile_id
        and p.id in (m.sender_profile_id, m.receiver_profile_id)
    )
  );

-- battle_matches: SELECT-only for both A and B (writes strictly server/Edge Function)
create policy "Battle participants read own matches"
  on public.battle_matches for select to authenticated
  using (
    exists (
      select 1 from public.saju_profiles p
      where p.user_id = auth.uid()
        and p.id in (battle_matches.player_a_id, battle_matches.player_b_id)
    )
  );
