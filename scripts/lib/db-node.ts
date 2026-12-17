/**
 * Scripts-only database module. Unlike `src/lib/db.ts` (which uses
 * `import.meta.glob` and only works under Vite), this module reads migration
 * SQL files with `fs` and works under plain Node / tsx.
 *
 * Connection order:
 *   1. DATABASE_URL → Neon via node-postgres (`pg`)
 *   2. PGLite embedded Postgres (with waitReady timeout)
 *   3. null → dry-run mode (no DB)
 */

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MIGRATIONS_DIR = join(process.cwd(), "migrations");

const OID_INT8 = 20;
const OID_DATE = 1082;
const OID_INTERVAL = 1186;
const identity = (v: string) => v;

export interface SqlLike {
  <T = Record<string, unknown>>(
    strings: TemplateStringsArray,
    ...values: unknown[]
  ): Promise<T[]>;
  query<T = Record<string, unknown>>(
    text: string,
    params?: unknown[],
  ): Promise<T[]>;
  close?(): Promise<void>;
}

let sqlPromise: Promise<SqlLike> | null = null;

function toSql(
  run: (text: string, params: unknown[]) => Promise<unknown[]>,
): SqlLike {
  const sql = (async <T = Record<string, unknown>>(
    strings: TemplateStringsArray,
    ...values: unknown[]
  ): Promise<T[]> => {
    let text = strings[0];
    for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
    return run(text, values) as Promise<T[]>;
  }) as unknown as SqlLike;
  sql.query = <T = Record<string, unknown>>(
    text: string,
    params: unknown[] = [],
  ): Promise<T[]> => run(text, params) as Promise<T[]>;
  return sql;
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

async function applyMigrations(db: { query: (text: string, params?: unknown[]) => Promise<unknown[]> }): Promise<void> {
  await db.query(
    "create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())",
  );

  let entries: string[];
  try {
    entries = readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith(".sql"));
  } catch {
    entries = [];
  }

  const doneRows = await db.query<{ name: string }>("select name from _migrations");
  const done = doneRows.rows.map((r) => r.name);

  for (const name of entries) {
    if (done.includes(name)) continue;
    const text = readFileSync(join(MIGRATIONS_DIR, name), "utf8");
    const statements = splitStatements(text).filter((s) => s.length > 0);
    for (const stmt of statements) {
      await db.query(stmt);
    }
    await db.query("insert into _migrations (name) values ($1)", [name]);
  }
}

/** Try node-postgres with DATABASE_URL. */
async function tryNeon(): Promise<SqlLike | null> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { Pool } = require("pg");
    const pool = new Pool({ connectionString: databaseUrl, max: 1 });
    const client = await pool.connect();
    await applyMigrations({
      query: <T = Record<string, unknown>>(text: string, params?: unknown[]) =>
        client.query<T>(text, params).then((r) => r.rows),
    });
    return toSql(
      async <T = Record<string, unknown>>(text: string, params: unknown[]) => {
        const res = await client.query<T>(text, params);
        return res.rows as T[];
      },
    );
  } catch {
    return null;
  }
}

/** Try PGLite with a timeout on waitReady. */
async function tryPglite(): Promise<SqlLike | null> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { PGlite } = require("@electric-sql/pglite");
    const pg = new PGlite({
      parsers: {
        [OID_INT8]: Number,
        [OID_DATE]: identity,
        [OID_INTERVAL]: identity,
      },
    });

    // waitReady can hang in some environments — timeout after 5s.
    const readyPromise = pg.waitReady;
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("pglite waitReady timeout")), 5000),
    );
    await Promise.race([readyPromise, timeoutPromise]);

    await applyMigrations({
      query: <T = Record<string, unknown>>(text: string, params?: unknown[]) =>
        pg.query<T>(text, params).then((r) => r.rows),
    });

    return toSql(
      async <T = Record<string, unknown>>(text: string, params: unknown[]) => {
        const res = await pg.query<T>(text, params);
        return res.rows as T[];
      },
    );
  } catch {
    return null;
  }
}

/** Get a working DB connection, or null if none available. */
export async function getSqlNode(): Promise<SqlLike | null> {
  if (sqlPromise) return sqlPromise;
  sqlPromise = (async () => {
    const neon = await tryNeon();
    if (neon) return neon;
    const pglite = await tryPglite();
    if (pglite) return pglite;
    return null;
  })();
  return sqlPromise;
}

export async function ensureDbReadyNode(): Promise<SqlLike | null> {
  return getSqlNode();
}
