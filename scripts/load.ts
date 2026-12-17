#!/usr/bin/env node
/**
 * Skill 1 — Sports Data Engineering & Backfill
 *
 * Database loader: reads NormalizedBatch JSON from the bronze layer and
 * inserts/upserts into the Neon/PGLite database.
 *
 * Works in two modes:
 *   - live: DATABASE_URL is set (Neon) or PGLite is available → inserts rows
 *   - dry-run: no DB available → validates bronze JSON and reports what would be inserted
 *
 * Usage:
 *   npx tsx scripts/load.ts --source football-data --dataset fixtures --season 2024/25 --league E0
 *   npx tsx scripts/load.ts --all                                                        (everything in bronze)
 *
 * Env:
 *   DATABASE_URL — if set, uses Neon; otherwise tries PGLite, then dry-run.
 */

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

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

const TABLE_ALLOWLIST = new Set([
  "teams",
  "leagues",
  "seasons",
  "matches",
  "match_events",
  "lineups",
  "odds_snapshots",
  "betting_markets",
  "team_strength",
  "league_tables",
  "entity_resolution",
]);

function safeTable(name: string): string {
  if (!TABLE_ALLOWLIST.has(name)) {
    throw new Error(`Unsafe table name: ${name}`);
  }
  return name;
}

const LOAD_ORDER: string[] = [
  "leagues",
  "teams",
  "seasons",
  "matches",
  "entity_resolution",
  "odds_snapshots",
  "betting_markets",
  "match_events",
  "lineups",
  "team_strength",
  "league_tables",
];

/** Database connection interface. */
interface Db {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>;
  close?(): Promise<void>;
}

/** Try to open a live DB connection. Returns null if unavailable. */
async function openDb(): Promise<Db | null> {
  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { Pool } = require("pg");
      const pool = new Pool({ connectionString: databaseUrl, max: 1 });
      const client = await pool.connect();
      return {
        query: <T = Record<string, unknown>>(text: string, params?: unknown[]) =>
          client.query<T>(text, params).then((r) => r.rows),
        close: () => client.release().then(() => pool.end()),
      };
    } catch {
      // pg not available or connection failed — fall through
    }
  }

  // Try PGLite (may not work in all environments — see waitReady issue).
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { PGlite } = require("@electric-sql/pglite");
    const pg = new PGlite();
    // Don't await waitReady — it can hang in some environments.
    // Try a quick query to test connectivity.
    try {
      await pg.query("select 1");
      return {
        query: <T = Record<string, unknown>>(text: string, params?: unknown[]) =>
          pg.query<T>(text, params).then((r) => r.rows),
        close: () => Promise.resolve(),
      };
    } catch {
      // PGLite not ready — fall through to dry-run
    }
  } catch {
    // PGlite not installed
  }

  return null;
}

/** Apply migrations to the DB (live mode only). */
async function applyMigrations(db: Db): Promise<void> {
  const entries = readdirSync("migrations").filter((f) => f.endsWith(".sql"));
  await db.query(
    "create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const doneRows = await db.query<{ name: string }>("select name from _migrations");
  const done = doneRows.rows.map((r) => r.name);

  for (const name of entries) {
    if (done.includes(name)) continue;
    const text = readFileSync(join("migrations", name), "utf8");
    const statements = splitStatements(text).filter((s) => s.length > 0);
    for (const stmt of statements) {
      await db.query(stmt);
    }
    await db.query("insert into _migrations (name) values ($1)", [name]);
  }
}

/** Split a migration file into individual statements. */
function splitStatements(sqlText: string): string[] {
  const statements: string[] = [];
  let current = "";
  let inString = false;
  let stringChar: string | null = null;

  for (let i = 0; i < sqlText.length; i += 1) {
    const ch = sqlText[i];
    const next = sqlText[i + 1];
    if (inString) {
      current += ch;
      if (ch === stringChar) {
        if (next === stringChar) {
          current += next;
          i += 1;
        } else {
          inString = false;
          stringChar = null;
        }
      }
      continue;
    }
    if (ch === "'" || ch === '"') {
      inString = true;
      stringChar = ch;
      current += ch;
      continue;
    }
    if (ch === ";") {
      statements.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  const last = current.trim();
  if (last) statements.push(last);
  return statements;
}

/** Upsert a single row (live mode). */
async function upsertRowLive(db: Db, table: string, row: Record<string, unknown>): Promise<void> {
  const id = row.id;
  if (!id) return;
  const tableName = safeTable(table);
  const cols = Object.keys(row).filter((k) => k !== "id");

  const exists = await tableRowExistsLive(db, tableName, id);
  const colList = ["id", ...cols].join(", ");
  const placeholders = ["$1", ...cols.map((_, i) => `$${i + 2}`)].join(", ");
  const values = [id, ...cols.map((c) => row[c])];

  if (exists) {
    const setClause = cols.map((c, i) => `${c} = $${i + 3}`).join(", ");
    const updateValues = [...values, ...cols.map((c) => row[c])];
    await db.query(
      `insert into ${tableName} (${colList}) values (${placeholders}) on conflict (id) do update set ${setClause}`,
      updateValues,
    );
  } else {
    await db.query(`insert into ${tableName} (${colList}) values (${placeholders})`, values);
  }
}

async function tableRowExistsLive(
  db: Db,
  table: string,
  id: string,
): Promise<boolean> {
  const rows = await db.query<{ id: string }>(`select id from ${table} where id = $1`, [id]);
  return rows.length > 0;
}

/** Validate a row without inserting (dry-run mode). */
function validateRow(table: string, row: Record<string, unknown>): { ok: boolean; reason?: string } {
  const tableName = safeTable(table);
  if (!row.id) return { ok: false, reason: "missing id" };
  return { ok: true };
}

async function main() {
  const source = parsed.source;
  const dataset = parsed.dataset;
  const season = parsed.season;
  const league = parsed.league;

  if (hasFlag("--full-backfill")) {
    await loadAll();
    return;
  }

  if (!source || !dataset || !season) {
    console.error(
      "Usage: npx tsx scripts/load.ts --source <src> --dataset <ds> --season <season> [--league <league>]\n" +
        "       npx tsx scripts/load.ts --full-backfill",
    );
    process.exit(1);
  }

  const leagueDir = league ?? "all";
  // The ingest writes to {source}:league:{code} as the league directory.
  const leagueDirFull = league ? `${source}:league:${league}` : "all";
  const dir = join(BRONZE_ROOT, source, dataset, season, leagueDirFull);

  if (!existsSync(dir)) {
    console.error(`Bronze directory not found: ${dir}`);
    process.exit(1);
  }

  const db = await openDb();
  const live = db !== null;

  if (live) {
    console.log("[load] live mode — inserting into database");
    await applyMigrations(db as Db);
  } else {
    console.log("[load] dry-run mode — no database available, validating only");
  }

  await loadDirectory(db as Db, dir, source, dataset, season, leagueDirFull, live);

  if (live) {
    await (db as Db).close?.();
  }
  process.exit(0);
}

/** Load every JSON manifest under BRONZE_ROOT in dependency order. */
async function loadAll(): Promise<void> {
  const root = BRONZE_ROOT;
  if (!existsSync(root)) {
    console.error(`Bronze root not found: ${root}`);
    process.exit(1);
  }

  const db = await openDb();
  const live = db !== null;

  if (live) {
    console.log("[load] live mode — inserting into database");
    await applyMigrations(db as Db);
  } else {
    console.log("[load] dry-run mode — no database available, validating only");
  }

  const pending: Array<{
    dir: string;
    table: string;
    source: string;
    dataset: string;
    seasonLabel: string;
    leagueId: string;
  }> = [];

  function walk(dir: string, depth: number, ctx: { source?: string; dataset?: string; seasonLabel?: string; leagueId?: string }): void {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        const nextCtx = { ...ctx };
        if (depth === 0) nextCtx.source = entry.name;
        else if (depth === 1) nextCtx.dataset = entry.name;
        else if (depth === 2) nextCtx.seasonLabel = entry.name;
        else if (depth === 3) nextCtx.leagueId = entry.name;
        walk(full, depth + 1, nextCtx);
      } else if (entry.isFile() && entry.name.endsWith(".json") && entry.name !== "manifest.json") {
        const table = entry.name.replace(/\.json$/, "");
        if (ctx.source && ctx.dataset && ctx.seasonLabel && ctx.leagueId) {
          pending.push({
            dir,
            table,
            source: ctx.source,
            dataset: ctx.dataset,
            seasonLabel: ctx.seasonLabel,
            leagueId: ctx.leagueId,
          });
        }
      }
    }
  }

  walk(root, 0, {});

  pending.sort((a, b) => LOAD_ORDER.indexOf(a.table) - LOAD_ORDER.indexOf(b.table));

  let totalInserted = 0;
  for (const item of pending) {
    const filePath = join(item.dir, `${item.table}.json`);
    const rows = JSON.parse(readFileSync(filePath, "utf8"));
    if (!Array.isArray(rows) || rows.length === 0) continue;

    let inserted = 0;
    for (const row of rows) {
      const v = validateRow(item.table, row);
      if (!v.ok) {
        console.warn(`[load] skip ${item.table}: ${v.reason}`);
        continue;
      }
      if (live) {
        await upsertRowLive(db as Db, item.table, row);
      }
      inserted += 1;
    }
    totalInserted += inserted;
    const mode = live ? "inserted" : "would insert";
    console.log(
      `[load] ${item.source}:${item.dataset}/${item.seasonLabel}/${item.leagueId} → ${item.table}: ${inserted} rows (${mode})`,
    );
  }

  console.log(`[load] done — ${totalInserted} total rows ${live ? "" : "would be "}inserted/updated.`);
  if (live) {
    await (db as Db).close?.();
  }
}

/** Load a single directory's tables in dependency order. */
async function loadDirectory(
  db: Db | null,
  dir: string,
  source: string,
  dataset: string,
  seasonLabel: string,
  leagueId: string,
  live: boolean,
): Promise<void> {
  const files = readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "manifest.json");
  files.sort((a, b) => LOAD_ORDER.indexOf(a.replace(/\.json$/, "")) - LOAD_ORDER.indexOf(b.replace(/\.json$/, "")));

  for (const file of files) {
    const table = safeTable(file.replace(/\.json$/, ""));
    const rows = JSON.parse(readFileSync(join(dir, file), "utf8"));
    if (!Array.isArray(rows) || rows.length === 0) continue;

    let inserted = 0;
    for (const row of rows) {
      const v = validateRow(table, row);
      if (!v.ok) {
        console.warn(`[load] skip ${table}: ${v.reason}`);
        continue;
      }
      if (live && db) {
        await upsertRowLive(db, table, row);
      }
      inserted += 1;
    }
    const mode = live ? "inserted" : "would insert";
    console.log(`[load] ${source}:${dataset}/${seasonLabel}/${leagueId} → ${table}: ${inserted} rows (${mode})`);
  }
}

main().catch((err) => {
  console.error("[load] fatal:", err?.message || err);
  process.exit(1);
});
