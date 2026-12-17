-- App schema: user slips and selections
-- 0003_slip.sql

create table if not exists slips (
  id text not null primary key,
  user_id text not null,
  status text not null default 'open',
  combined_probability double precision not null default 0,
  average_edge double precision not null default 0,
  risk_level text not null default 'low',
  created_at timestamptz default CURRENT_TIMESTAMP not null,
  updated_at timestamptz default CURRENT_TIMESTAMP not null
);

create index if not exists slips_user_id_idx on slips (user_id);
create index if not exists slips_status_idx on slips (status);

create table if not exists slip_selections (
  id text not null primary key,
  slip_id text not null references slips (id) on delete cascade,
  fixture_id text not null references fixtures (id) on delete cascade,
  model_probability double precision not null,
  odds double precision not null,
  edge double precision not null,
  created_at timestamptz default CURRENT_TIMESTAMP not null
);

create index if not exists slip_selections_slip_id_idx on slip_selections (slip_id);
create index if not exists slip_selections_fixture_id_idx on slip_selections (fixture_id);
