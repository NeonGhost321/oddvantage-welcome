#!/usr/bin/env node
/**
 * Skill 3 — Betting Evaluation & Risk Framework
 *
 * CLI entry point for model evaluation.
 *
 * Usage:
 *   # Evaluate predictions from a JSON file
 *   npx tsx scripts/evaluate.ts --predictions data/eval/predictions.json --sport Football --out data/eval/report.json
 *
 *   # Generate a model card
 *   npx tsx scripts/evaluate.ts --predictions data/eval/predictions.json --sport Football --model-id tabtrans-v1 --version 1.0.0 --out data/eval/report.json --model-card
 *
 * Env: none required (works on JSON files).
 */

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import {
  evaluateMatchSet,
  walkForwardEvaluate,
  defaultEvaluationConfig,
  generateModelCard,
  type EvaluatedPrediction,
} from "@/lib/ml/evaluation";
import type { Sport } from "@/lib/ml/types";

const args = process.argv.slice(2);
const parsed: Record<string, string> = {};
const bareFlags: string[] = [];
for (let i = 0; i < args.length; i += 1) {
  const a = args[i];
  if (a.startsWith("--") && a.includes("=")) {
    const [k, ...v] = a.split("=");
    parsed[k.replace(/^--/, "")] = v.join("=");
  } else if (a.startsWith("--") && i + 1 < args.length && !args[i + 1].startsWith("--")) {
    parsed[a.replace(/^--/, "")] = args[i + 1];
    i += 1;
  } else if (a.startsWith("--")) {
    bareFlags.push(a);
  }
}
const hasFlag = (flag: string) => bareFlags.includes(flag);

async function main() {
  const predictionsPath = parsed.predictions;
  const sport = (parsed.sport ?? "Football") as Sport;
  const outDir = parsed.out ?? "data/eval";
  const modelId = parsed["model-id"];
  const version = parsed.version;
  const modelCard = hasFlag("model-card");

  if (!predictionsPath || !existsSync(predictionsPath)) {
    console.error(
      "Usage: npx tsx scripts/evaluate.ts --predictions <path> --sport <sport> [--out <dir>] [--model-id <id>] [--version <ver>] [--model-card]",
    );
    process.exit(1);
  }

  const raw = JSON.parse(readFileSync(predictionsPath, "utf8"));
  const predictions: EvaluatedPrediction[] = Array.isArray(raw) ? raw : raw.predictions;

  if (predictions.length === 0) {
    console.error("[evaluate] no predictions found.");
    process.exit(1);
  }

  const config = defaultEvaluationConfig(sport);
  mkdirp(outDir);

  // ---- Aggregate evaluation ----
  const metrics = evaluateMatchSet(predictions, config);
  console.log(`[evaluate] ${metrics.numMatches} matches evaluated`);
  console.log(`[evaluate] log loss: ${metrics.logLoss.toFixed(4)}`);
  console.log(`[evaluate] brier:    ${metrics.brierScore.toFixed(4)}`);
  console.log(`[evaluate] RPS:      ${metrics.rps.toFixed(4)}`);
  console.log(`[evaluate] ECE:      ${metrics.ece.toFixed(4)}`);
  console.log(`[evaluate] accuracy: ${(metrics.accuracy * 100).toFixed(1)}%`);
  console.log(
    `[evaluate] vs market: logLoss diff=${metrics.vsMarket.logLossDiff.toFixed(4)} (${metrics.vsMarket.beatsMarket ? "beats" : "trails"} market)`,
  );
  console.log(
    `[evaluate] betting: ${metrics.betting.totalBets} bets, ROI=${(metrics.betting.roi * 100).toFixed(1)}%, CLV=${metrics.betting.clvAvg.toFixed(4)}`,
  );

  // ---- Write evaluation report ----
  const report = {
    sport,
    config,
    metrics,
    evaluatedAt: new Date().toISOString(),
  };
  writeFileSync(join(outDir, "evaluation.json"), JSON.stringify(report, null, 2));
  console.log(`[evaluate] report written to ${outDir}/evaluation.json`);

  // ---- Walk-forward ----
  const wf = walkForwardEvaluate(predictions, config, 5);
  console.log(`[evaluate] walk-forward: ${wf.length} folds`);
  for (const fold of wf) {
    console.log(
      `  fold ${fold.fold}: ${fold.matches} matches, logLoss=${fold.metrics.logLoss.toFixed(4)}, brier=${fold.metrics.brierScore.toFixed(4)}, beatsMarket=${fold.metrics.vsMarket.beatsMarket}`,
    );
  }
  writeFileSync(join(outDir, "walk-forward.json"), JSON.stringify(wf, null, 2));

  // ---- Model card ----
  if (modelId && version) {
    const card = generateModelCard(modelId, version, sport, 0, predictions, config);
    writeFileSync(join(outDir, "model-card.json"), JSON.stringify(card, null, 2));
    console.log(`[evaluate] model card written to ${outDir}/model-card.json`);
    console.log(`[evaluate] caveats: ${card.caveats.join("; ")}`);
  }

  process.exit(0);
}

function mkdirp(dir: string): void {
  try {
    require("node:fs").mkdirSync(dir, { recursive: true });
  } catch {
    // ignore if exists
  }
}

main().catch((err) => {
  console.error("[evaluate] fatal:", err?.message || err);
  process.exit(1);
});
