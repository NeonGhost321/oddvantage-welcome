# Plan — hosting ODD-Vantage on GitHub

Status: draft for approval. Nothing in this plan has been applied yet.

## Where we are today

| Item | State |
| --- | --- |
| Source of truth | `https://github.com/NeonGhost321/oddvantage-live` (private, `main`) |
| Hosting | Vercel — `https://oddvantage-live.vercel.app` (production, SSR) |
| Stack | TanStack Start + Router, Vite 8, Nitro `vercel` preset, React 19, Tailwind 4 |
| Rendering | SSR today; every page also renders deterministic content from local modules |
| Server code | Two server functions: `/status` (`live-data.server`) and the assistant (`ask.functions.ts` → xAI) |
| Pages | 39 route files / ~44 URLs |

## Hard constraints of GitHub Pages

1. **Static files only.** No Node runtime, no SSR, no `createServerFn`, no request-time headers.
2. **Private repos cannot publish Pages on the free plan.** Options: make the repo public, or have Pages via a paid plan, or skip Pages (see Option C).
3. Project sites serve from `https://<user>.github.io/<repo>/`, so every asset URL needs a base path (or use a custom domain / user site for `/`).
4. Unknown paths return `404.html`, so deep links need the SPA fallback trick (`404.html` = app shell).
5. The Grok branding injector (`server/middleware/grok-pwa.ts`) and preview chrome do not exist there — the app must not depend on them.

## Option A — GitHub Pages as a static build (recommended if "host on GitHub" means Pages)

A second, static-only build target; Vercel stays the full-featured deployment.

**What changes**
- TanStack Start SPA mode for the Pages build (client routing, prerendered shell), or prerender all routes; Nitro's `vercel` preset off for this build (it is gated on `command === "build"` today).
- Add `build:pages` script → `base: "/oddvantage-live/"`, output `dist-pages/`.
- `public/404.html` that boots the app shell for deep links.
- PWA manifest `start_url`/`scope` rewritten to the repo subpath; service worker scope adjusted.
- `/status` and the assistant become static: `/status` renders a fixed integration snapshot, the assistant shows a "live on the hosted build" state instead of calling xAI.
- GitHub Actions workflow: build → `actions/upload-pages-artifact` → `actions/deploy-pages`, on every push to `main`.
- Repo visibility: public (Pages requirement on free plan).

**Cost / risk**
- ~1–2 hours including verification.
- Two features degrade; everything else (feed, match centre, all tabs, splash, nav, glass UI, localStorage state) is identical.
- Preview-only plumbing (`previewPathRewrite`, preview bridge) is inert and can stay.

**Verify**
- `/`, `/landing`, `/feed`, every `?tab=` route, `/match/ars-che` on the `github.io` URL.
- Deep-link reload of `/match/ars-che?tab=h2h` (404 fallback), no 404 asset requests, mobile 390×844.

## Option B — GitHub Pages as the only host (no Vercel)

Same work as A, plus removing the Vercel dependency and accepting that server-side features are gone permanently. Not recommended while the assistant is part of the product.

## Option C — GitHub as source of truth, Vercel as host (already in place)

Zero new work. Pushes already carry the code; Vercel builds/deploys on demand. Only the automatic push-to-deploy hook is missing, because the Vercel account has no GitHub login connection (dashboard action: Vercel → Account → Login Connections → Connect GitHub). After that, `vercel git connect` gives push-to-deploy and preview URLs per branch.

## Recommendation

- If the goal is a **free public URL of the same app** → Option A, with Vercel kept as the full build.
- If the goal is "the code lives on GitHub and deploys automatically" → Option C, and no Pages work is needed.

## Open questions before implementation

1. Should the repo become public? (required for Pages on the free plan)
2. Subpath `github.io/oddvantage-live/` or a custom domain at the root?
3. Is a static build acceptable, given `/status` and the AI assistant cannot run there?

## Deployment notes learned while shipping to Vercel

- Deploys must come from a directory without `.git`, or Vercel blocks them: `TEAM_ACCESS_REQUIRED` — the commit author (NeonGhost321) is not a member of the Vercel team.
- `npm run build` runs `db:migrate`, which exits cleanly with no `DATABASE_URL`, so no database is required.
- Node 26 on Vercel builds this project without extra configuration.
