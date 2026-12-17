-- App schema: odds history & betting markets (Skill 1 — Data Engineering & Backfill)
-- 0007_odds_history.sql
-- Open→close odds snapshots per bookmaker, plus devigged fair probabilities.
-- This is the market signal layer that anchors model evaluation (CLV, calibration).

-- Odds snapshots: one row per (match, bookmaker, market, selection, captured_at)
create table if not exists odds_snapshots (
  id text not null primary key,
  match_id text not null references matches (id) on delete cascade,
  bookmaker text not null,
  market text not null,
  selection text not null,
  odds_decimal double precision not null check (odds_decimal > 0),
  captured_at timestamptz not null,
  is_closing boolean not null default false,
  source text not null,
  external_ids jsonb not null default '{}'::jsonb,
  created_at timestamptz default CURRENT_TIMESTAMP not null
);

create index if not exists odds_snapshots_match_idx on odds_snapshots (match_id);
create index if not exists odds_snapshots_bookmaker_idx on odds_snapshots (bookmaker);
create index if not exists odds_snapshots_captured_idx on odds_snapshots (captured_at);
create index if not exists odds_snapshots_closing_idx on odds_snapshots (match_id, market, selection) where (is_closing = true);

-- Devigged / fair probabilities derived from market odds
create table if not exists betting_markets (
  id text not null primary key,
  match_id text not null references matches (id) on delete cascade,
  market text not null,
  selection text not null,
  raw_odds double precision not null,
  overround double precision not null default 0,
  fair_probability double precision not null check (fair_probability >= 0 and fair_probability <= 1),
  method text not null default 'proportional',
  source text not null,
  captured_at timestamptz not null,
  created_at timestamptz default CURRENT_TIMESTAMP not null,
  unique (match_id, market, selection, source, captured_at)
);

create index if not exists betting_markets_match_idx on betting_markets (match_id);
create index if not exists betting_markets_captured_idx on betting_markets (captured_at);

-- Team strength ratings over time (Elo / xG-based, updated per match)
create table if not exists team_strength (
  id text not null primary key,
  team_id text not null references teams (id) on delete cascade,
  league_id text not null references leagues (id) on delete cascade,
  season_id text not null references seasons (id) on delete cascade,
  as_of_date date not null,
  elo_rating double precision not null default 1500,
  attack_rating double precision not null default 1.0,
  defence_rating double precision not null default 1.0,
  home_advantage double precision not null default 1.0,
  matches_played integer not null default 0,
  updated_at timestamptz default CURRENT_TIMESTAMP not null,
  unique (team_id, season_id, as_of_date)
);

create index if not exists team_strength_team_idx on team_strength (team_id);
create index if not exists team_strength_season_idx on team_strength (season_id, as_of_date);

-- League tables (standings snapshots per matchday)
create table if not exists league_tables (
  id text not null primary key,
  league_id text not null references leagues (id) on delete cascade,
  season_id text not null references seasons (id) on delete cascade,
  matchday integer not null,
  as_of_date date not null,
  team_id text not null references teams (id) on delete cascade,
  position integer not null,
  played integer not null default 0,
  won integer not null default 0,
  drawn integer not null default 0,
  lost integer not null default 0,
  gf integer not null default 0,
  ga integer not null default 0,
  points integer not null default 0,
  created_at timestamptz default CURRENT_TIMESTAMP not null,
  unique (league_id, season_id, matchday, team_id)
);

create index if not exists league_tables_league_idx on league_tables (league_id, season_id, matchday);
