#!/usr/bin/env node
/**
 * Skill 2 — Deep Learning for Sports Prediction
 *
 * Training script: exports training data and optionally trains a model.
 *
 * Two modes:
 *   1. export-only: produces CSV + config files for Python training (recommended)
 *   2. train-tfjs: trains a small TabTransformer with TensorFlow.js (experimental)
 *
 * Usage:
 *   # Export data for Python training (recommended)
 *   npx tsx scripts/train.ts --sport Football --limit 10000 --out data/ml/football-1x2 --mode export
 *
 *   # Train with TensorFlow.js (experimental, small models only)
 *   npx tsx scripts/train.ts --sport Football --limit 5000 --out data/ml/football-1x2 --mode train-tfjs
 *
 * After Python training, place the ONNX model in data/ml/<sport>-1x2/ and run:
 *   npx tsx scripts/load.ts --all   (to load artifacts into the DB)
 *
 * Env:
 *   DATABASE_URL — if set, uses Neon; otherwise the local PGLite fallback.
 */

import { readdirSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { getSqlNode } from "./lib/db-node";
import {
  exportTrainingData,
  vocabularyToJson,
} from "@/lib/ml/features";
import {
  createTabTransformerConfig,
  configToJson,
  defaultTrainingConfig,
} from "@/lib/ml/architectures";
import type { Sport } from "@/lib/ml/types";

const args = process.argv.slice(2);
const parsed: Record<string, string> = {};
for (let i = 0; i < args.length; i += 1) {
  const a = args[i];
  if (a.startsWith("--") && a.includes("=")) {
    const [k, ...v] = a.split("=");
    parsed[k.replace(/^--/, "")] = v.join("=");
  } else if (a.startsWith("--") && i + 1 < args.length && !args[i + 1].startsWith("--")) {
    parsed[a.replace(/^--/, "")] = args[i + 1];
    i += 1;
  }
}

async function main() {
  const sql = await getSqlNode();

  if (!sql) {
    console.error(
      "[train] no database available. Set DATABASE_URL (Neon) or run in an environment with PGLite.",
    );
    process.exit(1);
  }

  const sport = (parsed.sport ?? "Football") as Sport;
  const limit = parsed.limit ? parseInt(parsed.limit, 10) : 10000;
  const outDir = parsed.out ?? `data/ml/${sport.toLowerCase()}-1x2`;
  const mode = parsed.mode ?? "export"; // export | train-tfjs

  mkdirSync(outDir, { recursive: true });

  console.log(`[train] sport=${sport} limit=${limit} mode=${mode} out=${outDir}`);

  const { examples, vocabulary, continuousStats } = await exportTrainingData(
    sql,
    sport,
    { limit, includeMarket: true },
  );

  if (examples.length === 0) {
    console.error("[train] no training examples found — ingest data first.");
    process.exit(1);
  }

  console.log(`[train] ${examples.length} examples exported`);

  // Write vocabulary + continuous stats.
  writeFileSync(join(outDir, "vocabulary.json"), vocabularyToJson(vocabulary));
  writeFileSync(
    join(outDir, "continuous-stats.json"),
    JSON.stringify(continuousStats, null, 2),
  );

  // Build feature columns.
  const continuousKeys = Object.keys(continuousStats);
  const categoricalKeys = Object.keys(examples[0].categorical);

  // Write features CSV.
  const featureHeader = [
    "match_id",
    "league_id",
    "season_id",
    "kickoff_utc",
    "home_team_id",
    "away_team_id",
    ...categoricalKeys,
    ...continuousKeys,
  ];
  const lines: string[] = [featureHeader.join(",")];
  for (const ex of examples) {
    const row: string[] = [
      ex.matchId,
      ex.leagueId,
      ex.seasonId,
      ex.kickoffUtc,
      ex.homeTeamId,
      ex.awayTeamId,
      ...categoricalKeys.map((k) => String(ex.categorical[k])),
      ...continuousKeys.map((k) => String(ex.continuous[k])),
    ];
    lines.push(row.join(","));
  }
  writeFileSync(join(outDir, "features.csv"), lines.join("\n"));

  // Write targets CSV.
  const targetLines: string[] = ["match_id,target"];
  for (const ex of examples) {
    targetLines.push(`${ex.matchId},${ex.target}`);
  }
  writeFileSync(join(outDir, "targets.csv"), targetLines.join("\n"));

  // Write model config.
  const categoricalDims: Record<string, number> = {};
  for (const k of categoricalKeys) {
    categoricalDims[k] =
      k === "team_home" || k === "team_away"
        ? vocabulary.numTeams
        : k === "league"
          ? vocabulary.numLeagues
          : 1;
  }
  const modelConfig = createTabTransformerConfig(
    categoricalDims,
    continuousKeys,
    sport,
  );
  writeFileSync(join(outDir, "model-config.json"), configToJson(modelConfig));
  writeFileSync(
    join(outDir, "training-config.json"),
    JSON.stringify(defaultTrainingConfig(modelConfig), null, 2),
  );

  console.log(`[train] export complete — files in ${outDir}/`);
  console.log(`[train] Next step (Python):`);
  console.log(`[train]   python train_model.py --data ${outDir} --config ${outDir}/model-config.json`);

  if (mode === "train-tfjs") {
    console.log(`[train] train-tfjs mode not yet implemented — use export mode + Python training.`);
  }

  process.exit(0);
}

main().catch((err) => {
  console.error("[train] fatal:", err?.message || err);
  process.exit(1);
});
