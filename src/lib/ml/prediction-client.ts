/**
 * Skill 2 + 3 — Prediction client.
 *
 * Fetches model predictions for a match. Works in three environments:
 *   - Online (Vercel SSR): Uses TanStack Start server function → database
 *   - Offline (dev): Uses TanStack Start server function → static JSON file
 *   - GitHub Pages (static): Fetches /api/predictions.json directly (no SSR)
 *
 * The function tries the server function first, then falls back to a direct
 * fetch of the static predictions.json file.
 */

import { getPrediction } from "@/lib/prediction.functions";

const PREDICTIONS_JSON_PATH = "/api/predictions.json";
let staticCache: Record<string, any> | null = null;
let staticCachePromise: Promise<Record<string, any>> | null = null;

async function loadStaticPredictions(): Promise<Record<string, any>> {
  if (staticCache) return staticCache;
  if (staticCachePromise) return staticCachePromise;
  staticCachePromise = (async () => {
    try {
      const res = await fetch(PREDICTIONS_JSON_PATH);
      if (!res.ok) return {};
      const data = (await res.json()) as Record<string, any>;
      staticCache = data;
      return data;
    } catch {
      return {};
    }
  })();
  return staticCachePromise;
}

/** Result of a prediction lookup. */
export interface PredictionResult {
  matchId: string;
  probs: [number, number, number]; // [home, draw, away]
  confidence: number;
  predictedAt?: string;
  source: "server" | "static" | "none";
}

/** Fetch a prediction for a match. Tries server function, falls back to static JSON. */
export async function getMatchPrediction(matchId: string): Promise<PredictionResult> {
  // Try server function (works on Vercel + local dev)
  try {
    const result = await getPrediction({ data: { matchId } });
    return {
      matchId: result.matchId,
      probs: [result.probs[0], result.probs[1], result.probs[2]] as [number, number, number],
      confidence: result.confidence,
      predictedAt: result.predictedAt,
      source: result.source === "database" ? "server" : "static",
    };
  } catch {
    // Fall through to static fetch (GitHub Pages)
  }

  // Fall back to static predictions.json
  const predictions = await loadStaticPredictions();
  const pred = predictions[matchId];
  if (pred) {
    return {
      matchId: pred.matchId,
      probs: [pred.probs[0], pred.probs[1], pred.probs[2]] as [number, number, number],
      confidence: pred.confidence,
      predictedAt: pred.createdAt,
      source: "static",
    };
  }

  return { matchId, probs: [1 / 3, 1 / 3, 1 / 3], confidence: 1 / 3, source: "none" };
}

/** Format probability as percentage string. */
export function formatProb(p: number): string {
  return `${(p * 100).toFixed(1)}%`;
}

/** Format edge (model prob - market implied prob) as percentage. */
export function formatEdge(edge: number): string {
  return `${edge >= 0 ? "+" : ""}${edge * 100 >= 0 ? edge * 100 : edge * 100 >= -0.05 ? "-" : ""}${(edge * 100).toFixed(1)}%`;
}
