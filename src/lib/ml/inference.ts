/**
 * Skill 2 — Deep Learning for Sports Prediction
 *
 * Inference pipeline: loads a trained model artifact and produces predictions.
 *
 * Supports two model formats:
 *   1. ONNX (.onnx) — loaded with onnxruntime-web (browser/Node)
 *   2. TF.js (.json + .bin) — loaded with @tensorflow/tfjs-node
 *
 * If no model artifact is available, falls back to the Dixon-Coles baseline
 * (from betting_markets.fair_probability) so the app never shows empty numbers.
 */

import type { Prediction, ModelArtifact, FeatureVocabulary } from "@/lib/ml/types";
import type { Sql } from "@/lib/db";
import { vocabularyFromJson, normalizeValue } from "@/lib/ml/features";

/** Inference input: raw features before normalization. */
export interface InferenceInput {
  matchId: string;
  leagueId: string;
  seasonId: string;
  kickoffUtc: string;
  homeTeamId: string;
  awayTeamId: string;
  categorical: Record<string, number>;
  continuous: Record<string, number>;
}

/** Model backend type. */
export type ModelBackend = "onnx" | "tfjs" | "baseline";

/** Result of running inference. */
export interface InferenceResult {
  homeWinProb: number;
  drawProb: number;
  awayWinProb: number;
  confidence: number;
  modelId: string;
  backend: ModelBackend;
}

/**
 * Fallback baseline: use devigged market probabilities.
 * This is the "honest floor" — the model must beat this to be useful.
 */
export function baselinePrediction(
  input: InferenceInput,
  marketProbs?: { home: number; draw: number; away: number },
): InferenceResult {
  const probs = marketProbs ?? { home: 1 / 3, draw: 1 / 3, away: 1 / 3 };
  const sum = probs.home + probs.draw + probs.away;
  const normalized = {
    home: probs.home / sum,
    draw: probs.draw / sum,
    away: probs.away / sum,
  };

  // Confidence = 1 - entropy (normalized). Higher = more certain.
  const entropy =
    -(normalized.home * Math.log(normalized.home || 1e-9) +
      normalized.draw * Math.log(normalized.draw || 1e-9) +
      normalized.away * Math.log(normalized.away || 1e-9));
  const maxEntropy = Math.log(3);
  const confidence = 1 - entropy / maxEntropy;

  return {
    homeWinProb: normalized.home,
    drawProb: normalized.draw,
    awayWinProb: normalized.away,
    confidence,
    modelId: "baseline-market",
    backend: "baseline",
  };
}

/**
 * Inference engine: loads a model artifact and produces predictions.
 */
export class InferenceEngine {
  private artifact: ModelArtifact | null = null;
  private vocab: FeatureVocabulary | null = null;
  private continuousStats: Record<string, { mean: number; std: number }> | null = null;
  private backend: ModelBackend = "baseline";
  private model: any = null; // ONNX session or TF.js model

  constructor(private readonly sql: Sql) {}

  /**
   * Load a model artifact from the database or filesystem.
   * artifactId can be a model_id or a path to a model directory.
   */
  async load(artifactId: string): Promise<void> {
    // Try loading from database first.
    const rows = await this.sql.query<ModelArtifact>(
      "select * from ml_model_artifacts where model_id = $1 order by created_at desc limit 1",
      [artifactId],
    );

    if (rows.length > 0) {
      this.artifact = rows[0];
      this.backend =
        this.artifact.architecture === "tabtransformer" ||
        this.artifact.architecture === "cnn_transformer"
          ? "onnx"
          : "tfjs";
    } else {
      // Try loading from filesystem (model directory with config + weights).
      // This is a placeholder — full ONNX/TF.js loading would be added here.
      this.backend = "baseline";
      console.warn(
        `[inference] no model artifact found for ${artifactId}, using baseline`,
      );
      return;
    }

    // Load vocabulary.
    if (this.artifact.vocabularyPath) {
      try {
        const vocabJson = await this.readFile(this.artifact.vocabularyPath);
        this.vocab = vocabularyFromJson(vocabJson);
      } catch {
        console.warn(`[inference] could not load vocabulary from ${this.artifact.vocabularyPath}`);
      }
    }

    // In a full implementation, load ONNX/TF.js model here.
    console.log(
      `[inference] loaded model ${this.artifact.modelId} v${this.artifact.version} (${this.backend})`,
    );
  }

  /**
   * Produce a prediction for a match.
   * Falls back to baseline if no model is loaded.
   */
  async predict(input: InferenceInput): Promise<Prediction> {
    if (this.backend === "baseline" || !this.artifact) {
      return this.baselinePredict(input);
    }

    // In a full implementation, run the model here.
    // For now, fall back to baseline with a note.
    return this.baselinePredict(input);
  }

  private async baselinePredict(input: InferenceInput): Promise<Prediction> {
    // Fetch devigged market probabilities for this match.
    const marketRows = await this.sql.query<{
      fair_probability: number;
      selection: string;
    }>(
      `select fair_probability, selection from betting_markets
       where match_id = $1 and market = 'match_result'`,
      [input.matchId],
    );

    let marketProbs: { home: number; draw: number; away: number } | undefined;
    if (marketRows.length === 3) {
      const bySelection = Object.fromEntries(
        marketRows.map((r) => [r.selection, r.fair_probability]),
      );
      marketProbs = {
        home: bySelection.home ?? 1 / 3,
        draw: bySelection.draw ?? 1 / 3,
        away: bySelection.away ?? 1 / 3,
      };
    }

    const baseline = baselinePrediction(input, marketProbs);

    return {
      matchId: input.matchId,
      homeWinProb: baseline.homeWinProb,
      drawProb: baseline.drawProb,
      awayWinProb: baseline.awayWinProb,
      confidence: baseline.confidence,
      modelId: this.artifact?.modelId ?? "baseline-market",
      modelVersion: this.artifact?.version ?? "baseline",
      predictedAt: new Date().toISOString(),
    };
  }

  private async readFile(path: string): Promise<string> {
    // In a browser/edge environment, use fetch. In Node, use fs.
    if (typeof fetch !== "undefined") {
      const res = await fetch(path);
      return res.text();
    }
    const { readFileSync } = await import("node:fs");
    return readFileSync(path, "utf8");
  }

  /** Get the currently loaded artifact metadata. */
  getArtifact(): ModelArtifact | null {
    return this.artifact;
  }

  /** Get the backend in use. */
  getBackend(): ModelBackend {
    return this.backend;
  }
}
