#!/usr/bin/env node
/**
 * Static GitHub Pages build.
 *
 * Produces an SPA shell (TanStack Start `spa` mode) under `PAGES_BASE`, then
 * adds the two files GitHub Pages needs: a `404.html` copy of the shell (deep
 * links) and `.nojekyll` (so `_`-prefixed assets are served).
 *
 * Usage:  node scripts/build-pages.mjs
 * Env:    PAGES_BASE  (default "/oddvantage-live/")
 */
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = process.env.PAGES_BASE || "/oddvantage-live/";

const result = spawnSync(
  process.execPath,
  [
    join(root, "scripts/with-app-env.mjs"),
    process.execPath,
    join(root, "node_modules/vite/bin/vite.js"),
    "build",
  ],
  {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, PAGES_BUILD: "1", PAGES_BASE: base, NITRO_PRESET: "static" },
  },
);

if (result.status !== 0) process.exit(result.status ?? 1);

// TanStack Start emits the SPA document as `_shell.html`; GitHub Pages needs a
// real `index.html` plus a `404.html` fallback for deep links.
const outDirs = ["dist/client", "dist", ".output/public"].filter((dir) =>
  existsSync(join(root, dir, "_shell.html")) || existsSync(join(root, dir, "index.html")),
);

if (outDirs.length === 0) {
  console.error("[build-pages] No _shell.html or index.html found to publish.");
  process.exit(1);
}

const outDir = join(root, outDirs[0]);
const shell = existsSync(join(outDir, "_shell.html"))
  ? join(outDir, "_shell.html")
  : join(outDir, "index.html");

copyFileSync(shell, join(outDir, "index.html"));
copyFileSync(shell, join(outDir, "404.html"));
writeFileSync(join(outDir, ".nojekyll"), "");

// Stale server artefacts confuse the Pages upload.
for (const junk of ["_worker.js", "server", "nitro.json"]) {
  const path = join(outDir, junk);
  if (existsSync(path) && junk !== "server") rmSync(path, { recursive: true, force: true });
}

console.log(`[build-pages] Ready: ${relative(root, outDir)} (base ${base})`);
console.log("[build-pages] index.html, 404.html and .nojekyll are in place.");
