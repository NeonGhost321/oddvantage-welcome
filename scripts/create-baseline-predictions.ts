#!/usr/bin/env node
/**
 * Create baseline predictions from market data for Skill 3 evaluation.
 * Uses devigged market probabilities as "model" predictions.
 */

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:fs";

const FEATURES_PATH = "data/ml/football-1x2/features.csv";
const TARGETS_PATH = "data/ml/football-1x2/targets.csv";
const OUT_PATH = "data/eval/baseline-predictions.json";

// Parse CSV line handling simple cases (no quoted fields with commas in our data)
function parseCSVLine(line: string): string[] {
  return line.split(",");
}

// Load targets into a map
const targetsMap = new Map<string, number>();
const targetLines = readFileSync(TARGETS_PATH, "utf8").trim().split("\n");
for (let i = 1; i < targetLines.length; i++) {
  const parts = parseCSVLine(targetLines[i]);
  if (parts.length >= 2) {
    targetsMap.set(parts[0], parseInt(parts[1], 10));
  }
}

// Load features and create predictions
const featureLines = readFileSync(FEATURES_PATH, "utf8").trim().split("\n");
const header = parseCSVLine(featureLines[0]);
const matchIdIdx = header.indexOf("match_id");
const leagueIdIdx = header.indexOf("league_id");
const seasonIdIdx = header.indexOf("season_id");
const kickoffIdx = header.indexOf("kickoff_utc");
const homeTeamIdx = header.indexOf("home_team_id");
const awayTeamIdx = header.indexOf("away_team_id");
const marketHomeIdx = header.indexOf("marketHomeProb");
const marketDrawIdx = header.indexOf("marketDrawProb");
const marketAwayIdx = header.indexOf("marketAwayProb");

const predictions: any[] = [];

for (let i = 1; i < featureLines.length; i++) {
  const parts = parseCSVLine(featureLines[i]);
  const matchId = parts[matchIdIdx];
  const actual = targetsMap.get(matchId);
  if (actual === undefined || actual < 0) continue;

  const marketHomeProb = parseFloat(parts[marketHomeIdx]);
  const marketDrawProb = parseFloat(parts[marketDrawIdx]);
  const marketAwayProb = parseFloat(parts[marketAwayIdx]);

  // Normalize market probs to sum to 1
  const sum = marketHomeProb + marketDrawProb + marketAwayProb;
  const normalized = sum > 0
    ? [marketHomeProb / sum, marketDrawProb / sum, marketAwayProb / sum]
    : [1/3, 1/3, 1/3];

  const predictedClass = normalized.indexOf(Math.max(...normalized));
  const betPlaced = Math.abs(normalized[predictedClass] - 1/3) > 0.05;

  // Simple Kelly stake
  const edge = normalized[predictedClass] - 1/3;
  const kellyFraction = Math.max(0, edge * 0.25);
  const stake = kellyFraction > 0 ? 100 * kellyFraction : 0;

  // P&L: if bet on correct outcome, profit = stake * (odds - 1), else -stake
  // Use market odds (1/fair_prob) as proxy
  const fairOdds = 1 / normalized[predictedClass];
  const pnl = predictedClass === actual ? stake * (fairOdds - 1) : -stake;

  // CLV
  const clv = (1 / (1 / normalized[predictedClass])) - (1 / (1 / normalized[predictedClass])); // = 0 for baseline

  // Segments
  const segments: string[] = [];
  if (marketHomeProb > 0.5) segments.push("home-favourite");
  if (marketDrawProb > 0.4) segments.push("draw-heavy");
  if (actual === 0) segments.push("home-win");
  if (actual === 1) segments.push("draw");
  if (actual === 2) segments.push("away-win");
  if (!betPlaced) segments.push("guardrail_blocked");

  predictions.push({
    matchId,
    leagueId: parts[leagueIdIdx],
    seasonId: parts[seasonIdIdx],
    kickoffUtc: parts[kickoffIdx],
    homeTeamId: parts[homeTeamIdx],
    awayTeamId: parts[awayTeamIdx],
    probs: normalized,
    actual,
    betPlaced,
    kellyFraction,
    stake,
    pnl,
    clv: 0, // baseline has no CLV vs itself
    segments,
  });
}

writeFileSync(OUT_PATH, JSON.stringify(predictions, null, 2));
console.log(`Created ${predictions.length} baseline predictions in ${OUT_PATH}`);
