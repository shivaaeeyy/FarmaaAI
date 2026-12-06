import { DatasetSummary, DatasetClassStat } from '../types';

export function generateBenchmarkDatasetSummary(): DatasetSummary {
  const classes: DatasetClassStat[] = [
    { className: 'Tomato Early Blight', cropName: 'Tomato', sampleCount: 3200, percentage: 5.89, color: '#e11d48' },
    { className: 'Tomato Late Blight', cropName: 'Tomato', sampleCount: 2950, percentage: 5.43, color: '#f43f5e' },
    { className: 'Tomato Yellow Leaf Curl Virus', cropName: 'Tomato', sampleCount: 3400, percentage: 6.26, color: '#fb7185' },
    { className: 'Tomato Healthy', cropName: 'Tomato', sampleCount: 2800, percentage: 5.16, color: '#10b981' },
    { className: 'Potato Early Blight', cropName: 'Potato', sampleCount: 2100, percentage: 3.87, color: '#ea580c' },
    { className: 'Potato Late Blight', cropName: 'Potato', sampleCount: 2350, percentage: 4.33, color: '#f97316' },
    { className: 'Potato Healthy', cropName: 'Potato', sampleCount: 1820, percentage: 3.35, color: '#059669' },
    { className: 'Corn Common Rust', cropName: 'Corn', sampleCount: 2850, percentage: 5.25, color: '#d97706' },
    { className: 'Corn Northern Leaf Blight', cropName: 'Corn', sampleCount: 2600, percentage: 4.79, color: '#f59e0b' },
    { className: 'Corn Healthy', cropName: 'Corn', sampleCount: 2160, percentage: 3.98, color: '#16a34a' },
    { className: 'Apple Black Rot', cropName: 'Apple', sampleCount: 1980, percentage: 3.65, color: '#9333ea' },
    { className: 'Apple Scab', cropName: 'Apple', sampleCount: 2010, percentage: 3.70, color: '#a855f7' },
    { className: 'Apple Cedar Rust', cropName: 'Apple', sampleCount: 1750, percentage: 3.22, color: '#c084fc' },
    { className: 'Apple Healthy', cropName: 'Apple', sampleCount: 2400, percentage: 4.42, color: '#22c55e' },
    { className: 'Rice Brown Spot', cropName: 'Rice', sampleCount: 2200, percentage: 4.05, color: '#b45309' },
    { className: 'Rice Hispa', cropName: 'Rice', sampleCount: 1950, percentage: 3.59, color: '#d97706' },
    { className: 'Rice Blast', cropName: 'Rice', sampleCount: 2100, percentage: 3.87, color: '#78350f' },
    { className: 'Rice Healthy', cropName: 'Rice', sampleCount: 2500, percentage: 4.60, color: '#34d399' },
    { className: 'Grape Black Rot', cropName: 'Grape', sampleCount: 1880, percentage: 3.46, color: '#7e22ce' },
    { className: 'Grape Leaf Blight', cropName: 'Grape', sampleCount: 1720, percentage: 3.17, color: '#6b21a8' },
    { className: 'Grape Healthy', cropName: 'Grape', sampleCount: 1900, percentage: 3.50, color: '#4ade80' },
    { className: 'Cotton Bacterial Blight', cropName: 'Cotton', sampleCount: 1650, percentage: 3.04, color: '#0284c7' },
    { className: 'Cotton Healthy', cropName: 'Cotton', sampleCount: 1800, percentage: 3.31, color: '#38bdf8' },
    { className: 'Wheat Stripe Rust', cropName: 'Wheat', sampleCount: 2185, percentage: 4.02, color: '#ca8a04' },
    { className: 'Wheat Healthy', cropName: 'Wheat', sampleCount: 2050, percentage: 3.77, color: '#86efac' },
  ];

  const totalRaw = 55120;
  const corrupted = 215;
  const duplicates = 420;
  const missing = 180;
  const valid = totalRaw - (corrupted + duplicates + missing); // 54,305

  const trainCount = Math.floor(valid * 0.70); // 38,013
  const valCount = Math.floor(valid * 0.15); // 8,145
  const testCount = valid - (trainCount + valCount); // 8,147

  return {
    totalImages: totalRaw,
    validImages: valid,
    corruptedImages: corrupted,
    duplicateImagesRemoved: duplicates,
    missingDataCount: missing,
    numClasses: classes.length,
    imageResolution: '224x224x3 (RGB Standard)',
    trainCount,
    valCount,
    testCount,
    classes,
    corruptedFilesList: [
      { filename: 'IMG_20260412_0012.jpg', reason: 'Truncated JPEG header / EOF missing', detectedAt: '2026-07-20T10:12:00Z' },
      { filename: 'leaf_batch_3_corrupt.png', reason: 'Zero-byte empty file size', detectedAt: '2026-07-20T10:14:30Z' },
      { filename: 'apple_rot_99.png', reason: 'Unreadable PNG color palette chunks', detectedAt: '2026-07-20T10:15:12Z' },
      { filename: 'tomato_eb_412.bmp', reason: 'Unsupported non-standard color depth (32-bit float)', detectedAt: '2026-07-20T10:18:04Z' },
      { filename: 'corn_rust_dup_12.jpg', reason: 'Perceptual Hash MD5 exact duplicate of corn_rust_04.jpg', detectedAt: '2026-07-20T10:22:19Z' },
    ],
  };
}
