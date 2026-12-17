-- App schema: bets, cashback payouts, VIP subscriptions
-- 0004_bets.sql

create table if not exists bets (
  id text not null primary key,
  user_id text not null,
  slip_id text references slips (id) on delete set null,
  external_bet_id text,
  stake double precision not null,
  potential_return double precision not null,
  status text not null default 'pending',
  odds_locked double precision not null,
  placed_at timestamptz default CURRENT_TIMESTAMP not null,
  settled_at timestamptz
);

create index if not exists bets_user_id_idx on bets (user_id);
create index if not exists bets_status_idx on bets (status);
create index if not exists bets_placed_at_idx on bets (placed_at);

create table if not exists cashback_transactions (
  id text not null primary key,
  user_id text not null,
  bet_id text references bets (id) on delete set null,
  amount double precision not null,
  percentage double precision not null,
  stake double precision not null,
  status text not null default 'pending',
  created_at timestamptz default CURRENT_TIMESTAMP not null,
  paid_at timestamptz
);

create index if not exists cashback_transactions_user_id_idx on cashback_transactions (user_id);
create index if not exists cashback_transactions_status_idx on cashback_transactions (status);

create table if not exists vip_subscriptions (
  id text not null primary key,
  user_id text not null unique,
  plan text not null,
  status text not null default 'active',
  starts_at timestamptz not null,
  expires_at timestamptz not null,
  auto_renew boolean not null default true,
  created_at timestamptz default CURRENT_TIMESTAMP not null,
  updated_at timestamptz default CURRENT_TIMESTAMP not null
);

create index if not exists vip_subscriptions_user_id_idx on vip_subscriptions (user_id);
create index if not exists vip_subscriptions_status_idx on vip_subscriptions (status);
