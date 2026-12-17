#!/usr/bin/env node
/**
 * Skill 1 — Batch ingestion: decade-scale sports data backfill.
 *
 * Runs all league/season combinations through the football-data.co.uk extractor
 * in a single Node process (no tsx startup overhead per call), writing bronze
 * JSON to data/bronze/.
 *
 * Usage:
 *   npx tsx scripts/ingest-all.ts           # all leagues, seasons 2016/17–2025/26
 *   npx tsx scripts/ingest-all.ts --league E0 --season 2024/25   # single combo
 *   npx tsx scripts/ingest-all.ts --seasons 2024/25,2025/26      # specific seasons
 *
 * Env: none required (bronze JSON only; DB load is a separate step).
 */

import { FootballDataExtractor } from "@/lib/data/extractors/football-data";
import { FOOTBALL_DATA_LEAGUES, footballDataLeagueId } from "@/lib/data/extractors/football-data";
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const BRONZE_ROOT = "data/bronze";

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

/** All seasons from 2016/17 through 2025/26 (decade backfill). */
const ALL_SEASONS = [
  "2016/17", "2017/18", "2018/19", "2019/20", "2020/21",
  "2021/22", "2022/23", "2023/24", "2024/25", "2025/26",
];

function parseSeasons(input?: string): string[] {
  if (!input) return ALL_SEASONS;
  return input.split(",").map((s) => s.trim()).filter(Boolean);
}

async function main() {
  const extractor = new FootballDataExtractor({
    log: (msg, ...a) => console.log("[ingest-all]", msg, ...a),
  });

  const leagueFilter = parsed.league;
  const seasons = parseSeasons(parsed.season);

  const leagueCodes = leagueFilter
    ? [leagueFilter]
    : Object.keys(FOOTBALL_DATA_LEAGUES);

  let totalCombos = 0;
  let totalRecords = 0;
  let failedCombos: Array<{ league: string; season: string; error: string }> = [];

  console.log(
    `[ingest-all] Starting: ${leagueCodes.length} league(s) × ${seasons.length} season(s) = ${leagueCodes.length * seasons.length} combinations`,
  );

  for (const code of leagueCodes) {
    const leagueInfo = FOOTBALL_DATA_LEAGUES[code as keyof typeof FOOTBALL_DATA_LEAGUES];
    if (!leagueInfo) {
      console.log(`[ingest-all] Unknown league code: ${code}, skipping`);
      continue;
    }
    console.log(`[ingest-all] League ${code} (${leagueInfo.name}, ${leagueInfo.country})`);

    for (const season of seasons) {
      totalCombos += 1;
      const leagueId = footballDataLeagueId(code);

      try {
        const result = await extractor.extract({
          seasonLabel: season,
          leagueId,
        });

        // Write bronze JSON.
        const seasonDir = season;
        const leagueDir = leagueId;
        const dir = join(BRONZE_ROOT, extractor.source, extractor.dataset, seasonDir, leagueDir);
        mkdirSync(dir, { recursive: true });

        const tables = [
          "teams", "leagues", "seasons", "matches",
          "match_events", "lineups", "odds_snapshots",
          "betting_markets", "team_strength", "league_tables",
          "entity_resolution",
        ] as const;

        let dirRecords = 0;
        for (const table of tables) {
          const rows = result.normalized[table];
          if (!rows || rows.length === 0) continue;
          writeFileSync(join(dir, `${table}.json`), JSON.stringify(rows, null, 2));
          dirRecords += rows.length;
        }

        const manifest = {
          source: extractor.source,
          dataset: extractor.dataset,
          seasonLabel: season,
          leagueId,
          recordsSeen: result.recordsSeen,
          tables: Object.fromEntries(
            tables.map((t) => [t, result.normalized[t]?.length ?? 0]),
          ),
          writtenAt: new Date().toISOString(),
        };
        writeFileSync(join(dir, "manifest.json"), JSON.stringify(manifest, null, 2));

        totalRecords += dirRecords;
        console.log(
          `  ✓ ${season} → ${result.recordsSeen} raw records, ${dirRecords} normalized rows written to ${dir}`,
        );
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        failedCombos.push({ league: code, season, error: errorMsg });
        console.log(`  ✗ ${season} → FAILED: ${errorMsg}`);
      }
    }
  }

  console.log(`\n[ingest-all] Complete:`);
  console.log(`  Combinations attempted: ${totalCombos}`);
  console.log(`  Total records extracted: ${totalRecords}`);
  console.log(`  Failed: ${failedCombos.length}`);
  if (failedCombos.length > 0) {
    console.log("  Failures:");
    for (const f of failedCombos) {
      console.log(`    ${f.league}/${f.season}: ${f.error}`);
    }
  }
  console.log(`  Bronze output: data/bronze/football-data/fixtures/{season}/{leagueId}/`);

  process.exit(failedCombos.length > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("[ingest-all] fatal:", err?.message || err);
  process.exit(1);
});
