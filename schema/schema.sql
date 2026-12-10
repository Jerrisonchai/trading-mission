-- Trading Mission — Supabase schema (v1)
-- Single-user MVP. RLS/auth tightening deferred to a later phase.

-- ===== Gamification player state (singleton) =====
create table if not exists player_state (
  user_id uuid primary key default gen_random_uuid(),
  lives integer not null default 5,
  points integer not null default 0,
  total_invested numeric(14,2) not null default 0,
  gains numeric(14,2) not null default 0,
  streak_days integer not null default 0,
  last_viewed_at timestamptz,
  updated_at timestamptz default now()
);

-- ===== Daily missions =====
create table if not exists missions (
  date date primary key,
  status text not null default 'pending' check (status in ('pending','in_progress','complete')),
  completed_at timestamptz
);

-- ===== Task catalog (gamified names) =====
create table if not exists task_definitions (
  key text primary key,
  label text not null,
  emoji text,
  type text not null default 'manual' check (type in ('auto','manual')),
  points integer not null default 5
);

-- ===== Per-mission task instances =====
create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  mission_date date not null references missions(date),
  key text not null references task_definitions(key),
  type text not null check (type in ('auto','manual')),
  done boolean not null default false,
  done_at timestamptz,
  points integer not null default 5,
  unique (mission_date, key)
);

-- ===== Scan results (TheEmpire source) =====
create table if not exists scan_results (
  id uuid primary key default gen_random_uuid(),
  date date not null default current_date,
  market text not null check (market in ('my','us','penny','weekend')),
  payload jsonb,
  created_at timestamptz default now()
);

-- ===== Positions (MyTown holdings) =====
create table if not exists positions (
  id uuid primary key default gen_random_uuid(),
  market text not null check (market in ('us','my')),
  ticker text not null,
  company text,
  action text not null check (action in ('buy','sell')),
  trade_date date not null default current_date,
  quantity numeric(14,4) not null,
  price numeric(14,4) not null,
  created_at timestamptz default now()
);

-- ===== Watchlist (TheEmpire rows, written by OpenClaw) =====
create table if not exists watchlist (
  id uuid primary key default gen_random_uuid(),
  ticker text not null,
  pct_return numeric(8,2),
  pct_win numeric(8,2),
  entry_price numeric(14,4),
  target_exit numeric(14,4),
  risk numeric(14,4),
  min_exit numeric(14,4),
  reward numeric(14,4),
  updated_at timestamptz default now()
);

-- ===== Seed: task definitions (9 gamified tasks) =====
insert into task_definitions (key, label, emoji, type, points) values
  ('patrol_realm',  'Patrol the Realm',  '👑', 'manual', 5),
  ('read_war_map',  'Read the War Map',  '🗺️', 'auto',   5),
  ('mark_prey',     'Mark Your Prey',    '🎯', 'manual', 5),
  ('scout_fortress','Scout the Fortress','🔭', 'manual', 5),
  ('audit_treasury','Audit the Treasury','💰', 'manual', 5),
  ('gather_intel',  'Gather Intel',      '📡', 'manual', 5),
  ('sound_horn',    'Sound the Horn',    '⚔️', 'manual', 5),
  ('claim_bounty',  'Claim the Bounty',  '🎁', 'manual', 5),
  ('log_battle',    'Log the Battle',    '📓', 'manual', 5)
on conflict (key) do nothing;

-- ===== Seed: initial player state =====
insert into player_state (user_id, lives, points, total_invested, gains, streak_days)
values (gen_random_uuid(), 5, 0, 0, 0, 0);

-- ===== Grant API roles access (REQUIRED for new Supabase projects) =====
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
