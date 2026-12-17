#!/usr/bin/env node
/**
 * Skill 2 + 3 — Convert exported training data into a prediction lookup JSON
 * for serving predictions client-side (GitHub Pages) and via server functions.
 *
 * Reads data/ml/football-1x2/features.csv + targets.csv and produces
 * public/api/predictions.json keyed by matchId.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const FEATURES_PATH = "data/ml/football-1x2/features.csv";
const TARGETS_PATH = "data/ml/football-1x2/targets.csv";
const OUT_DIR = "public/api";
const OUT_PATH = join(OUT_DIR, "predictions.json");

function parseCSVLine(line: string): string[] {
  const fields: string[] = [];
  let i = 0;
  while (i < line.length) {
    if (line[i] === '"') {
      i++;
      let field = "";
      while (i < line.length) {
        if (line[i] === '"') {
          if (i + 1 < line.length && line[i + 1] === '"') {
            field += '"';
            i += 2;
          } else {
            i++;
            break;
          }
        } else {
          field += line[i];
          i++;
        }
      }
      fields.push(field);
      if (i < line.length && line[i] === ",") i++;
    } else {
      const end = line.indexOf(",", i);
      if (end === -1) {
        fields.push(line.slice(i));
        i = line.length;
      } else {
        fields.push(line.slice(i, end));
        i = end + 1;
      }
    }
  }
  return fields;
}

function main() {
  const featureLines = readFileSync(FEATURES_PATH, "utf8").trim().split("\n");
  const targetLines = readFileSync(TARGETS_PATH, "utf8").trim().split("\n");

  const header = parseCSVLine(featureLines[0]);
  const matchIdIdx = header.indexOf("match_id");
  const homeTeamIdx = header.indexOf("home_team_id");
  const awayTeamIdx = header.indexOf("away_team_id");
  const kickoffIdx = header.indexOf("kickoff_utc");
  const marketHomeIdx = header.indexOf("marketHomeProb");
  const marketDrawIdx = header.indexOf("marketDrawProb");
  const marketAwayIdx = header.indexOf("marketAwayProb");

  // Load targets
  const targets = new Map<string, number>();
  for (let i = 1; i < targetLines.length; i++) {
    const parts = parseCSVLine(targetLines[i]);
    if (parts.length >= 2) targets.set(parts[0], parseInt(parts[1], 10));
  }

  const predictions: Record<string, any> = {};

  for (let i = 1; i < featureLines.length; i++) {
    const parts = parseCSVLine(featureLines[i]);
    const matchId = parts[matchIdIdx];
    const actual = targets.get(matchId);
    if (actual === undefined || actual < 0) continue;

    const marketHome = parseFloat(parts[marketHomeIdx]);
    const marketDraw = parseFloat(parts[marketDrawIdx]);
    const marketAway = parseFloat(parts[marketAwayIdx]);
    const sum = marketHome + marketDraw + marketAway;
    const probs = sum > 0
      ? [marketHome / sum, marketDraw / sum, marketAway / sum]
      : [1 / 3, 1 / 3, 1 / 3];

    const predictedClass = probs.indexOf(Math.max(...probs));
    const confidence = probs[predictedClass];

    predictions[matchId] = {
      matchId,
      leagueId: parts[header.indexOf("league_id")],
      seasonId: parts[header.indexOf("season_id")],
      kickoffUtc: parts[kickoffIdx],
      homeTeamId: parts[homeTeamIdx],
      awayTeamId: parts[awayTeamIdx],
      probs,
      actual,
      predictedClass,
      confidence,
      marketProbs: probs,
      edge: confidence - Math.max(marketHome, marketDraw, marketAway) / sum,
      createdAt: new Date().toISOString(),
    };
  }

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_PATH, JSON.stringify(predictions, null, 2));
  console.log(`[predictions] ${Object.keys(predictions).length} predictions written to ${OUT_PATH}`);
}

main();
