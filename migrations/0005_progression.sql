-- App schema: progression (XP, badges), notifications, backtesting
-- 0005_progression.sql

create table if not exists xp_events (
  id text not null primary key,
  user_id text not null,
  action text not null,
  amount integer not null default 0,
  created_at timestamptz default CURRENT_TIMESTAMP not null
);

create index if not exists xp_events_user_id_idx on xp_events (user_id);

create table if not exists user_badges (
  id text not null primary key,
  user_id text not null,
  badge_id text not null,
  earned_at timestamptz default CURRENT_TIMESTAMP not null
);

create index if not exists user_badges_user_id_idx on user_badges (user_id);
create unique index if not exists user_badges_user_badge_idx on user_badges (user_id, badge_id);

create table if not exists notifications (
  id text not null primary key,
  user_id text not null,
  kind text not null,
  title text not null,
  body text not null,
  is_read boolean not null default false,
  deep_link text,
  created_at timestamptz default CURRENT_TIMESTAMP not null
);

create index if not exists notifications_user_id_idx on notifications (user_id);
create index if not exists notifications_is_read_idx on notifications (is_read);

create table if not exists push_subscriptions (
  id text not null primary key,
  user_id text not null,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz default CURRENT_TIMESTAMP not null
);

create index if not exists push_subscriptions_user_id_idx on push_subscriptions (user_id);

-- Backtesting / accuracy measurement
create table if not exists backtest_results (
  id text not null primary key,
  model_version text not null,
  tier integer not null check (tier >= 1 and tier <= 4),
  total_picks integer not null default 0,
  won integer not null default 0,
  lost integer not null default 0,
  void integer not null default 0,
  accuracy double precision not null default 0,
  profit_loss double precision not null default 0,
  period_start timestamptz not null,
  period_end timestamptz not null,
  created_at timestamptz default CURRENT_TIMESTAMP not null
);

create index if not exists backtest_results_model_version_idx on backtest_results (model_version);
create index if not exists backtest_results_tier_idx on backtest_results (tier);

create table if not exists calibration_reports (
  id text not null primary key,
  model_version text not null,
  bin_count integer not null default 0,
  brier_score double precision not null default 0,
  calibration_error double precision not null default 0,
  created_at timestamptz default CURRENT_TIMESTAMP not null
);

create index if not exists calibration_reports_model_version_idx on calibration_reports (model_version);

-- Admin audit log
create table if not exists admin_audit_log (
  id text not null primary key,
  admin_id text not null,
  action text not null,
  target_type text not null,
  target_id text not null,
  old_values jsonb,
  new_values jsonb,
  created_at timestamptz default CURRENT_TIMESTAMP not null
);

create index if not exists admin_audit_log_admin_id_idx on admin_audit_log (admin_id);
create index if not exists admin_audit_log_created_at_idx on admin_audit_log (created_at);
