/**
 * Skill 2 — Deep Learning for Sports Prediction
 *
 * Model architecture definitions.
 *
 * These define the architecture specifications that can be:
 *   1. Trained with TensorFlow.js in Node (small models)
 *   2. Exported to Python/TensorFlow/PyTorch (larger models)
 *   3. Loaded for inference as ONNX / TF.js models
 *
 * Two architectures from the research brief:
 *   - TabTransformer: embeddings + self-attention over tabular features
 *   - 1D CNN + Transformer hybrid: local patterns + long-range dependencies
 */

import type { ModelConfig, Sport } from "@/lib/ml/types";

/** Base architecture config shared by all models. */
export interface BaseArchConfig {
  name: string;
  sport: Sport;
  version: string;
  targetClasses: number; // 3 for 1X2
}

/** TabTransformer architecture: categorical embeddings + self-attention. */
export interface TabTransformerConfig extends BaseArchConfig {
  architecture: "tabtransformer";
  // Categorical features: feature name -> vocab size.
  categoricalFeatures: Record<string, number>;
  embeddingDim: number; // shared embedding dimension
  numTransformerBlocks: number;
  numHeads: number;
  ffDim: number; // feed-forward hidden dim
  dropout: number;
  continuousFeatures: string[]; // names of continuous features
  mlpHiddenDims: number[]; // final MLP layer sizes
}

/** 1D CNN + Transformer hybrid: local patterns + long-range deps. */
export interface CnnTransformerConfig extends BaseArchConfig {
  architecture: "cnn_transformer";
  // Sequence of categorical features treated as tokens.
  tokenFeatures: string[]; // e.g. ["team_home", "team_away", "league", "referee"]
  tokenVocabSizes: Record<string, number>;
  tokenEmbeddingDim: number;
  // Continuous features processed by 1D CNN.
  cnnFeatures: string[];
  cnnFilters: number[];
  cnnKernelSize: number;
  // Transformer over combined token + CNN features.
  numTransformerBlocks: number;
  numHeads: number;
  ffDim: number;
  dropout: number;
  mlpHiddenDims: number[];
}

/** Union of all architecture configs. */
export type ArchitectureConfig = TabTransformerConfig | CnnTransformerConfig;

/**
 * Create a default TabTransformer config for football 1X2 prediction.
 */
export function createTabTransformerConfig(
  categoricalFeatures: Record<string, number>,
  continuousFeatures: string[],
  sport: Sport = "Football",
): TabTransformerConfig {
  return {
    architecture: "tabtransformer",
    name: "tabtransformer-football-1x2",
    sport,
    version: "1.0.0",
    targetClasses: 3,
    categoricalFeatures,
    embeddingDim: 32,
    numTransformerBlocks: 4,
    numHeads: 8,
    ffDim: 128,
    dropout: 0.1,
    continuousFeatures,
    mlpHiddenDims: [128, 64, 32],
  };
}

/**
 * Create a default 1D CNN + Transformer config for football 1X2 prediction.
 */
export function createCnnTransformerConfig(
  tokenFeatures: string[],
  tokenVocabSizes: Record<string, number>,
  cnnFeatures: string[],
  sport: Sport = "Football",
): CnnTransformerConfig {
  return {
    architecture: "cnn_transformer",
    name: "cnn-transformer-football-1x2",
    sport,
    version: "1.0.0",
    targetClasses: 3,
    tokenFeatures,
    tokenVocabSizes,
    tokenEmbeddingDim: 32,
    cnnFeatures,
    cnnFilters: [64, 128],
    cnnKernelSize: 3,
    numTransformerBlocks: 4,
    numHeads: 8,
    ffDim: 128,
    dropout: 0.1,
    mlpHiddenDims: [128, 64, 32],
  };
}

/**
 * Serialize an architecture config to JSON (for export to Python training).
 */
export function configToJson(config: ArchitectureConfig): string {
  return JSON.stringify(config, null, 2);
}

/**
 * Compute the total input dimension for a model (embedding params + continuous).
 * Useful for sizing the model and estimating memory.
 */
export function computeParamBudget(config: ArchitectureConfig): number {
  if (config.architecture === "tabtransformer") {
    const { config: c } = config as unknown as { config: TabTransformerConfig };
    const cat = c.categoricalFeatures;
    const embDim = c.embeddingDim;
    let embeddingParams = 0;
    for (const vocabSize of Object.values(cat)) {
      embeddingParams += vocabSize * embDim;
    }
    // Transformer blocks: QKV + output + FFN per block
    const attnParamsPerBlock = 4 * embDim * embDim;
    const ffnParamsPerBlock = 2 * embDim * c.ffDim;
    const transformerParams =
      c.numTransformerBlocks * (attnParamsPerBlock + ffnParamsPerBlock);
    // Final MLP
    const mlpDims = [c.categoricalFeatures.length * embDim + c.continuousFeatures.length, ...c.mlpHiddenDims, c.targetClasses];
    let mlpParams = 0;
    for (let i = 0; i < mlpDims.length - 1; i++) {
      mlpParams += mlpDims[i] * mlpDims[i + 1] + mlpDims[i + 1]; // weights + bias
    }
    return embeddingParams + transformerParams + mlpParams;
  } else {
    const c = config as CnnTransformerConfig;
    let tokenParams = 0;
    for (const vocabSize of Object.values(c.tokenVocabSizes)) {
      tokenParams += vocabSize * c.tokenEmbeddingDim;
    }
    // CNN params
    let cnnParams = 0;
    let inChannels = c.cnnFeatures.length;
    for (const filters of c.cnnFilters) {
      cnnParams += inChannels * filters * c.cnnKernelSize + filters;
      inChannels = filters;
    }
    // Transformer over token + CNN output
    const transformerInputDim = c.tokenEmbeddingDim + inChannels;
    const attnParamsPerBlock = 4 * transformerInputDim * transformerInputDim;
    const ffnParamsPerBlock = 2 * transformerInputDim * c.ffDim;
    const transformerParams =
      c.numTransformerBlocks * (attnParamsPerBlock + ffnParamsPerBlock);
    // Final MLP
    const mlpDims = [transformerInputDim, ...c.mlpHiddenDims, c.targetClasses];
    let mlpParams = 0;
    for (let i = 0; i < mlpDims.length - 1; i++) {
      mlpParams += mlpDims[i] * mlpDims[i + 1] + mlpDims[i + 1];
    }
    return tokenParams + cnnParams + transformerParams + mlpParams;
  }
}

/**
 * Training hyperparameters for a model run.
 */
export interface TrainingRunConfig {
  modelConfig: ArchitectureConfig;
  optimizer: "adam" | "adamw" | "sgd";
  learningRate: number;
  batchSize: number;
  epochs: number;
  earlyStoppingPatience: number;
  validationSplit: number; // 0..1
  classWeights?: { 0: number; 1: number; 2: number }; // for imbalanced classes
  seed: number;
}

/** Default training config. */
export function defaultTrainingConfig(
  modelConfig: ArchitectureConfig,
): TrainingRunConfig {
  return {
    modelConfig,
    optimizer: "adamw",
    learningRate: 0.001,
    batchSize: 256,
    epochs: 100,
    earlyStoppingPatience: 10,
    validationSplit: 0.2,
    classWeights: { 0: 1.0, 1: 1.5, 2: 1.0 }, // draws are rarer, weight them up
    seed: 42,
  };
}

/**
 * Export training data to a format consumable by Python (TensorFlow/PyTorch).
 * Writes features CSV, targets CSV, and vocabulary JSON.
 */
export interface TrainingExport {
  featuresPath: string;
  targetsPath: string;
  vocabPath: string;
  configPath: string;
  numExamples: number;
  numContinuousFeatures: number;
  categoricalFeatureNames: string[];
}

/**
 * Placeholder: in a full implementation this would write the training data
 * to disk for Python consumption. Here it returns the export plan.
 */
export function planTrainingExport(
  exportDir: string,
  config: ArchitectureConfig,
): TrainingExport {
  return {
    featuresPath: joinPaths(exportDir, "features.csv"),
    targetsPath: joinPaths(exportDir, "targets.csv"),
    vocabPath: joinPaths(exportDir, "vocabulary.json"),
    configPath: joinPaths(exportDir, "model-config.json"),
    numExamples: 0,
    numContinuousFeatures: 0,
    categoricalFeatureNames: [],
  };
}

function joinPaths(...parts: string[]): string {
  return parts.join("/");
}
