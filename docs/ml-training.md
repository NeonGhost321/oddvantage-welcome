# ML Training Guide — Skill 2 (Deep Learning)

This document explains how to train deep learning models for ODD-Vantage sports prediction.

## Architecture

Two model families are defined in `src/lib/ml/architectures.ts`:

| Architecture | Best for | Description |
|-------------|----------|-------------|
| **TabTransformer** | Pre-match 1X2 prediction | Categorical embeddings (teams, league) + self-attention over tabular features (form, xG, rest, market) |
| **1D CNN + Transformer** | In-play / sequential | CNN for local match-event patterns + Transformer for long-range dependencies |

Both output a 3-class softmax: home_win / draw / away_win.

## Training Data Pipeline

### Step 1: Ingest data (Skill 1)

```bash
# Backfill Premier League 2016-2026 (decade of data)
npm run ingest -- --source football-data --league E0 --season 2016/17
npm run ingest -- --source football-data --league E0 --season 2017/18
# ... repeat for all seasons ...
npm run ingest -- --source football-data --league E0 --season 2025/26

# Load bronze JSON into the database
npm run load -- --source football-data --dataset fixtures --season 2016/17 --league E0
npm run load -- --all   # load everything
```

### Step 2: Export training data (Skill 2)

```bash
npm run train -- --sport Football --limit 50000 --out data/ml/football-1x2 --mode export
```

This produces:
- `features.csv` — normalized feature matrix
- `targets.csv` — match results (0=home, 1=draw, 2=away)
- `vocabulary.json` — team/league/referee/venue → index mappings
- `continuous-stats.json` — mean/std for each continuous feature
- `model-config.json` — TabTransformer architecture config
- `training-config.json` — hyperparameters

### Step 3: Train with Python (recommended)

```python
# train_model.py
import pandas as pd
import tensorflow as tf
from tensorflow import keras

# Load data
features = pd.read_csv("data/ml/football-1x2/features.csv")
targets = pd.read_csv("data/ml/football-1x2/targets.csv")
import json
vocab = json.load(open("data/ml/football-1x2/vocabulary.json"))
config = json.load(open("data/ml/football-1x2/model-config.json"))

# Build TabTransformer
# ... (embedding layers for categorical, MLP for continuous,
#     Transformer blocks, final softmax)

model.compile(optimizer="adamw", loss="sparse_categorical_crossentropy", metrics=["accuracy"])
model.fit(X_train, y_train, validation_split=0.2, epochs=100, batch_size=256)

# Export to ONNX
import tf2onnx
tf2onnx.convert.from_keras(model, output="data/ml/football-1x2/model.onnx")
```

### Step 4: Register the trained model

```bash
# The ONNX model + vocabulary go in data/ml/football-1x2/
# Register in the database:
npx tsx scripts/load.ts --all   # loads bronze + any new tables

# Or manually insert into ml_model_artifacts:
# INSERT INTO ml_model_artifacts (model_id, name, version, sport, architecture,
#   backend, artifact_path, vocabulary_path, is_active)
# VALUES ('tabtrans-v1', 'TabTransformer v1', '1.0.0', 'Football',
#   'tabtransformer', 'onnx', 'data/ml/football-1x2/model.onnx',
#   'data/ml/football-1x2/vocabulary.json', true);
```

## Evaluation

After training, evaluate against the de-vigged market baseline:

| Metric | Target | Notes |
|--------|--------|-------|
| Log loss | ≤ market | Beat or match de-vigged odds |
| Brier score | ≤ 0.60 | Calibrated probabilities |
| RPS | ≤ 0.20 | Ranked probability score |
| ECE | ≤ 0.02 | Expected calibration error |
| Accuracy | ~50-55% | Not the primary metric |

## Inference

The inference engine (`src/lib/ml/inference.ts`) loads the active model artifact and produces predictions. Falls back to devigged market probabilities if no model is loaded — the app never shows empty numbers.

```ts
import { InferenceEngine } from "@/lib/ml/inference";
import { getSql } from "@/lib/db";

const sql = await getSql();
const engine = new InferenceEngine(sql);
await engine.load("tabtrans-v1");

const prediction = await engine.predict({
  matchId: "ars-che-2026-11-16",
  leagueId: "football-data:league:E0",
  seasonId: "football-data:season:2026-27",
  kickoffUtc: "2026-11-16T16:30:00Z",
  homeTeamId: "football-data:team:E0:Arsenal",
  awayTeamId: "football-data:team:E0:Chelsea",
  categorical: { team_home: 5, team_away: 12, league: 0 },
  continuous: { homeElo: 0.8, awayElo: 0.6, ... },
});

console.log(`${prediction.homeWinProb.toFixed(2)} / ${prediction.drawProb.toFixed(2)} / ${prediction.awayWinProb.toFixed(2)}`);
```

## Data Requirements

| Minimum | Recommended | Ideal |
|---------|-------------|-------|
| 2 seasons | 5 seasons | 10+ seasons |
| 1,000 matches | 10,000 matches | 100,000+ matches |
| Football only | Football + Basketball | All 8 sports |

## Reproducibility

- All training runs are logged in `ml_model_artifacts` + `ml_predictions`
- Class weights address draw imbalance (draws weighted 1.5×)
- Chronological walk-forward validation — never random split
- CLV tracked per prediction for betting evaluation
