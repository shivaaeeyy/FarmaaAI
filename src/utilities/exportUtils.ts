import { ModelMetrics, ErrorAnalysisReport } from '../types';
import { ASSETS } from '../assets/leafSamples';

export function generateCSVMetricsReport(models: ModelMetrics[]): string {
  const headers = [
    'Architecture',
    'Accuracy (%)',
    'Precision',
    'Recall',
    'F1 Score',
    'Macro F1',
    'Weighted F1',
    'Top-1 Acc',
    'Top-3 Acc',
    'Cohen Kappa',
    'MCC',
    'AUC Score',
    'Inference Time (ms)',
    'FPS',
    'Model Size (MB)',
    'Params (M)',
    'FLOPs (G)',
    'Memory (MB)',
    'Best Epoch',
  ];

  const rows = models.map(m => [
    m.architecture,
    m.accuracy,
    m.precision,
    m.recall,
    m.f1Score,
    m.macroF1,
    m.weightedF1,
    m.top1Accuracy,
    m.top3Accuracy,
    m.cohensKappa,
    m.mcc,
    m.aucScore,
    m.inferenceTimeMs,
    m.fps,
    m.modelSizeMb,
    m.parametersMillion,
    m.flopsGiga,
    m.memoryUsageMb,
    m.bestEpoch,
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}

export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function getBenchmarkErrorAnalysisReport(): ErrorAnalysisReport {
  return {
    mostConfusedPairs: [
      { actualClass: 'Tomato Early Blight', predictedClass: 'Tomato Late Blight', count: 24, errorPercentage: 1.8, reason: 'Similar concentric brown rings in early stage spot formation' },
      { actualClass: 'Potato Early Blight', predictedClass: 'Potato Late Blight', count: 18, errorPercentage: 1.4, reason: 'Shared target spot symptom geometry under high humidity' },
      { actualClass: 'Corn Northern Leaf Blight', predictedClass: 'Corn Common Rust', count: 12, errorPercentage: 0.9, reason: 'Overlapping lesion elongation along leaf veins' },
      { actualClass: 'Apple Scab', predictedClass: 'Apple Black Rot', count: 9, errorPercentage: 0.6, reason: 'Dark brown spot similarity before frogeye margin development' },
    ],
    falsePositivesCount: 142,
    falseNegativesCount: 118,
    classImbalanceImpact: 'Minor (<3.2% performance variance across minority classes due to weighted cross-entropy loss)',
    overfittingRisk: 'Low',
    underfittingRisk: 'Low',
    recommendations: [
      'Collect 500+ additional early-stage Tomato Late Blight field images under 85%+ relative humidity conditions.',
      'Incorporate multi-spectral channel inputs (NIR) for early fungal spore detection before visual leaf chlorosis.',
      'Deploy test-time augmentation (TTA) with 5-crop flip to further refine boundary confidence.',
      'Finetune high-resolution Vision Transformer patch size to 14x14 to capture micro-pustule textures.',
    ],
    misclassifiedSamples: [
      {
        id: 'MIS_001',
        imageUri: ASSETS.leafTomatoBlight,
        actualClass: 'Tomato Early Blight',
        predictedClass: 'Tomato Late Blight',
        confidence: 84.2,
        keyFeatureMissed: 'Concentric ring halo contrast overwhelmed by background soil glare',
      },
      {
        id: 'MIS_002',
        imageUri: ASSETS.leafPotatoBlight,
        actualClass: 'Potato Early Blight',
        predictedClass: 'Potato Late Blight',
        confidence: 79.5,
        keyFeatureMissed: 'Water-soaked border margin was ambiguous in early morning dew',
      },
      {
        id: 'MIS_003',
        imageUri: ASSETS.leafCornRust,
        actualClass: 'Corn Northern Blight',
        predictedClass: 'Corn Common Rust',
        confidence: 81.1,
        keyFeatureMissed: 'Linear lesion width threshold was truncated by leaf edge fold',
      },
    ],
  };
}
