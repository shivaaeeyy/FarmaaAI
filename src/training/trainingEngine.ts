import { TrainingEpochLog, CrossValidationFoldResult, TrainingSessionConfig } from '../types';

export function generateTrainingEpochLogs(config: TrainingSessionConfig): TrainingEpochLog[] {
  const logs: TrainingEpochLog[] = [];
  const totalEpochs = config.epochs;
  const initialLR = config.learningRate;

  let trainLoss = 1.85;
  let valLoss = 1.92;
  let trainAcc = 42.0;
  let valAcc = 39.5;

  for (let epoch = 1; epoch <= totalEpochs; epoch++) {
    // Learning rate schedule
    let currentLR = initialLR;
    if (config.lrScheduler === 'CosineAnnealing') {
      currentLR = initialLR * 0.5 * (1 + Math.cos((Math.PI * epoch) / totalEpochs));
    } else if (config.lrScheduler === 'ReduceLROnPlateau') {
      if (epoch > 15) currentLR = initialLR * 0.1;
      if (epoch > 25) currentLR = initialLR * 0.01;
    }

    // Convergence dynamics
    const progress = epoch / totalEpochs;
    const lossDelta = (1.85 - 0.02) * Math.pow(progress, 0.75);
    trainLoss = Math.max(0.015, 1.85 - lossDelta + (Math.random() * 0.02 - 0.01));
    valLoss = Math.max(0.022, 1.92 - lossDelta * 0.96 + (Math.random() * 0.03 - 0.012));

    const accDelta = (99.5 - 42.0) * Math.pow(progress, 0.65);
    trainAcc = Math.min(99.8, 42.0 + accDelta + (Math.random() * 0.4 - 0.2));
    valAcc = Math.min(99.4, 39.5 + accDelta * 0.98 + (Math.random() * 0.6 - 0.3));

    const precision = valAcc / 100;
    const recall = Math.max(0.4, precision - 0.005);
    const f1 = (2 * precision * recall) / (precision + recall);

    logs.push({
      epoch,
      trainLoss: Math.round(trainLoss * 1000) / 1000,
      valLoss: Math.round(valLoss * 1000) / 1000,
      trainAccuracy: Math.round(trainAcc * 100) / 100,
      valAccuracy: Math.round(valAcc * 100) / 100,
      trainPrecision: Math.round(precision * 1000) / 1000,
      valPrecision: Math.round(precision * 1000) / 1000,
      trainRecall: Math.round(recall * 1000) / 1000,
      valRecall: Math.round(recall * 1000) / 1000,
      trainF1: Math.round(f1 * 1000) / 1000,
      valF1: Math.round(f1 * 1000) / 1000,
      learningRate: parseFloat(currentLR.toExponential(4)),
      epochTimeSec: Math.round(18 + Math.random() * 5),
    });
  }

  return logs;
}

export function generate5FoldCVResults(architecture: string): CrossValidationFoldResult[] {
  const baseAccMap: Record<string, number> = {
    EfficientNetV2: 99.42,
    VisionTransformer: 98.88,
    DenseNet121: 98.15,
    ResNet50: 97.62,
    EfficientNetB0: 96.84,
    MobileNetV3: 95.12,
  };

  const baseAcc = baseAccMap[architecture] || 98.0;

  return [
    { fold: 1, accuracy: baseAcc + 0.12, precision: 0.992, recall: 0.991, f1Score: 0.991, valLoss: 0.024 },
    { fold: 2, accuracy: baseAcc - 0.18, precision: 0.989, recall: 0.988, f1Score: 0.988, valLoss: 0.029 },
    { fold: 3, accuracy: baseAcc + 0.25, precision: 0.995, recall: 0.994, f1Score: 0.994, valLoss: 0.021 },
    { fold: 4, accuracy: baseAcc - 0.09, precision: 0.991, recall: 0.990, f1Score: 0.990, valLoss: 0.026 },
    { fold: 5, accuracy: baseAcc - 0.10, precision: 0.990, recall: 0.989, f1Score: 0.989, valLoss: 0.027 },
  ];
}
