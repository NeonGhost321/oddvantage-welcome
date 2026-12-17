-- App schema: core sports data model (Skill 1 — Data Engineering & Backfill)
-- 0006_sports_core.sql
-- Canonical entities: teams, leagues, seasons, matches, events, lineups.
-- Every table is append-friendly and keyed by external source IDs so the same
-- match can be joined across football-data.co.uk, StatsBomb, odds APIs, etc.

-- Canonical teams (deduplicated across sources via entity resolution)
create table if not exists teams (
  id text not null primary key,
  name text not null,
  short_name text not null,
  country text not null,
  sport text not null check (sport in ('Football','Basketball','Tennis','Golf','NFL','Ice hockey','Cricket','MMA')),
  external_ids jsonb not null default '{}'::jsonb,
  created_at timestamptz default CURRENT_TIMESTAMP not null,
  updated_at timestamptz default CURRENT_TIMESTAMP not null
);

create index if not exists teams_sport_idx on teams (sport);
create index if not exists teams_country_idx on teams (country);

-- Canonical leagues / competitions
create table if not exists leagues (
  id text not null primary key,
  name text not null,
  country text not null,
  sport text not null check (sport in ('Football','Basketball','Tennis','Golf','NFL','Ice hockey','Cricket','MMA')),
  season_structure text not null default 'aug-jul',
  external_ids jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz default CURRENT_TIMESTAMP not null
);

create index if not exists leagues_sport_idx on leagues (sport);
create index if not exists leagues_country_idx on leagues (country);

-- Seasons (one per league per year, defines temporal boundaries)
create table if not exists seasons (
  id text not null primary key,
  league_id text not null references leagues (id) on delete cascade,
  label text not null,
  start_date date not null,
  end_date date not null,
  external_ids jsonb not null default '{}'::jsonb,
  unique (league_id, label)
);

create index if not exists seasons_league_idx on seasons (league_id);

-- Matches (canonical, one row per fixture)
create table if not exists matches (
  id text not null primary key,
  league_id text not null references leagues (id) on delete cascade,
  season_id text references seasons (id) on delete set null,
  home_id text not null references teams (id) on delete restrict,
  away_id text not null references teams (id) on delete restrict,
  kickoff_utc timestamptz not null,
  status text not null default 'upcoming',
  home_score integer,
  away_score integer,
  minute text,
  venue text,
  referee text,
  weather jsonb default '{}'::jsonb,
  attendance integer,
  external_ids jsonb not null default '{}'::jsonb,
  created_at timestamptz default CURRENT_TIMESTAMP not null,
  updated_at timestamptz default CURRENT_TIMESTAMP not null,
  check (home_id <> away_id)
);

create index if not exists matches_league_idx on matches (league_id);
create index if not exists matches_season_idx on matches (season_id);
create index if not exists matches_kickoff_idx on matches (kickoff_utc);
create index if not exists matches_status_idx on matches (status);
create index if not exists matches_home_idx on matches (home_id);
create index if not exists matches_away_idx on matches (away_id);

-- Match events (goals, cards, substitutions, etc. — for in-play / xG features)
create table if not exists match_events (
  id text not null primary key,
  match_id text not null references matches (id) on delete cascade,
  minute integer not null,
  second integer default 0,
  type text not null,
  team_id text references teams (id) on delete set null,
  player_id text,
  player_name text,
  xg double precision,
  xg_assist double precision,
  outcome text,
  external_ids jsonb not null default '{}'::jsonb,
  created_at timestamptz default CURRENT_TIMESTAMP not null
);

create index if not exists match_events_match_idx on match_events (match_id);
create index if not exists match_events_minute_idx on match_events (minute);
create index if not exists match_events_type_idx on match_events (type);

-- Lineups (starting XI + substitutes, for strength features)
create table if not exists lineups (
  id text not null primary key,
  match_id text not null references matches (id) on delete cascade,
  team_id text not null references teams (id) on delete restrict,
  player_id text not null,
  player_name text not null,
  position text not null,
  starter boolean not null default true,
  minutes_played integer,
  jersey_number integer,
  external_ids jsonb not null default '{}'::jsonb,
  created_at timestamptz default CURRENT_TIMESTAMP not null,
  unique (match_id, team_id, player_id)
);

create index if not exists lineups_match_idx on lineups (match_id);
create index if not exists lineups_team_idx on lineups (team_id);
create index if not exists lineups_player_idx on lineups (player_id);

-- Entity resolution log: maps external source ids to canonical ids (audit trail)
create table if not exists entity_resolution (
  id text not null primary key,
  source text not null,
  external_type text not null,
  external_id text not null,
  canonical_type text not null,
  canonical_id text not null,
  confidence double precision not null default 1.0,
  resolved_at timestamptz default CURRENT_TIMESTAMP not null,
  method text not null default 'exact',
  unique (source, external_type, external_id)
);

create index if not exists entity_resolution_source_idx on entity_resolution (source, external_type);

-- Ingestion log: tracks what has been fetched (idempotency)
create table if not exists ingestion_log (
  id text not null primary key,
  source text not null,
  dataset text not null,
  season_label text,
  league_id text references leagues (id) on delete set null,
  fetched_at timestamptz default CURRENT_TIMESTAMP not null,
  records_seen integer not null default 0,
  records_inserted integer not null default 0,
  records_updated integer not null default 0,
  status text not null default 'ok',
  error_message text,
  etag text,
  unique (source, dataset, season_label, league_id)
);

create index if not exists ingestion_log_source_idx on ingestion_log (source);
create index if not exists ingestion_log_status_idx on ingestion_log (status);
