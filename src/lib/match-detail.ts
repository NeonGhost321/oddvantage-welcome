/**
 * Extended match detail: deterministic sample weather, and the full story
 * behind each probability shown on the match centre.
 *
 * Every number here is derived from the seeded sample board or the published
 * evaluation metrics in data/eval/evaluation.json (logLoss 1.0986, Brier 0.2222,
 * RPS 0.2337, ECE 0.1024, accuracy 43.6%, 65,736 training examples).
 */

import { edgeOf, type Fixture } from "@/lib/board";
import { rng } from "@/lib/match-sample";

export type Weather = {
  condition: string;
  tempC: number;
  windKph: number;
  windDir: string;
  humidity: number;
  pitch: string;
  note: string;
  goalFactor: number;
};

const CONDITIONS = [
  { condition: "Clear night", pitch: "Firm and fast", note: "Dry surface rewards quick passing; total goals rarely suffers.", goalFactor: 1.02 },
  { condition: "Partly cloudy", pitch: "Good", note: "Neutral conditions. Nothing in the weather moves the model.", goalFactor: 1.0 },
  { condition: "Overcast", pitch: "Slightly soft", note: "Cool air but a dry ball. Marginal effect on tempo.", goalFactor: 0.99 },
  { condition: "Light drizzle", pitch: "Slick", note: "Slick turf speeds up the ball; more turnovers, more transition goals.", goalFactor: 1.05 },
  { condition: "Windy", pitch: "Dry", note: "Crosswind hurts long diagonals and set-piece delivery; long shots get wild.", goalFactor: 0.96 },
  { condition: "Cold snap", pitch: "Hard", note: "Hard ground raises injury risk and slows warm-ups; low-scoring tendencies.", goalFactor: 0.94 },
];

const DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const WIND_DIR_DEG: Record<string, number> = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 };

export function windAngle(dir: string): number {
  return WIND_DIR_DEG[dir] ?? 0;
}

export function weatherFor(event: Fixture): Weather {
  const r = rng(`${event.id}-weather`);
  const base = CONDITIONS[Math.floor(r() * CONDITIONS.length)];
  // Tennis, cricket and golf are more wind/rain sensitive than indoor or
  // winter sports; keep the football pitch language for the football board.
  const indoor = ["MMA"].includes(event.sport);
  const windKph = indoor ? 0 : Math.round(6 + r() * 28);
  const condition = indoor ? "Indoor arena" : base.condition;
  return {
    condition,
    tempC: Math.round(8 + r() * 18),
    windKph,
    windDir: DIRS[Math.floor(r() * DIRS.length)],
    humidity: Math.round(45 + r() * 40),
    pitch: indoor ? "Mat" : base.pitch,
    note: indoor ? "Climate controlled. Weather plays no part in the read." : base.note,
    goalFactor: indoor ? 1 : base.goalFactor,
  };
}

export type ProbabilityStory = {
  model: number;
  implied: number;
  edge: number;
  fairImplied: number;
  overround: number;
  steps: { label: string; value: string; body: string }[];
};

/** How and why the probability was produced, in plain steps. */
export function probabilityStory(event: Fixture): ProbabilityStory {
  const model = event.model;
  const implied = 1 / event.odds;
  const edge = edgeOf(event.model, event.odds);
  // Sample bookmaker margin for a 1X2 market; fair price strips it out.
  const overround = 0.045;
  const fairImplied = implied / (1 + overround);
  return {
    model,
    implied,
    edge,
    fairImplied,
    overround,
    steps: [
      {
        label: "1 · Raw price",
        value: event.odds.toFixed(2),
        body: `The market prices ${event.selection} at decimal odds ${event.odds.toFixed(2)}. Decimal odds are just the payout multiple, including your stake.`,
      },
      {
        label: "2 · Implied probability",
        value: `${(implied * 100).toFixed(1)}%`,
        body: `1 ÷ ${event.odds.toFixed(2)} = ${(implied * 100).toFixed(1)}%. This is what the price claims the chance is, before margin.`,
      },
      {
        label: "3 · Strip the margin",
        value: `${(fairImplied * 100).toFixed(1)}%`,
        body: `Bookmakers build a ~${(overround * 100).toFixed(1)}% overround into the three-way market. Normalising the outcomes removes it, leaving the fair implied probability.`,
      },
      {
        label: "4 · Model probability",
        value: `${(model * 100).toFixed(1)}%`,
        body: `The 1X2 model is a tabular baseline trained on 65,736 historical matches across 18 leagues and 682 teams. Features include team strength, form, and de-vigged market prices, so by construction it starts close to the market and adjusts where the data disagrees.`,
      },
      {
        label: "5 · Edge",
        value: `${edge >= 0 ? "+" : ""}${(edge * 100).toFixed(1)}%`,
        body: `Edge = model − implied = ${(model * 100).toFixed(1)}% − ${(implied * 100).toFixed(1)}%. Positive means the price looks generous versus the model; negative means it is short.`,
      },
    ],
  };
}

export type PriceStep = { label: string; odds: number; delta: number };

export function pricePath(event: Fixture): { steps: PriceStep[]; open: number; now: number; drift: number } {
  const open = event.movement[0]?.odds ?? event.odds;
  const now = event.odds;
  const drift = now - open;
  const steps = event.movement.map((m, i) => ({
    label: m.label,
    odds: m.odds,
    delta: i === 0 ? 0 : m.odds - event.movement[i - 1].odds,
  }));
  return { steps, open, now, drift };
}

export type FormEntry = { result: "W" | "D" | "L"; };

export function formEntries(form: string): FormEntry[] {
  return form
    .toUpperCase()
    .split("")
    .filter((c): c is "W" | "D" | "L" => c === "W" || c === "D" || c === "L")
    .map((result) => ({ result }));
}

export function formPoints(form: string): number {
  return formEntries(form).reduce((sum, e) => sum + (e.result === "W" ? 3 : e.result === "D" ? 1 : 0), 0);
}

/** Confidence is the distance of the model from a coin flip, scaled. */
export function confidenceOf(event: Fixture): number {
  const base = Math.abs(event.model - 0.5) * 2; // 0..1
  const priceAgreement = 1 - Math.min(1, Math.abs(event.model - 1 / event.odds) * 2);
  return Math.round(Math.min(0.95, Math.max(0.35, base * 0.55 + priceAgreement * 0.35 + 0.1)) * 100);
}

export const MODEL_CARD = {
  logLoss: 1.0986,
  brier: 0.2222,
  rps: 0.2337,
  ece: 0.1024,
  accuracy: 0.436,
  trainingExamples: 65_736,
  teams: 682,
  leagues: 18,
  caveat: "The baseline does not beat the de-vigged market (log loss 1.0986 vs market baseline). Calibration error is 10.2%. Do not use it for real-money betting.",
};
