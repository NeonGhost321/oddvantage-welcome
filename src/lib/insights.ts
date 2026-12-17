import { FIXTURES, byId, edgeOf, type Fixture } from "@/lib/board";

export type Tier = 1 | 2 | 3 | 4;

export const TIERS: Tier[] = [1, 2, 3, 4];

export const TIER_META: Record<Tier, { title: string; blurb: string; cap: number }> = {
  1: {
    title: "Core board",
    blurb: "Tightest data, strongest model agreement. Released first, capped at four.",
    cap: 4,
  },
  2: {
    title: "Supported",
    blurb: "A real gap versus the price with a few open questions. Capped at four.",
    cap: 4,
  },
  3: {
    title: "Speculative",
    blurb: "The value is there but variance is high. Size accordingly.",
    cap: 4,
  },
  4: {
    title: "Exploratory",
    blurb: "Interesting, not confident. Data is thin or the sample is small.",
    cap: 4,
  },
};

export function tierFixtures(tier: Tier) {
  return FIXTURES.filter((f) => f.tier === tier && f.status !== "finished");
}

export function picksFor(ids: string[]): Fixture[] {
  return ids.map((id) => byId(id)).filter((f): f is Fixture => Boolean(f));
}

export type SlipRisk = "low" | "medium" | "high";

export type SlipAnalysis = {
  picks: Fixture[];
  combined: number;
  averageEdge: number;
  shared: { competition: string; count: number; sport: string }[];
  sameDay: { day: string; count: number }[];
  risk: SlipRisk;
  notes: string[];
};

/** Correlations and independence caveats for a set of selections. */
export function analyseSlip(ids: string[]): SlipAnalysis {
  const picks = picksFor(ids);
  const groups = new Map<string, Fixture[]>();
  const days = new Map<string, Fixture[]>();

  for (const pick of picks) {
    const key = `${pick.sport}::${pick.competition}`;
    groups.set(key, [...(groups.get(key) ?? []), pick]);
    const day = pick.kickoff.slice(0, 10);
    days.set(day, [...(days.get(day) ?? []), pick]);
  }

  const shared = [...groups.values()]
    .filter((group) => group.length > 1)
    .map((group) => ({ competition: group[0].competition, sport: group[0].sport, count: group.length }));

  const sameDay = [...days.entries()]
    .filter(([, group]) => group.length > 1)
    .map(([day, group]) => ({ day, count: group.length }));

  const combined = picks.reduce((acc, pick) => acc * pick.model, 1);
  const averageEdge = picks.length
    ? picks.reduce((acc, pick) => acc + edgeOf(pick.model, pick.odds), 0) / picks.length
    : 0;

  const risk: SlipRisk = picks.length >= 5 || shared.length > 0 || sameDay.length >= 2
    ? "high"
    : picks.length >= 3 || averageEdge < 0
      ? "medium"
      : "low";

  const notes: string[] = [];
  if (picks.length === 0) notes.push("Nothing selected yet. Add picks from the board.");
  if (picks.length === 1) notes.push("One selection is a read, not a portfolio. Correlation only matters once lines stack.");
  if (shared.length) {
    notes.push(
      `${shared.map((s) => `${s.count} picks in ${s.competition}`).join(", ")}. One result can move more than one line.`,
    );
  }
  if (sameDay.length) {
    notes.push("Selections share a matchday. Weather, travel and team news can hit them together.");
  }
  if (picks.length >= 3) notes.push("Combined probability assumes independence. Real fixtures rarely are.");
  if (averageEdge < 0) notes.push("Average edge is negative — the market is priced shorter than the model.");
  if (!notes.length) notes.push("No shared competition detected. Variance still stacks across lines.");

  return { picks, combined, averageEdge, shared, sameDay, risk, notes };
}

export type FeedItem = {
  id: string;
  kind: "release" | "model" | "news" | "live";
  title: string;
  body: string;
  meta: string;
  to?: string;
};

export const FEED: FeedItem[] = [
  {
    id: "f-release-am",
    kind: "release",
    title: "Morning core board published",
    body: "Tier 1 and Tier 2 selections are live on the board. Four per tier, each with its model probability and open risks.",
    meta: "Release · 11:00",
    to: "/predictions",
  },
  {
    id: "f-model",
    kind: "model",
    title: "Model version demo-0.1 flagged",
    body: "This workspace runs a seeded model. Probabilities are illustrative and every card says so — no live feed is connected.",
    meta: "Model note",
    to: "/analytics",
  },
  {
    id: "f-live",
    kind: "live",
    title: "Live board: Arsenal vs Chelsea",
    body: "The in-play model still leans toward the home side, but the market has moved. Open the match for the full read.",
    meta: "In play · 63'",
    to: "/live",
  },
  {
    id: "f-news-ars",
    kind: "news",
    title: "Arsenal striker a doubt for the Chelsea derby",
    body: "A tight hamstring puts the home line-up in question. Tier 1 status is reviewed at team-sheet time.",
    meta: "Sky Sports · 38m",
    to: "/news",
  },
  {
    id: "f-capture",
    kind: "release",
    title: "Slip capture opened",
    body: "Paste a list of selections and the desk will flag shared competitions, negative average edge and variance stacking.",
    meta: "Tool",
    to: "/capture",
  },
];

export const RELEASES = [
  {
    id: "release-morning",
    label: "Morning release",
    time: "11:00",
    detail: "Tier 1 and Tier 2 core board",
    status: "Published" as const,
  },
  {
    id: "release-evening",
    label: "Evening release",
    time: "18:00",
    detail: "Tier 3 and Tier 4, plus the VIP second release",
    status: "Scheduled" as const,
  },
];

export type AppNotification = {
  id: string;
  kind: "release" | "risk" | "account" | "system";
  title: string;
  body: string;
  ago: string;
  to?: string;
};

export const NOTIFICATIONS: AppNotification[] = [
  {
    id: "n-evening",
    kind: "release",
    title: "Evening release is scheduled",
    body: "Tier 3–4 and the second VIP release are due at 18:00. Nothing is guaranteed — the board is research.",
    ago: "12m",
    to: "/predictions",
  },
  {
    id: "n-risk",
    kind: "risk",
    title: "Two selections share a competition",
    body: "Your slip has correlated lines in the Premier League. Open slip analysis before you lock it in.",
    ago: "48m",
    to: "/slip",
  },
  {
    id: "n-cashback",
    kind: "account",
    title: "Cashback rule updated",
    body: "The configurable rule is set to 25%. Cashback is not a guarantee of profit and does not offset losses automatically.",
    ago: "2h",
    to: "/cashback",
  },
  {
    id: "n-model",
    kind: "system",
    title: "Sample data notice",
    body: "This build is not connected to a live odds or results feed. Every number is illustrative sample data.",
    ago: "Today",
    to: "/status",
  },
];

export type VipPlan = {
  id: string;
  name: string;
  price: string;
  cadence: string;
  features: string[];
  to: string;
  cta: string;
  highlight?: boolean;
};

export const VIP_PLANS: VipPlan[] = [
  {
    id: "free",
    name: "Free",
    price: "₦0",
    cadence: "always available",
    features: ["Daily headlines and notes", "Sample board access", "Assistant basics", "Tier previews"],
    to: "/home",
    cta: "Open the free board",
  },
  {
    id: "vip",
    name: "VIP",
    price: "₦500",
    cadence: "per day · concept",
    features: [
      "Two daily releases",
      "Up to 10 selections",
      "Full Tier 1–4 breakdown",
      "Slip intelligence",
      "25% cashback rule (configurable)",
    ],
    to: "/vip",
    cta: "Manage VIP",
    highlight: true,
  },
  {
    id: "royalty",
    name: "Royalty",
    price: "Invite",
    cadence: "annual review",
    features: ["Everything in VIP", "Progression X badge", "Early release access", "Direct desk notes"],
    to: "/progression",
    cta: "See progression",
  },
];

export const LEVELS = [
  { name: "Scout", at: 0 },
  { name: "Analyst", at: 120 },
  { name: "Strategist", at: 320 },
  { name: "Curator", at: 640 },
  { name: "Royalty", at: 1000 },
];

export function levelFor(xp: number) {
  let index = 0;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (xp >= LEVELS[i].at) index = i;
  }
  const current = LEVELS[index];
  const next = LEVELS[index + 1];
  const span = next ? next.at - current.at : 1;
  const progress = next ? Math.min(1, (xp - current.at) / span) : 1;
  return { index, current, next, progress };
}

export const BADGES = [
  { id: "first-read", name: "First read", detail: "Open a match detail", need: 1 },
  { id: "tier-one", name: "Tier one", detail: "Add a Tier 1 selection", need: 1 },
  { id: "slip-check", name: "Slip check", detail: "Run slip analysis", need: 1 },
  { id: "capture", name: "Capture", detail: "Parse a slip from text", need: 1 },
  { id: "streak-3", name: "Three-day streak", detail: "Check in three days running", need: 3 },
  { id: "curator", name: "Curator", detail: "Reach 640 XP", need: 640 },
];

export const ADMIN_SOURCES = [
  { name: "Fixtures", status: "Seeded", freshness: "Static sample", rows: FIXTURES.length },
  { name: "Odds feed", status: "Not connected", freshness: "—", rows: 0 },
  { name: "Results", status: "Seeded", freshness: "Sample outcomes", rows: FIXTURES.filter((f) => f.status === "finished").length },
  { name: "News", status: "Seeded", freshness: "Static sample", rows: 4 },
];

export const ADMIN_MODEL = {
  version: "demo-0.1",
  calibrated: false,
  note: "No live data source is attached. Metrics below are illustrative, not measured performance.",
  gates: [
    { name: "Schema check", state: "pass" },
    { name: "Calibration report", state: "missing" },
    { name: "Walk-forward backtest", state: "missing" },
    { name: "Release audit", state: "pass" },
  ],
};
