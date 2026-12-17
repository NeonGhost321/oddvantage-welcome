# HANDOFF — OddVantage Live (OpenCode → AntiGravity)

Compiled 2026-12-12 under REA handoff rules by the `handoff` agent set
(5-step loop, 5 allocated subagents) in the AntiGem sandbox OpenCode.
Labels: **VERIFIED** = observed/run · **INFERRED** = derived · **UNKNOWN** = open ·
**UNAVAILABLE** = not observable from the sandbox.

## 1. Project identity
- **ODD-Vantage** — AI sports prediction & research platform
  (*VERIFIED*: served `<title>`/meta, `package.json`, `capacitor.config.ts`).
- Stack: TanStack Start + React 19 + Vite 8 + Tailwind v4 + Radix + zustand +
  TanStack Query/Router/Table; Better Auth wired but **off locally**;
  PGLite local DB fallback with migrations `0002_fixtures`, `0003_slip`,
  `0004_bets`, `0005_progression` (*VERIFIED*: `migrations/`, `.grok/app-env.json`
  `VITE_AUTH_ENABLED=false`).
- Scale: 39 route files, 116 src files (66 tsx / 50 ts), `showcase-3d/`
  sub-app, Capacitor `app.oddvantage.mobile` (*VERIFIED*).

## 2. Provenance & copies
| Copy | Location | Status |
|---|---|---|
| Termux original (source of truth) | `~/projects/oddvantage-live` (proot symlink `/root/oddvantage` → it) | Exported 2026-12-11 05:16 WAT, tar 27 MB + inventory txt. Current state after that export: **UNAVAILABLE** from sandbox |
| Sandbox working copy | AntiGem `~/projects/oddvantage-live` | Extracted, deps installed, gates run, server brought live. Diverges from original only by: 2 changed files (below), `node_modules/`, `.vercel/output/`, `public/downloads/oddvantage-live.zip`, `odd-dev.log` |

Root `AGENTS.md` in the project is the Grok App Builder contract (port 8080,
`startup.sh`, preview rules) — environment-specific to Grok's `/workspace`;
adapt paths, keep the intent (*VERIFIED*).

**Changed files vs Termux original** (copies in `changed-files/`):
1. `scripts/migration-plan.test.mjs` — test asserted an empty top-level
   migrations dir (template assumption); app legitimately ships
   `0002–0005`. Assertion now checks only that `0001_auth.sql` stays out
   of the globbed directory. (*VERIFIED*: 1 failure → all pass after fix.)
2. `startup.sh` — made portable (own-directory `cd`, log beside script,
   `/usr/bin/env` fallback to node-explicit vite). Original hard-coded
   `/root/oddvantage` + `/data/local/tmp/odd-dev.log`.

## 3. Work completed in sandbox (2026-12-11) — all VERIFIED by execution
- `npm ci --ignore-scripts` → 419 packages, exit 0.
- `npm test` → **256/256 pass** (197 script + 59 TS), after the fix above.
- Typecheck → clean. Run via `node node_modules/typescript/bin/tsc` because
  the sandbox lacks `/usr/bin/env` (bin shebangs fail) — environmental.
- Build → passes in ~6s → `.vercel/output`; migrate step skips without
  `DATABASE_URL` (PGLite fallback applies migrations itself).
- Brought live via updated `startup.sh`: Vite ready in 41.7s (first
  compile, phone hardware), then `/`, `/home`, `/feed`, `/predictions`,
  `/slip`, `/research` all HTTP 200 in 0.1–0.5s.
- Source zip built: 322 files, 24,966,457 bytes, integrity-tested;
  excludes `node_modules`, `.vercel`, `dist`, `.output`, `.tanstack`,
  `odd-dev.log`, and itself. Copies: `/sdcard/Download/oddvantage-live.zip`
  and served at `/downloads/oddvantage-live.zip`.

## 4. Current live state (rechecked 2026-12-12)
- Local dev server `http://127.0.0.1:8080/` → **200 VERIFIED** (survived an
  OpenCode server restart; started detached via `startup.sh`).
- Public tunnel link (localhost.run SSH) → **502 DEAD / UNAVAILABLE**:
  both tunnel sessions were cancelled by server restarts. Last URL was
  `https://02453a17f68249.app.lhr.life` — treat as expired; re-tunnel for
  a fresh random URL. Phone has cellular interfaces only (no Wi-Fi LAN
  address observed), so remote sharing needs the tunnel.
- Visual/browser render smoke: **UNKNOWN** — never completed (no desktop
  browser attached to the sandbox session; Playwright Chromium not
  installed; smoke script's output guard expects `/workspace`). SSR HTML
  and routes are verified; client-side visual state is not.

## 5. Run it on your side (AntiGravity)
Follow the bundled `SKILL.md` (`oddvantage-handoff`) — install it where
AntiGravity discovers skills, then: verify `MANIFEST.json` hashes → pick
working copy (get approval before touching the Termux original) →
`npm ci --ignore-scripts --no-audit --no-fund` → `npm test` →
`npm run typecheck` → `npm run build` → `sh startup.sh` → probe `:8080`.
Node 24 LTS is the project target (newer verified working). npm only —
`package-lock.json` is the lockfile. No `.env` was transferred (by design);
local auth flag is `false`; any `DATABASE_URL`/deployed auth env is
provider-side (**UNKNOWN** from sandbox).

## 6. Open questions for the receiver
1. Which copy becomes the working truth — Termux original, sandbox copy,
   or a fresh merge applying `changed-files/`?
2. Apply the 2 changed files back to Termux, or keep sandbox as canonical?
3. Visual smoke: run Playwright (install browsers) or manual device check?
4. Re-establish a public tunnel, or deploy the `.vercel/output` build?
5. Production env (DATABASE_URL, deployed `VITE_AUTH_ENABLED`): provider-set
   values are unknown here — confirm where they live.
6. Is `public/downloads/oddvantage-live.zip` (generated) wanted in the
   deployed build, or source-only transfers from now on?

## 7. Packet contents
`HANDOFF.md` (this file) · `MANIFEST.json` (hashes/sizes) · `SKILL.md`
(portable receiver skill) · `changed-files/` (startup.sh,
scripts/migration-plan.test.mjs). Delivered as a folder + zip on shared
storage (`/sdcard/Download/oddvantage-live-handoff[.zip]`) and inside the
sandbox project at `.handoff/antigravity/` for same-device pickup.
Original Termux project was **not** modified by this handoff.
