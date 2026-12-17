-- App schema: ML model artifacts (Skill 2 — Deep Learning)
-- 0008_ml_models.sql

-- Trained model artifacts registry.
-- Points to stored model files (ONNX / TF.js) and vocabulary/continuous stats.
create table if not exists ml_model_artifacts (
  id text not null primary key,
  model_id text not null unique,
  name text not null,
  version text not null,
  sport text not null check (sport in ('Football','Basketball','Tennis','Golf','NFL','Ice hockey','Cricket','MMA')),
  architecture text not null check (architecture in ('tabtransformer','cnn_transformer','lightgbm','ensemble')),
  backend text not null default 'onnx',
  created_at timestamptz default CURRENT_TIMESTAMP not null,
  training_matches integer not null default 0,
  validation_matches integer not null default 0,
  log_loss double precision,
  brier double precision,
  rps double precision,
  ece double precision,
  accuracy double precision,
  artifact_path text not null,
  vocabulary_path text not null,
  continuous_stats_path text,
  is_active boolean not null default false,
  deployed_at timestamptz,
  created_by text not null default 'system'
);

create index if not exists ml_artifacts_sport_idx on ml_model_artifacts (sport);
create index if not exists ml_artifacts_active_idx on ml_model_artifacts (is_active);
create index if not exists ml_artifacts_created_idx on ml_model_artifacts (created_at);

-- Model predictions log (for evaluation / CLV tracking)
create table if not exists ml_predictions (
  id text not null primary key,
  model_id text not null references ml_model_artifacts (model_id) on delete cascade,
  match_id text not null references matches (id) on delete cascade,
  home_win_prob double precision not null check (home_win_prob >= 0 and home_win_prob <= 1),
  draw_prob double precision not null check (draw_prob >= 0 and draw_prob <= 1),
  away_win_prob double precision not null check (away_win_prob >= 0 and away_win_prob <= 1),
  confidence double precision not null check (confidence >= 0 and confidence <= 1),
  predicted_at timestamptz default CURRENT_TIMESTAMP not null,
  actual_result text,
  clv double precision
);

create index if not exists ml_predictions_model_idx on ml_predictions (model_id);
create index if not exists ml_predictions_match_idx on ml_predictions (match_id);
create index if not exists ml_predictions_predicted_idx on ml_predictions (predicted_at);
