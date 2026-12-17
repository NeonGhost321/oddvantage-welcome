/**
 * Skill 2 — Deep Learning for Sports Prediction
 *
 * Core types for the ML pipeline.
 */

export type Sport =
  | "Football"
  | "Basketball"
  | "Tennis"
  | "Golf"
  | "NFL"
  | "Ice hockey"
  | "Cricket"
  | "MMA";

export type MatchResult = "home_win" | "draw" | "away_win";

/**
 * A single training example: features + target.
 * Features are normalized to [0, 1] or standardized, depending on the model.
 */
export interface TrainingExample {
  matchId: string;
  leagueId: string;
  seasonId: string;
  kickoffUtc: string;
  homeTeamId: string;
  awayTeamId: string;
  /** Categorical feature indices (for embedding layers). */
  categorical: Record<string, number>;
  /** Continuous feature values (for CNN/MLP branches). */
  continuous: Record<string, number>;
  /** Target: 0=home_win, 1=draw, 2=away_win (for 1X2). */
  target: number;
  /** Auxiliary regression targets (expected goals). */
  auxTargets?: {
    homeXg?: number;
    awayXg?: number;
  };
  /** Market data for evaluation (CLV, etc.). */
  market?: {
    homeOdds?: number;
    drawOdds?: number;
    awayOdds?: number;
    deviggedHome?: number;
    deviggedDraw?: number;
    deviggedAway?: number;
  };
}

/**
 * Vocabulary for categorical features — maps string values to integer indices.
 * Built from training data, then frozen for inference.
 */
export interface FeatureVocabulary {
  teams: Map<string, number>;
  leagues: Map<string, number>;
  referees: Map<string, number>;
  venues: Map<string, number>;
  homeAdvantage?: Map<string, number>;
  numTeams: number;
  numLeagues: number;
}

/**
 * Model configuration. Each architecture defines its own config.
 */
export interface ModelConfig {
  name: string;
  version: string;
  sport: Sport;
  inputDim: number;
  categoricalDims: Record<string, number>; // vocab size per categorical feature
  embeddingDims: Record<string, number>; // embedding dim per categorical feature
  continuousDims: string[]; // names of continuous features
  targetClasses: number; // 3 for 1X2
  learningRate: number;
  batchSize: number;
  epochs: number;
  earlyStoppingPatience: number;
}

/**
 * Trained model artifact metadata.
 */
export interface ModelArtifact {
  modelId: string;
  name: string;
  version: string;
  sport: Sport;
  architecture: "tabtransformer" | "cnn_transformer" | "lightgbm" | "ensemble";
  createdAt: string;
  trainingMatches: number;
  validationMatches: number;
  metrics: {
    logLoss?: number;
    brier?: number;
    rps?: number;
    ece?: number;
    accuracy?: number;
  };
  artifactPath: string; // path to ONNX / TF.js model
  vocabularyPath: string; // path to FeatureVocabulary JSON
}

/**
 * Prediction output from a model.
 */
export interface Prediction {
  matchId: string;
  homeWinProb: number;
  drawProb: number;
  awayWinProb: number;
  confidence: number; // entropy-based, 0..1
  modelId: string;
  modelVersion: string;
  predictedAt: string;
  auxPredictions?: {
    homeXg?: number;
    awayXg?: number;
  };
  explanation?: {
    topFeatures: Array<{ name: string; importance: number }>;
  };
}
