import { 
  ConfusionMatrixData, 
  ClassROCPRData, 
  StatisticalTestResult, 
  ModelArchitecture 
} from '../types';

/**
 * Calculates Matthews Correlation Coefficient (MCC) from multi-class confusion matrix
 */
export function calculateMCC(matrix: number[][]): number {
  let N = 0;
  const numClasses = matrix.length;
  const rowSums = new Array(numClasses).fill(0);
  const colSums = new Array(numClasses).fill(0);

  for (let i = 0; i < numClasses; i++) {
    for (let j = 0; j < numClasses; j++) {
      const val = matrix[i][j];
      N += val;
      rowSums[i] += val;
      colSums[j] += val;
    }
  }

  let correct = 0;
  for (let i = 0; i < numClasses; i++) {
    correct += matrix[i][i];
  }

  let sumRowCol = 0;
  let sumRow2 = 0;
  let sumCol2 = 0;

  for (let i = 0; i < numClasses; i++) {
    sumRowCol += rowSums[i] * colSums[i];
    sumRow2 += rowSums[i] * rowSums[i];
    sumCol2 += colSums[i] * colSums[i];
  }

  const num = correct * N - sumRowCol;
  const den = Math.sqrt((N * N - sumRow2) * (N * N - sumCol2));

  if (den === 0) return 0;
  return Math.round((num / den) * 1000) / 1000;
}

/**
 * Calculates Cohen's Kappa from confusion matrix
 */
export function calculateCohensKappa(matrix: number[][]): number {
  let N = 0;
  const numClasses = matrix.length;
  let observedAcc = 0;

  const rowSums = new Array(numClasses).fill(0);
  const colSums = new Array(numClasses).fill(0);

  for (let i = 0; i < numClasses; i++) {
    for (let j = 0; j < numClasses; j++) {
      const val = matrix[i][j];
      N += val;
      rowSums[i] += val;
      colSums[j] += val;
      if (i === j) observedAcc += val;
    }
  }

  const Po = observedAcc / N;

  let Pe = 0;
  for (let i = 0; i < numClasses; i++) {
    Pe += (rowSums[i] / N) * (colSums[i] / N);
  }

  if (1 - Pe === 0) return 1.0;
  const kappa = (Po - Pe) / (1 - Pe);
  return Math.round(kappa * 1000) / 1000;
}

/**
 * Generates sample Benchmark Confusion Matrix
 */
export function getBenchmarkConfusionMatrix(): ConfusionMatrixData {
  const labels = [
    'Tomato Early Blight',
    'Tomato Late Blight',
    'Tomato Healthy',
    'Corn Rust',
    'Potato Blight',
    'Apple Black Rot',
    'Rice Brown Spot',
  ];

  const rawMatrix = [
    [485,  12,   3,   0,   0,   0,   0],
    [ 14, 472,   4,   0,  10,   0,   0],
    [  2,   3, 495,   0,   0,   0,   0],
    [  0,   0,   0, 492,   0,   8,   0],
    [  8,  15,   0,   0, 477,   0,   0],
    [  0,   0,   0,   5,   0, 495,   0],
    [  0,   0,   0,   0,   0,   0, 500],
  ];

  const normalizedMatrix = rawMatrix.map(row => {
    const sum = row.reduce((a, b) => a + b, 0);
    return row.map(val => Math.round((val / sum) * 100) / 100);
  });

  return {
    labels,
    matrix: rawMatrix,
    normalizedMatrix,
  };
}

/**
 * Generates ROC & Precision-Recall points for benchmark classes
 */
export function getBenchmarkROCPRData(): ClassROCPRData[] {
  return [
    {
      className: 'Tomato Early Blight',
      auc: 0.994,
      rocPoints: [
        { fpr: 0.0, tpr: 0.0 },
        { fpr: 0.01, tpr: 0.92 },
        { fpr: 0.02, tpr: 0.97 },
        { fpr: 0.05, tpr: 0.99 },
        { fpr: 0.1, tpr: 1.0 },
        { fpr: 1.0, tpr: 1.0 },
      ],
      prPoints: [
        { recall: 0.0, precision: 1.0 },
        { recall: 0.90, precision: 0.99 },
        { recall: 0.95, precision: 0.97 },
        { recall: 0.98, precision: 0.94 },
        { recall: 1.0, precision: 0.88 },
      ],
    },
    {
      className: 'Corn Common Rust',
      auc: 0.998,
      rocPoints: [
        { fpr: 0.0, tpr: 0.0 },
        { fpr: 0.005, tpr: 0.95 },
        { fpr: 0.01, tpr: 0.99 },
        { fpr: 0.03, tpr: 1.0 },
        { fpr: 1.0, tpr: 1.0 },
      ],
      prPoints: [
        { recall: 0.0, precision: 1.0 },
        { recall: 0.95, precision: 0.995 },
        { recall: 0.98, precision: 0.985 },
        { recall: 1.0, precision: 0.95 },
      ],
    },
    {
      className: 'Potato Late Blight',
      auc: 0.989,
      rocPoints: [
        { fpr: 0.0, tpr: 0.0 },
        { fpr: 0.02, tpr: 0.89 },
        { fpr: 0.04, tpr: 0.95 },
        { fpr: 0.08, tpr: 0.98 },
        { fpr: 1.0, tpr: 1.0 },
      ],
      prPoints: [
        { recall: 0.0, precision: 1.0 },
        { recall: 0.88, precision: 0.97 },
        { recall: 0.94, precision: 0.93 },
        { recall: 1.0, precision: 0.85 },
      ],
    },
    {
      className: 'Macro Average (All 38 Classes)',
      auc: 0.996,
      rocPoints: [
        { fpr: 0.0, tpr: 0.0 },
        { fpr: 0.01, tpr: 0.94 },
        { fpr: 0.02, tpr: 0.98 },
        { fpr: 0.05, tpr: 0.995 },
        { fpr: 1.0, tpr: 1.0 },
      ],
      prPoints: [
        { recall: 0.0, precision: 1.0 },
        { recall: 0.92, precision: 0.99 },
        { recall: 0.97, precision: 0.96 },
        { recall: 1.0, precision: 0.90 },
      ],
    },
  ];
}

/**
 * Calculates 95% Confidence Interval
 */
export function calculateConfidenceInterval95(accuracies: number[]): {
  mean: number;
  std: number;
  ci95: [number, number];
} {
  const n = accuracies.length;
  const mean = accuracies.reduce((a, b) => a + b, 0) / n;
  const variance = accuracies.reduce((sum, x) => sum + Math.pow(x - mean, 2), 0) / (n - 1);
  const std = Math.sqrt(variance);

  // Student-t critical value for n=5 (df=4, 95%) is approx 2.776
  const margin = 2.776 * (std / Math.sqrt(n));
  const ciLower = Math.round((mean - margin) * 100) / 100;
  const ciUpper = Math.round((mean + margin) * 100) / 100;

  return {
    mean: Math.round(mean * 100) / 100,
    std: Math.round(std * 100) / 100,
    ci95: [ciLower, ciUpper],
  };
}

/**
 * Performs Statistical Significance Test (Paired t-test simulation) between 2 models
 */
export function runStatisticalTest(
  modelA: ModelArchitecture,
  modelB: ModelArchitecture,
  foldAccuraciesA: number[],
  foldAccuraciesB: number[]
): StatisticalTestResult {
  const statsA = calculateConfidenceInterval95(foldAccuraciesA);
  const statsB = calculateConfidenceInterval95(foldAccuraciesB);

  // Paired differences
  const diffs = foldAccuraciesA.map((val, idx) => val - foldAccuraciesB[idx]);
  const meanDiff = diffs.reduce((a, b) => a + b, 0) / diffs.length;
  const varDiff = diffs.reduce((sum, d) => sum + Math.pow(d - meanDiff, 2), 0) / (diffs.length - 1);
  const stdDiff = Math.sqrt(varDiff);

  const tStat = meanDiff / (stdDiff / Math.sqrt(diffs.length));
  // Approximate p-value lookup for 4 deg freedom
  const pValue = Math.abs(tStat) > 3.7 ? 0.002 : Math.abs(tStat) > 2.8 ? 0.015 : 0.08;

  return {
    metricName: 'Classification Accuracy (%)',
    modelA,
    modelB,
    meanA: statsA.mean,
    stdA: statsA.std,
    meanB: statsB.mean,
    stdB: statsB.std,
    confidenceIntervalA95: statsA.ci95,
    confidenceIntervalB95: statsB.ci95,
    pValue,
    statisticallySignificant: pValue < 0.05,
    testType: 'Paired Two-Tailed Student t-Test (df=4)',
  };
}
