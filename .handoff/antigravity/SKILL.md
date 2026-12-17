---
name: oddvantage-handoff
description: Resume the ODD-Vantage live project after a CLI-to-CLI handoff (OpenCode to AntiGravity or any agent). Use when HANDOFF.md/MANIFEST.json from the oddvantage-live handoff packet are present, or when asked to continue, verify, run, build, or transfer the OddVantage app originally from Termux ~/projects/oddvantage-live.
---

# OddVantage Handoff — Receiver Instructions

You received this project from another CLI agent (OpenCode in the AntiGem
sandbox) via a handoff packet compiled under REA rules. Follow this skill
exactly; do not improvise around the evidence labels.

## 1. Read and verify before acting
1. Read `HANDOFF.md` in the packet in full.
2. Verify `MANIFEST.json` hashes for key files in your working copy.
   Mismatches = UNKNOWN state: stop and report, do not guess which copy wins.
3. Note every item labelled UNKNOWN or UNAVAILABLE — carry the labels
   forward in your own reports. Never upgrade a label without new evidence
   (a run, a read, a hash).

## 2. Choose your working copy (never overwrite the original blindly)
- **Termux original:** `~/projects/oddvantage-live` — the source of truth as
  exported 2026-12-11 05:16 WAT. Applying sandbox changes there requires
  explicit user approval; use the packet's `changed-files/` to diff/apply.
- **Sandbox copy:** the extracted copy where the gates were run (has
  `node_modules`, `.vercel/output`, generated zip in `public/downloads/`).
- If unsure which copy you are in, establish it with `pwd` + manifest hashes
  before editing anything.

## 3. Install and run the gates
- Runtime: Node (project targets Node 24 LTS; newer works). Package manager:
  **npm** (`package-lock.json` present — do not switch to pnpm/bun).
- Install: `npm ci --ignore-scripts --no-audit --no-fund`
  (`--ignore-scripts` skips the Playwright browser download; only drop it
  if you intend to run browser smoke).
- Tests: `npm test` — expect 256 pass (197 script + 59 TS).
- Typecheck: `npm run typecheck`.
- Build: `npm run build` — output in `.vercel/output`; the migrate step
  skips when `DATABASE_URL` is unset and the app falls back to local PGLite.
- **Sandbox quirk:** in the AntiGem sandbox there is no `/usr/bin/env`, so
  `tsc`/`vite` bin shebangs fail. Run them through node explicitly:
  `node node_modules/typescript/bin/tsc --noEmit` and
  `node scripts/with-app-env.mjs node node_modules/vite/bin/vite.js build`.
  This is environmental, not an app defect — Termux has a working `env`.

## 4. Bring it live
- Start with the project `startup.sh` (idempotent: probes port 8080 first,
  backgrounds the dev server, safe to re-run). In the sandbox copy it has
  been made portable (relative to its own directory, `/usr/bin/env`
  fallback to the node-explicit form).
- Dev server binds `0.0.0.0:8080`. First compile on phone-class hardware
  can take ~40s; subsequent responses are fast.
- Verify with real requests (root + a few routes), not just process
  existence. A visual/browser smoke was **not** completed at handoff time
  (no browser attached) — if you can, run `scripts/browser-smoke.mjs`
  (needs Playwright Chromium; note its output guard expects `/workspace`,
  adapt the output path, never the guard's intent).

## 5. REA rules that survive the handoff
- Read-only until the user authorizes otherwise; never modify the original
  target without explicit approval; state action/resources/risk/
  reversibility before consequential changes.
- Label conclusions VERIFIED / INFERRED / UNKNOWN / UNAVAILABLE.
- Never fabricate evidence, capabilities, API responses, or test results.
- Auth is OFF locally (`VITE_AUTH_ENABLED=false` in `.grok/app-env.json`);
  the deployed Vercel flag is provider-side and UNKNOWN from here.
- No secrets in the packet by design: no `.env` was transferred. If the
  app needs `DATABASE_URL`/auth creds on your side, obtain them via the
  platform, never from the sending agent's memory.

## 6. Report back in the same format
State: working copy used, gates run with results, live URL(s) verified,
hash mismatches if any, and every carried-over UNKNOWN/UNAVAILABLE item
with its new label and the evidence that changed it.
