#!/usr/bin/env node
/**
 * Skill 2 — Deep Learning for Sports Prediction
 *
 * Training data export: reads bronze JSON from the Skill 1 backfill and
 * produces CSV + JSON files consumable by Python (TensorFlow / PyTorch).
 *
 * Works directly from bronze JSON — no database required.
 *
 * Usage:
 *   npx tsx scripts/export-training.ts --sport Football --season 2024/25 --league E0 --out data/ml/football-1x2
 *   npx tsx scripts/export-training.ts --sport Football --full-backfill --out data/ml/football-1x2
 *
 * Env: none required.
 */

import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { FOOTBALL_DATA_LEAGUES } from "@/lib/data/extractors/football-data";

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

const BRONZE_ROOT = "data/bronze";

interface RawMatch {
  id: string;
  league_id: string;
  season_id: string;
  kickoff_utc: string;
  home_id: string;
  away_id: string;
  home_score: number | null;
  away_score: number | null;
  status: string;
  result: string | null;
}

interface RawOddsSnapshot {
  match_id: string;
  bookmaker: string;
  market: string;
  selection: string;
  odds_decimal: number;
  captured_at: string;
  is_closing: boolean;
}

function loadBronze(
  source: string,
  dataset: string,
  seasonLabel: string,
  leagueId: string,
): {
  matches: RawMatch[];
  odds_snapshots: RawOddsSnapshot[];
  betting_markets: any[];
} {
  const dir = join(BRONZE_ROOT, source, dataset, seasonLabel, leagueId);
  if (!existsSync(dir)) {
    throw new Error(`Bronze directory not found: ${dir}`);
  }
  const readJson = (file: string): any[] => {
    const p = join(dir, `${file}.json`);
    if (!existsSync(p)) return [];
    return JSON.parse(readFileSync(p, "utf8"));
  };
  return {
    matches: readJson("matches"),
    odds_snapshots: readJson("odds_snapshots"),
    betting_markets: readJson("betting_markets"),
  };
}

function parseDate(dateStr: string): string | null {
  // Already ISO format (YYYY-MM-DD or YYYY-MM-DDTHH:MM:SS)
  const isoMatch = dateStr.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return isoMatch[1];
  // DD/MM/YYYY or DD/MM/YY
  const m = dateStr.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (!m) return null;
  const d = parseInt(m[1], 10);
  const mo = parseInt(m[2], 10);
  const yr = parseInt(m[3], 10);
  const year = yr >= 100 ? yr : yr > 50 ? 1900 + yr : 2000 + yr;
  if (d < 1 || d > 31 || mo < 1 || mo > 12) return null;
  return `${year}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function resultToTarget(result: string | null): number {
  if (!result) return -1;
  switch (result) {
    case "won":
      return 0;
    case "lost":
      return 2;
    case "draw":
    case "void":
      return 1;
    default:
      return -1;
  }
}

function computeDeviggedProbabilities(
  snapshots: RawOddsSnapshot[],
): { home: number; draw: number; away: number; overround: number } | null {
  const closing = snapshots.filter((s) => s.is_closing && s.market === "match_result");
  if (closing.length === 0) return null;
  const bestHome = Math.max(...closing.filter((s) => s.selection === "home").map((s) => s.odds_decimal), 0);
  const bestDraw = Math.max(...closing.filter((s) => s.selection === "draw").map((s) => s.odds_decimal), 0);
  const bestAway = Math.max(...closing.filter((s) => s.selection === "away").map((s) => s.odds_decimal), 0);
  if (bestHome <= 0 || bestDraw <= 0 || bestAway <= 0) return null;
  const invSum = 1 / bestHome + 1 / bestDraw + 1 / bestAway;
  return {
    home: (1 / bestHome) / invSum,
    draw: (1 / bestDraw) / invSum,
    away: (1 / bestAway) / invSum,
    overround: invSum - 1,
  };
}

async function main() {
  const sport = (parsed.sport ?? "Football") as string;
  const outDir = parsed.out ?? `data/ml/${sport.toLowerCase()}-1x2`;

  const leagueCodes = hasFlag("--full-backfill")
    ? Object.keys(FOOTBALL_DATA_LEAGUES)
    : (parsed.league ? [parsed.league] : Object.keys(FOOTBALL_DATA_LEAGUES));

  const seasons = parsed.season ? [parsed.season] : [
    "2016/17", "2017/18", "2018/19", "2019/20", "2020/21",
    "2021/22", "2022/23", "2023/24", "2024/25", "2025/26",
  ];

  mkdirSync(outDir, { recursive: true });

  console.log(
    `[export] sport=${sport} leagues=${leagueCodes.join(",")} seasons=${seasons.join(",")} out=${outDir}`,
  );

  const allExamples: any[] = [];
  let combosAttempted = 0;
  let combosSucceeded = 0;

  for (const code of leagueCodes) {
    for (const seasonLabel of seasons) {
      combosAttempted += 1;
      const leagueId = `football-data:league:${code}`;
      let bronze: any;
      try {
        bronze = loadBronze("football-data", "fixtures", seasonLabel, leagueId);
      } catch {
        continue;
      }
      combosSucceeded += 1;

      // Index odds and markets by match id
      const oddsByMatch = new Map<string, RawOddsSnapshot[]>();
      for (const o of bronze.odds_snapshots) {
        const existing = oddsByMatch.get(o.match_id) ?? [];
        existing.push(o);
        oddsByMatch.set(o.match_id, existing);
      }

      for (const m of bronze.matches) {
        const kickoffDate = parseDate(m.kickoff_utc.split("T")[0]);
        if (!kickoffDate) continue;

        const matchId = `football-data:match:${code}:${seasonLabel.replace("/", "-")}:${m.home_id}:${m.away_id}:${kickoffDate}`;

        const snapshots = oddsByMatch.get(matchId) ?? [];
        const devigged = computeDeviggedProbabilities(snapshots);

        let marketData: any;
        if (devigged) {
          const closing = snapshots.filter((s) => s.is_closing && s.market === "match_result");
          marketData = {
            homeOdds: closing.find((s) => s.selection === "home")?.odds_decimal,
            drawOdds: closing.find((s) => s.selection === "draw")?.odds_decimal,
            awayOdds: closing.find((s) => s.selection === "away")?.odds_decimal,
            deviggedHome: devigged.home,
            deviggedDraw: devigged.draw,
            deviggedAway: devigged.away,
          };
        }

        const kickoff = new Date(m.kickoff_utc);
        const continuous: Record<string, number> = {
          homeElo: 1500,
          awayElo: 1500,
          homeAttack: 1.0,
          awayAttack: 1.0,
          homeDefence: 1.0,
          awayDefence: 1.0,
          homeHomeAdv: 1.0,
          awayHomeAdv: 1.0,
          homeFormPoints: 0,
          awayFormPoints: 0,
          homeGF: 0,
          awayGF: 0,
          homeGA: 0,
          awayGA: 0,
          h2hHomeWins: 0,
          h2hDraws: 0,
          h2hAwayWins: 0,
          h2hHomeGoals: 0,
          h2hAwayGoals: 0,
          h2hTotal: 0,
          homeRestDays: 7,
          awayRestDays: 7,
          month: kickoff.getUTCMonth() + 1,
          hour: kickoff.getUTCHours(),
          weekday: kickoff.getUTCDay(),
          marketHomeProb: devigged ? devigged.home : 1 / 3,
          marketDrawProb: devigged ? devigged.draw : 1 / 3,
          marketAwayProb: devigged ? devigged.away : 1 / 3,
          marketOverround: devigged ? devigged.overround : 0,
        };

        allExamples.push({
          matchId,
          leagueId: m.league_id,
          seasonId: m.season_id,
          kickoffUtc: m.kickoff_utc,
          homeTeamId: m.home_id,
          awayTeamId: m.away_id,
          categorical: { team_home: 0, team_away: 0, league: 0 },
          continuous,
          target: resultToTarget(m.result),
          ...(marketData ? { market: marketData } : {}),
        });
      }
    }
  }

  if (allExamples.length === 0) {
    console.error("[export] no training examples found — ingest data first.");
    process.exit(1);
  }

  console.log(
    `[export] ${allExamples.length} examples from ${combosSucceeded}/${combosAttempted} combinations`,
  );

  // Build categorical indices.
  const teamIndex = new Map<string, number>();
  const leagueIndex = new Map<string, number>();
  for (const ex of allExamples) {
    if (!teamIndex.has(ex.homeTeamId)) teamIndex.set(ex.homeTeamId, teamIndex.size);
    if (!teamIndex.has(ex.awayTeamId)) teamIndex.set(ex.awayTeamId, teamIndex.size);
    if (!leagueIndex.has(ex.leagueId)) leagueIndex.set(ex.leagueId, leagueIndex.size);
  }
  for (const ex of allExamples) {
    ex.categorical.team_home = teamIndex.get(ex.homeTeamId)!;
    ex.categorical.team_away = teamIndex.get(ex.awayTeamId)!;
    ex.categorical.league = leagueIndex.get(ex.leagueId)!;
  }

  // Compute continuous stats for normalization.
  const continuousKeys = Object.keys(allExamples[0].continuous);
  const continuousStats: Record<string, { mean: number; std: number }> = {};
  for (const key of continuousKeys) {
    const values = allExamples.map((e) => e.continuous[key]);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
    continuousStats[key] = { mean, std: Math.sqrt(variance) || 1 };
  }

  // Normalize continuous features.
  for (const ex of allExamples) {
    for (const [key, value] of Object.entries(ex.continuous)) {
      const stats = continuousStats[key];
      ex.continuous[key] = (value - stats.mean) / stats.std;
    }
  }

  // Write vocabulary.
  const vocabulary = {
    teams: Array.from(teamIndex.entries()),
    leagues: Array.from(leagueIndex.entries()),
    numTeams: teamIndex.size,
    numLeagues: leagueIndex.size,
  };
  writeFileSync(join(outDir, "vocabulary.json"), JSON.stringify(vocabulary, null, 2));

  // Write continuous stats.
  writeFileSync(join(outDir, "continuous-stats.json"), JSON.stringify(continuousStats, null, 2));

  // Write features CSV.
  const categoricalKeys = Object.keys(allExamples[0].categorical);
  const featureHeader = ["match_id", "league_id", "season_id", "kickoff_utc", "home_team_id", "away_team_id", ...categoricalKeys, ...continuousKeys];
  const lines: string[] = [featureHeader.join(",")];
  for (const ex of allExamples) {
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
  for (const ex of allExamples) {
    targetLines.push(`${ex.matchId},${ex.target}`);
  }
  writeFileSync(join(outDir, "targets.csv"), targetLines.join("\n"));

  // Write model config.
  const categoricalDims: Record<string, number> = {};
  for (const k of categoricalKeys) {
    categoricalDims[k] = k === "team_home" || k === "team_away" ? teamIndex.size : leagueIndex.size;
  }

  const modelConfig = {
    architecture: "tabtransformer",
    name: "tabtransformer-football-1x2",
    sport,
    version: "1.0.0",
    targetClasses: 3,
    categoricalFeatures: categoricalDims,
    embeddingDim: 32,
    numTransformerBlocks: 4,
    numHeads: 8,
    ffDim: 128,
    dropout: 0.1,
    continuousFeatures: continuousKeys,
    mlpHiddenDims: [128, 64, 32],
  };
  writeFileSync(join(outDir, "model-config.json"), JSON.stringify(modelConfig, null, 2));

  const trainingConfig = {
    modelConfig,
    optimizer: "adamw",
    learningRate: 0.001,
    batchSize: 256,
    epochs: 100,
    earlyStoppingPatience: 10,
    validationSplit: 0.2,
    classWeights: { "0": 1.0, "1": 1.5, "2": 1.0 },
    seed: 42,
  };
  writeFileSync(join(outDir, "training-config.json"), JSON.stringify(trainingConfig, null, 2));

  console.log(`[export] done — all files in ${outDir}/`);
  console.log(`[export] teams: ${teamIndex.size}, leagues: ${leagueIndex.size}, examples: ${allExamples.length}`);
  console.log(`[export] Next: python train_model.py --data ${outDir} --config ${outDir}/model-config.json`);
}

main().catch((err) => {
  console.error("[export] fatal:", err?.message || err);
  process.exit(1);
});
