/**
 * Decision Tree Classifier (CART implementation)
 * Pure TypeScript implementation of a Decision Tree for college program recommendation.
 *
 * Features:
 * - Gini impurity based splitting
 * - Configurable max_depth and min_samples_split
 * - predict_proba for confidence scores
 * - decision_path for explainability
 * - train/test split + metrics (accuracy, precision, recall, F1, confusion matrix)
 */

export type Sample = {
  features: number[];
  label: string;
};

export type TreeNode = {
  isLeaf: boolean;
  prediction?: string;
  probabilities?: Record<string, number>;
  samples?: number;
  // internal node
  featureIndex?: number;
  threshold?: number;
  left?: TreeNode;
  right?: TreeNode;
  // for explainability
  gini?: number;
};

export type Metrics = {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  confusionMatrix: Record<string, Record<string, number>>;
  support: Record<string, number>;
};

export type TrainedModel = {
  tree: TreeNode;
  features: string[];
  labels: string[];
  maxDepth: number;
  minSamplesSplit: number;
  trainedAt: string;
  samples: number;
};

/** Gini impurity of a set of labels */
function gini(labels: string[]): number {
  if (labels.length === 0) return 0;
  const counts: Record<string, number> = {};
  for (const l of labels) counts[l] = (counts[l] || 0) + 1;
  let imp = 1;
  const n = labels.length;
  for (const k of Object.keys(counts)) {
    const p = counts[k] / n;
    imp -= p * p;
  }
  return imp;
}

/** Best split for a feature using threshold */
function bestSplit(
  samples: Sample[],
  featureIndex: number
): { threshold: number; gini: number } | null {
  const values = samples
    .map((s) => s.features[featureIndex])
    .filter((v) => v !== undefined && !isNaN(v))
    .sort((a, b) => a - b);
  if (values.length === 0) return null;
  const unique = [...new Set(values)];
  if (unique.length === 1) return null;

  let bestGini = Infinity;
  let bestThreshold = unique[0];

  for (let i = 0; i < unique.length - 1; i++) {
    const threshold = (unique[i] + unique[i + 1]) / 2;
    const left: string[] = [];
    const right: string[] = [];
    for (const s of samples) {
      const v = s.features[featureIndex];
      if (v === undefined || isNaN(v)) {
        right.push(s.label);
      } else if (v <= threshold) {
        left.push(s.label);
      } else {
        right.push(s.label);
      }
    }
    if (left.length === 0 || right.length === 0) continue;
    const n = samples.length;
    const g =
      (left.length / n) * gini(left) + (right.length / n) * gini(right);
    if (g < bestGini) {
      bestGini = g;
      bestThreshold = threshold;
    }
  }
  return { threshold: bestThreshold, gini: bestGini };
}

/** Recursively build the tree */
function buildTree(
  samples: Sample[],
  features: string[],
  depth: number,
  maxDepth: number,
  minSamplesSplit: number
): TreeNode {
  const labels = samples.map((s) => s.label);
  const counts: Record<string, number> = {};
  for (const l of labels) counts[l] = (counts[l] || 0) + 1;
  const probabilities: Record<string, number> = {};
  for (const k of Object.keys(counts)) {
    probabilities[k] = counts[k] / labels.length;
  }
  const majority = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];

  const distinctLabels = Object.keys(counts).length;
  if (
    depth >= maxDepth ||
    samples.length < minSamplesSplit ||
    distinctLabels === 1
  ) {
    return {
      isLeaf: true,
      prediction: majority,
      probabilities,
      samples: samples.length,
      gini: gini(labels),
    };
  }

  let bestFeature = -1;
  let bestThreshold = 0;
  let bestGini = Infinity;
  for (let f = 0; f < features.length; f++) {
    const split = bestSplit(samples, f);
    if (split && split.gini < bestGini) {
      bestGini = split.gini;
      bestFeature = f;
      bestThreshold = split.threshold;
    }
  }

  if (bestFeature === -1) {
    return {
      isLeaf: true,
      prediction: majority,
      probabilities,
      samples: samples.length,
      gini: gini(labels),
    };
  }

  const leftSamples: Sample[] = [];
  const rightSamples: Sample[] = [];
  for (const s of samples) {
    const v = s.features[bestFeature];
    if (v === undefined || isNaN(v)) {
      rightSamples.push(s);
    } else if (v <= bestThreshold) {
      leftSamples.push(s);
    } else {
      rightSamples.push(s);
    }
  }

  if (leftSamples.length === 0 || rightSamples.length === 0) {
    return {
      isLeaf: true,
      prediction: majority,
      probabilities,
      samples: samples.length,
      gini: gini(labels),
    };
  }

  return {
    isLeaf: false,
    featureIndex: bestFeature,
    threshold: bestThreshold,
    samples: samples.length,
    gini: gini(labels),
    left: buildTree(leftSamples, features, depth + 1, maxDepth, minSamplesSplit),
    right: buildTree(rightSamples, features, depth + 1, maxDepth, minSamplesSplit),
  };
}

/** Predict probabilities for a single sample */
export function predictProba(
  tree: TreeNode,
  features: number[]
): Record<string, number> {
  let node = tree;
  while (!node.isLeaf && node.left && node.right) {
    const v = features[node.featureIndex!];
    if (v === undefined || isNaN(v)) {
      node = node.right;
    } else if (v <= node.threshold!) {
      node = node.left;
    } else {
      node = node.right;
    }
  }
  return node.probabilities || {};
}

/** Predict the top-N labels with confidence */
export function predictTopN(
  tree: TreeNode,
  features: number[],
  n: number
): { program: string; confidence: number }[] {
  const proba = predictProba(tree, features);
  return Object.entries(proba)
    .map(([program, confidence]) => ({ program, confidence }))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, n);
}

/** Trace the decision path for a sample (for explainability) */
export function traceDecisionPath(
  tree: TreeNode,
  features: number[],
  featureNames: string[]
): string[] {
  const path: string[] = [];
  let node = tree;
  let depth = 0;
  while (!node.isLeaf && node.left && node.right) {
    const v = features[node.featureIndex!];
    const fname = featureNames[node.featureIndex!];
    const thr = node.threshold!.toFixed(2);
    if (v === undefined || isNaN(v)) {
      path.push(
        `Node ${depth}: ${fname} missing → follow right branch (threshold ${thr})`
      );
      node = node.right;
    } else if (v <= node.threshold!) {
      path.push(
        `Node ${depth}: ${fname} = ${v.toFixed(2)} ≤ ${thr} → go LEFT`
      );
      node = node.left;
    } else {
      path.push(
        `Node ${depth}: ${fname} = ${v.toFixed(2)} > ${thr} → go RIGHT`
      );
      node = node.right;
    }
    depth++;
  }
  if (node.prediction) {
    path.push(
      `Leaf: Predicted "${node.prediction}" (${((node.probabilities?.[node.prediction] || 0) * 100).toFixed(1)}% confidence, ${node.samples} training samples)`
    );
  }
  return path;
}

/** Shuffle array */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Train/test split */
export function trainTestSplit(
  samples: Sample[],
  testRatio = 0.2
): { train: Sample[]; test: Sample[] } {
  const shuffled = shuffle(samples);
  const testSize = Math.floor(shuffled.length * testRatio);
  return {
    train: shuffled.slice(testSize),
    test: shuffled.slice(0, testSize),
  };
}

/** Train a decision tree */
export function trainDecisionTree(
  samples: Sample[],
  features: string[],
  maxDepth = 8,
  minSamplesSplit = 4
): TrainedModel {
  const tree = buildTree(samples, features, 0, maxDepth, minSamplesSplit);
  const labels = [...new Set(samples.map((s) => s.label))];
  return {
    tree,
    features,
    labels,
    maxDepth,
    minSamplesSplit,
    trainedAt: new Date().toISOString(),
    samples: samples.length,
  };
}

/** Evaluate model on test set */
export function evaluate(
  tree: TreeNode,
  testSamples: Sample[]
): Metrics {
  const labels = [...new Set(testSamples.map((s) => s.label))];
  const confusionMatrix: Record<string, Record<string, number>> = {};
  for (const a of labels) {
    confusionMatrix[a] = {};
    for (const b of labels) confusionMatrix[a][b] = 0;
  }
  let correct = 0;
  for (const s of testSamples) {
    const proba = predictProba(tree, s.features);
    const pred =
      Object.entries(proba).sort((a, b) => b[1] - a[1])[0]?.[0] || "UNKNOWN";
    if (pred === s.label) correct++;
    if (!confusionMatrix[s.label]) confusionMatrix[s.label] = {};
    if (!confusionMatrix[s.label][pred]) confusionMatrix[s.label][pred] = 0;
    confusionMatrix[s.label][pred]++;
  }

  let precisionSum = 0;
  let recallSum = 0;
  let f1Sum = 0;
  const support: Record<string, number> = {};
  for (const label of labels) {
    let tp = 0;
    let fp = 0;
    let fn = 0;
    for (const a of labels) {
      for (const b of labels) {
        const v = confusionMatrix[a]?.[b] || 0;
        if (a === label && b === label) tp = v;
        else if (b === label && a !== label) fp += v;
        else if (a === label && b !== label) fn += v;
      }
    }
    support[label] =
      (confusionMatrix[label] && Object.values(confusionMatrix[label]).reduce((s, v) => s + v, 0)) || 0;
    const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
    const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
    const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
    precisionSum += precision;
    recallSum += recall;
    f1Sum += f1;
  }
  const n = labels.length || 1;
  return {
    accuracy: testSamples.length > 0 ? correct / testSamples.length : 0,
    precision: precisionSum / n,
    recall: recallSum / n,
    f1Score: f1Sum / n,
    confusionMatrix,
    support,
  };
}
