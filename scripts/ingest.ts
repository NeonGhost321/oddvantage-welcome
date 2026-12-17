#!/usr/bin/env node
/**
 * Skill 1 — Sports Data Engineering & Backfill
 *
 * CLI entry point for the ingestion pipeline.
 *
 * Architecture:
 *   Extractors fetch + normalize data, output NormalizedBatch records.
 *   The CLI writes NormalizedBatch JSON to the bronze layer:
 *     data/bronze/{source}/{dataset}/{seasonLabel}/{leagueId}.json
 *
 * Usage:
 *   npx tsx scripts/ingest.ts --list
 *   npx tsx scripts/ingest.ts --source football-data --season 2025/26
 *   npx tsx scripts/ingest.ts --source football-data --league E0 --season 2025/26
 *   npx tsx scripts/ingest.ts --all
 */

import { createIngestor } from "@/lib/data/ingest";
import { FootballDataExtractor } from "@/lib/data/extractors/football-data";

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
const hasFlag = (flag: string) => bareFlags.includes(flag) || args.includes(flag);

async function main() {
  const ingestor = createIngestor();

  // Register the football-data extractor (scope is resolved below).
  const fx = new FootballDataExtractor();
  ingestor.register(fx);

  if (hasFlag("--list")) {
    console.log("Registered sources:", ingestor.listSources().join(", "));
    return;
  }

  const source = parsed.source;
  const season = parsed.season;
  const league = parsed.league;

  if (hasFlag("--all")) {
    const result = await ingestor.runAll({ runId: `ingest-${Date.now()}` });
    console.log(JSON.stringify(result, null, 2));
    if (result.failed.length > 0) process.exit(1);
    return;
  }

  if (!source) {
    console.error(
      "Usage: npx tsx scripts/ingest.ts --source football-data [--league E0] [--season 2025/26]\n" +
        "       npx tsx scripts/ingest.ts --all\n" +
        "       npx tsx scripts/ingest.ts --list",
    );
    process.exit(1);
  }

  if (source !== "football-data") {
    console.error(
      `Unknown source: ${source}. Registered: ${ingestor.listSources().join(", ")}`,
    );
    process.exit(1);
  }

  const scope = league && season
    ? [{ seasonLabel: season, leagueId: `football-data:league:${league}` }]
    : season
      ? undefined
      : [];

  // Re-register with scope so runAll uses it.
  ingestor.register(fx, scope);

  const result = await ingestor.runAll({
    runId: `ingest-${Date.now()}`,
    sources: [source],
  });

  console.log(JSON.stringify(result, null, 2));

  if (result.failed.length > 0) {
    process.exit(1);
  }

  process.exit(0);
}

main().catch((err) => {
  console.error("[ingest] fatal:", err?.message || err);
  process.exit(1);
});
