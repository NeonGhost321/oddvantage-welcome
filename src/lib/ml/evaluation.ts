/**
 * Skill 3 — Betting Evaluation & Risk Framework
 *
 * Evaluation pipeline for sports prediction models:
 *   - Chronological walk-forward validation (no random splits)
 *   - Proper scoring rules: log loss, Brier score, RPS, ECE
 *   - De-vigged market baseline comparison
 *   - CLV (Closing Line Value) tracking
 *   - Fractional Kelly staking
 *   - Honesty guardrails (model vs market disagreement threshold)
 *   - Model card generation
 *
 * All functions work on prediction + outcome data, independent of the model
 * architecture. Can consume bronze JSON or database rows.
 */

import type { Sport, MatchResult } from "@/lib/ml/types";

/** A single prediction + actual outcome pair for evaluation. */
export interface EvaluatedPrediction {
  matchId: string;
  leagueId: string;
  seasonId: string;
  kickoffUtc: string;
  homeTeamId: string;
  awayTeamId: string;
  /** Model probabilities [home, draw, away], each 0..1, sum to 1. */
  probs: [number, number, number];
  /** Actual outcome: 0=home_win, 1=draw, 2=away_win, -1=unknown/void. */
  actual: number;
  /** Market odds (decimal) at close, if available. */
  marketOdds?: [number, number, number];
  /** Devigged fair probabilities from market, if available. */
  fairProbs?: [number, number, number];
  /** Whether a bet was placed (based on edge threshold). */
  betPlaced: boolean;
  /** Kelly fraction staked (0..1 of bankroll). */
  kellyFraction: number;
  /** Stake amount (currency units). */
  stake: number;
  /** Return if bet was placed (profit/loss). */
  pnl: number;
  /** CLV: closing price - entry price (positive = good value). */
  clv: number | null;
  /** Segment tags for error analysis. */
  segments: string[];
}

/** Aggregate evaluation metrics. */
export interface EvaluationMetrics {
  numMatches: number;
  logLoss: number;
  brierScore: number;
  rps: number;
  ece: number;
  accuracy: number;
  /** Per-bin calibration: bin index -> { count, avgProb, avgActual }. */
  calibrationBins: Array<{
    bin: number;
    count: number;
    avgProb: number;
    avgActual: number;
  }>;
  /** Per-segment metrics. */
  segments: Record<string, Partial<EvaluationMetrics>>;
  /** Betting performance. */
  betting: {
    totalBets: number;
    totalStaked: number;
    totalPnl: number;
    roi: number;
    clvAvg: number;
    clvPositiveRate: number;
    winRate: number;
  };
  /** Comparison vs de-vigged market baseline. */
  vsMarket: {
    modelLogLoss: number;
    marketLogLoss: number;
    modelBrier: number;
    marketBrier: number;
    logLossDiff: number; // negative = model better
    brierDiff: number; // negative = model better
    beatsMarket: boolean; // statistically significant?
  };
}

/** Configuration for evaluation. */
export interface EvaluationConfig {
  sport: Sport;
  /** Number of bins for calibration curve (default 10). */
  numBins: number;
  /** Kelly fraction multiplier (0.25 = quarter Kelly, conservative). */
  kellyFraction: number;
  /** Minimum edge (model prob - fair prob) to place a bet. */
  minEdge: number;
  /** Max stake as fraction of bankroll per bet. */
  maxStakeFraction: number;
  /** Market disagreement threshold for honesty guardrail. */
  marketDisagreementThreshold: number;
  /** Bankroll starting amount. */
  bankroll: number;
}

/** Default evaluation config. */
export function defaultEvaluationConfig(sport: Sport): EvaluationConfig {
  return {
    sport,
    numBins: 10,
    kellyFraction: 0.25, // quarter Kelly — conservative
    minEdge: 0.05, // 5% edge required
    maxStakeFraction: 0.05, // max 5% of bankroll per bet
    marketDisagreementThreshold: 0.10, // 10% probability difference
    bankroll: 1000,
  };
}

/**
 * Chronological walk-forward evaluation.
 *
 * Splits matches chronologically into N folds. For each fold:
 *   - Train on all matches before the fold cutoff
 *   * (In practice, model is already trained; here we just evaluate predictions)
 *   - Evaluate on the fold's matches
 *   - Roll forward
 *
 * This simulates real deployment: predictions made with only past data.
 */
export function walkForwardEvaluate(
  predictions: EvaluatedPrediction[],
  config: EvaluationConfig,
  numFolds: number = 5,
): Array<{ fold: number; matches: number; metrics: EvaluationMetrics }> {
  // Sort by kickoff.
  const sorted = [...predictions].sort(
    (a, b) => new Date(a.kickoffUtc).getTime() - new Date(b.kickoffUtc).getTime(),
  );

  const n = sorted.length;
  const foldSize = Math.floor(n / numFolds);
  const results: Array<{ fold: number; matches: number; metrics: EvaluationMetrics }> = [];

  for (let f = 0; f < numFolds; f += 1) {
    const start = f * foldSize;
    const end = f === numFolds - 1 ? n : (f + 1) * foldSize;
    const foldMatches = sorted.slice(start, end);

    if (foldMatches.length === 0) continue;

    const metrics = evaluateMatchSet(foldMatches, config);
    results.push({ fold: f + 1, matches: foldMatches.length, metrics });
  }

  return results;
}

/**
 * Core metric computation (no segments — safe to call recursively).
 * Returns the base metrics without segment breakdown.
 */
export function computeCoreMetrics(
  predictions: EvaluatedPrediction[],
  config: EvaluationConfig,
): Omit<EvaluationMetrics, "segments"> {
  const n = predictions.length;
  if (n === 0) {
    return {
      numMatches: 0,
      logLoss: 0,
      brierScore: 0,
      rps: 0,
      ece: 0,
      accuracy: 0,
      calibrationBins: [],
      betting: {
        totalBets: 0,
        totalStaked: 0,
        totalPnl: 0,
        roi: 0,
        clvAvg: 0,
        clvPositiveRate: 0,
        winRate: 0,
      },
      vsMarket: {
        modelLogLoss: 0,
        marketLogLoss: 0,
        modelBrier: 0,
        marketBrier: 0,
        logLossDiff: 0,
        brierDiff: 0,
        beatsMarket: false,
      },
    };
  }

  // ---- Proper scoring rules ----
  let logLossSum = 0;
  let brierSum = 0;
  let rpsSum = 0;
  let correct = 0;

  for (const p of predictions) {
    if (p.actual < 0 || p.actual > 2) continue; // skip unknown outcomes

    // One-hot encode actual outcome.
    const actualOneHot = [0, 0, 0];
    actualOneHot[p.actual] = 1;

    // Log loss (with clipping to avoid log(0)).
    const eps = 1e-15;
    const clippedProbs = p.probs.map((prob) =>
      Math.max(eps, Math.min(1 - eps, prob)),
    );
    const logLoss = -Math.log(clippedProbs[p.actual]);
    logLossSum += logLoss;

    // Brier score: sum((prob - actual)^2) / num_classes.
    let brier = 0;
    for (let i = 0; i < 3; i += 1) {
      brier += Math.pow(clippedProbs[i] - actualOneHot[i], 2);
    }
    brierSum += brier / 3;

    // RPS: cumulative probability version of Brier.
    let cumPred = 0;
    let cumActual = 0;
    let rps = 0;
    for (let i = 0; i < 3; i += 1) {
      cumPred += clippedProbs[i];
      cumActual += actualOneHot[i];
      rps += Math.pow(cumPred - cumActual, 2);
    }
    rpsSum += rps / 2; // (num_classes - 1) = 2

    // Accuracy.
    const predictedClass = p.probs.indexOf(Math.max(...p.probs));
    if (predictedClass === p.actual) correct += 1;
  }

  const validMatches = predictions.filter(
    (p) => p.actual >= 0 && p.actual <= 2,
  ).length;
  const logLoss = logLossSum / validMatches;
  const brierScore = brierSum / validMatches;
  const rps = rpsSum / validMatches;
  const accuracy = correct / validMatches;

  // ---- Calibration (ECE) ----
  const calibrationBins = computeCalibrationBins(predictions, config.numBins);
  const ece = computeECE(calibrationBins, validMatches);

  // ---- Market comparison ----
  const marketPreds = predictions.filter((p) => p.fairProbs);
  let modelLogLoss = logLoss;
  let marketLogLoss = 0;
  let modelBrier = brierScore;
  let marketBrier = 0;

  if (marketPreds.length > 0) {
    let marketLogLossSum = 0;
    let marketBrierSum = 0;
    for (const p of marketPreds) {
      if (p.actual < 0 || p.actual > 2) continue;
      const actualOneHot = [0, 0, 0];
      actualOneHot[p.actual] = 1;
      const eps = 1e-15;
      const clipped = p.fairProbs!.map((prob) =>
        Math.max(eps, Math.min(1 - eps, prob)),
      );
      marketLogLossSum += -Math.log(clipped[p.actual]);
      let brier = 0;
      for (let i = 0; i < 3; i += 1) {
        brier += Math.pow(clipped[i] - actualOneHot[i], 2);
      }
      marketBrierSum += brier / 3;
    }
    const mValid = marketPreds.filter(
      (p) => p.actual >= 0 && p.actual <= 2,
    ).length;
    marketLogLoss = marketLogLossSum / mValid;
    marketBrier = marketBrierSum / mValid;
  }

  // ---- Betting performance ----
  const betting = computeBettingPerformance(predictions, config);

  return {
    numMatches: validMatches,
    logLoss,
    brierScore,
    rps,
    ece,
    accuracy,
    calibrationBins,
    betting,
    vsMarket: {
      modelLogLoss,
      marketLogLoss,
      modelBrier,
      marketBrier,
      logLossDiff: modelLogLoss - marketLogLoss,
      brierDiff: modelBrier - marketBrier,
      beatsMarket: modelLogLoss < marketLogLoss && marketPreds.length > 0,
    },
  };
}

/**
 * Evaluate a set of predictions and return aggregate metrics with segment breakdown.
 * Wraps computeCoreMetrics and adds per-segment metrics.
 */
export function evaluateMatchSet(
  predictions: EvaluatedPrediction[],
  config: EvaluationConfig,
): EvaluationMetrics {
  const core = computeCoreMetrics(predictions, config);
  const segments = computeSegmentMetrics(predictions, config);

  return {
    ...core,
    segments,
  };
}

/** Compute calibration bins for ECE. */
function computeCalibrationBins(
  predictions: EvaluatedPrediction[],
  numBins: number,
): Array<{
  bin: number;
  count: number;
  avgProb: number;
  avgActual: number;
}> {
  // Use max probability (confidence) for binning.
  const bins: Array<{
    count: number;
    sumProb: number;
    sumActual: number;
  }> = Array.from({ length: numBins }, () => ({ count: 0, sumProb: 0, sumActual: 0 }));

  for (const p of predictions) {
    if (p.actual < 0 || p.actual > 2) continue;
    const confidence = Math.max(...p.probs);
    const binIndex = Math.min(Math.floor(confidence * numBins), numBins - 1);
    bins[binIndex].count += 1;
    bins[binIndex].sumProb += confidence;
    bins[binIndex].sumActual += p.actual === 0 ? 1 : 0; // home_win is class 0
  }

  return bins.map((b, i) => ({
    bin: i,
    count: b.count,
    avgProb: b.count > 0 ? b.sumProb / b.count : 0,
    avgActual: b.count > 0 ? b.sumActual / b.count : 0,
  }));
}

/** Compute Expected Calibration Error. */
function computeECE(
  bins: Array<{ count: number; avgProb: number; avgActual: number }>,
  total: number,
): number {
  let ece = 0;
  for (const b of bins) {
    if (b.count === 0) continue;
    ece += (b.count / total) * Math.abs(b.avgProb - b.avgActual);
  }
  return ece;
}

/** Compute betting performance (Kelly staking, CLV, ROI). */
function computeBettingPerformance(
  predictions: EvaluatedPrediction[],
  config: EvaluationConfig,
) {
  let totalBets = 0;
  let totalStaked = 0;
  let totalPnl = 0;
  let totalClv = 0;
  let clvPositiveCount = 0;
  let wins = 0;

  for (const p of predictions) {
    if (!p.betPlaced) continue;
    totalBets += 1;
    totalStaked += p.stake;
    totalPnl += p.pnl;
    if (p.clv != null) {
      totalClv += p.clv;
      if (p.clv > 0) clvPositiveCount += 1;
    }
    if (p.actual === 0) wins += 1; // bet on home win (simplified)
  }

  const roi = totalStaked > 0 ? totalPnl / totalStaked : 0;
  const clvAvg = totalBets > 0 ? totalClv / totalBets : 0;
  const clvPositiveRate = totalBets > 0 ? clvPositiveCount / totalBets : 0;
  const winRate = totalBets > 0 ? wins / totalBets : 0;

  return {
    totalBets,
    totalStaked,
    totalPnl,
    roi,
    clvAvg,
    clvPositiveRate,
    winRate,
  };
}

/** Compute per-segment metrics for error analysis. */
function computeSegmentMetrics(
  predictions: EvaluatedPrediction[],
  config: EvaluationConfig,
): Record<string, Partial<EvaluationMetrics>> {
  const segments: Record<string, EvaluatedPrediction[]> = {};

  for (const p of predictions) {
    for (const segment of p.segments) {
      if (!segments[segment]) segments[segment] = [];
      segments[segment].push(p);
    }
  }

  const result: Record<string, Partial<EvaluationMetrics>> = {};
  for (const [segName, segPreds] of Object.entries(segments)) {
    result[segName] = computeCoreMetrics(segPreds, config);
  }

  return result;
}

/**
 * Kelly criterion staking.
 *
 * Kelly fraction = (edge * odds - 1) / (odds - 1), where edge = model_prob - fair_prob.
 * We use fractional Kelly (config.kellyFraction) and cap at maxStakeFraction.
 */
export function computeKellyStake(
  modelProb: number,
  fairProb: number,
  decimalOdds: number,
  bankroll: number,
  config: EvaluationConfig,
): { fraction: number; stake: number; edge: number } {
  const edge = modelProb - fairProb;
  const kelly = (edge * decimalOdds - 1) / (decimalOdds - 1);
  const fractionalKelly = Math.max(0, kelly * config.kellyFraction);
  const cappedFraction = Math.min(fractionalKelly, config.maxStakeFraction);
  const stake = bankroll * cappedFraction;

  return { fraction: cappedFraction, stake, edge };
}

/**
 * Decide whether to place a bet based on edge threshold and honesty guardrail.
 *
 * Honesty guardrail: if model and market disagree by more than
 * marketDisagreementThreshold, do NOT bet (surface the market instead).
 */
export function shouldPlaceBet(
  modelProbs: [number, number, number],
  fairProbs: [number, number, number] | null,
  selectedClass: number,
  config: EvaluationConfig,
): { place: boolean; reason: string } {
  if (!fairProbs) {
    return { place: false, reason: "no market data" };
  }

  const modelProb = modelProbs[selectedClass];
  const fairProb = fairProbs[selectedClass];
  const edge = modelProb - fairProb;

  if (edge < config.minEdge) {
    return { place: false, reason: `edge ${edge.toFixed(3)} below min ${config.minEdge}` };
  }

  // Honesty guardrail: if model and market disagree too much, don't bet.
  if (Math.abs(modelProb - fairProb) > config.marketDisagreementThreshold) {
    return {
      place: false,
      reason: `disagreement ${Math.abs(modelProb - fairProb).toFixed(3)} above threshold ${config.marketDisagreementThreshold}`,
    };
  }

  return { place: true, reason: "edge within threshold" };
}

/**
 * Compute CLV (Closing Line Value) for a bet.
 *
 * CLV = (1 / entry_odds) - (1 / closing_odds), normalized.
 * Positive CLV means you got better odds than the close — good value.
 */
export function computeCLV(
  entryOdds: number,
  closingOdds: number,
): number {
  if (entryOdds <= 0 || closingOdds <= 0) return 0;
  return (1 / entryOdds) - (1 / closingOdds);
}

/**
 * Generate a model card — a standardized summary of model performance
 * for transparency and honesty.
 */
export interface ModelCard {
  modelId: string;
  version: string;
  sport: string;
  trainedAt: string;
  evaluatedAt: string;
  trainingMatches: number;
  evaluationMatches: number;
  metrics: EvaluationMetrics;
  vsMarket: EvaluationMetrics["vsMarket"];
  honestyGuardrail: {
    marketDisagreementThreshold: number;
    betsBlockedByGuardrail: number;
  };
  caveats: string[];
}

/** Generate a model card from evaluation results. */
export function generateModelCard(
  modelId: string,
  version: string,
  sport: Sport,
  trainingMatches: number,
  predictions: EvaluatedPrediction[],
  config: EvaluationConfig,
): ModelCard {
  const metrics = evaluateMatchSet(predictions, config);
  const betsBlocked = predictions.filter((p) => !p.betPlaced && p.segments.includes("guardrail_blocked")).length;

  const caveats: string[] = [];
  if (metrics.numMatches < 1000) {
    caveats.push("Small sample size (<1000 matches) — metrics may not be stable");
  }
  if (!metrics.vsMarket.beatsMarket) {
    caveats.push("Model does not beat de-vigged market baseline — do not use for real-money betting");
  }
  if (metrics.ece > 0.05) {
    caveats.push(`Poor calibration (ECE = ${metrics.ece.toFixed(3)}) — probabilities may be overconfident`);
  }
  if (metrics.betting.clvAvg < 0) {
    caveats.push("Negative average CLV — betting strategy is losing value");
  }
  if (caveats.length === 0) {
    caveats.push("Model meets basic quality thresholds — suitable for paper trading only");
  }

  return {
    modelId,
    version,
    sport,
    trainedAt: new Date().toISOString(),
    evaluatedAt: new Date().toISOString(),
    trainingMatches,
    evaluationMatches: metrics.numMatches,
    metrics,
    vsMarket: metrics.vsMarket,
    honestyGuardrail: {
      marketDisagreementThreshold: config.marketDisagreementThreshold,
      betsBlockedByGuardrail: betsBlocked,
    },
    caveats,
  };
}
