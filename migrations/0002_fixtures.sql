-- App schema: fixtures (replaces seeded FIXTURES array with live data)
-- 0002_fixtures.sql

create table if not exists fixtures (
  id text not null primary key,
  sport text not null,
  competition text not null,
  short_name text not null,
  country text not null,
  home text not null,
  away text not null,
  home_short text not null,
  away_short text not null,
  kickoff timestamptz not null,
  status text not null default 'upcoming',
  minute text,
  score_home integer,
  score_away integer,
  market text not null,
  selection text not null,
  model_probability double precision not null,
  odds double precision not null,
  tier integer not null check (tier >= 1 and tier <= 4),
  form_home text,
  form_away text,
  injuries jsonb default '[]'::jsonb,
  why text,
  risks jsonb default '[]'::jsonb,
  movement jsonb default '[]'::jsonb,
  result text,
  created_at timestamptz default CURRENT_TIMESTAMP not null,
  updated_at timestamptz default CURRENT_TIMESTAMP not null
);

create index if not exists fixtures_status_idx on fixtures (status);
create index if not exists fixtures_tier_idx on fixtures (tier);
create index if not exists fixtures_kickoff_idx on fixtures (kickoff);
create index if not exists fixtures_sport_idx on fixtures (sport);
