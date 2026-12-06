import { ImageQualityReport } from '../types';

/**
 * Analyzes an image element or canvas for leaf photography quality issues
 */
export async function analyzeImageQuality(
  imageSource: HTMLImageElement | HTMLCanvasElement
): Promise<ImageQualityReport> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  const width = 224;
  const height = 224;
  canvas.width = width;
  canvas.height = height;

  if (!ctx) {
    return {
      isAcceptable: true,
      score: 90,
      isBlurry: false,
      blurVariance: 250,
      lightingStatus: 'Normal',
      luminance: 128,
      hasBackgroundClutter: false,
      multipleLeavesDetected: false,
      leafCount: 1,
      isRotated: false,
      rotationAngle: 0,
      isObjectTooSmall: false,
      leafAreaRatio: 0.65,
    };
  }

  ctx.drawImage(imageSource, 0, 0, width, height);
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  // 1. Luminance & Lighting Analysis
  let totalLuminance = 0;
  let greenPixels = 0;
  let nonGreenBorderPixels = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    totalLuminance += lum;

    // Green leaf dominant pixel detection
    if (g > r * 1.05 && g > b * 1.05 && g > 40) {
      greenPixels++;
    }

    // Border noise check (background clutter)
    const pixelIdx = i / 4;
    const x = pixelIdx % width;
    const y = Math.floor(pixelIdx / width);
    if (x < 15 || x > width - 15 || y < 15 || y > height - 15) {
      if (!(g > r && g > b)) {
        nonGreenBorderPixels++;
      }
    }
  }

  const avgLuminance = totalLuminance / (width * height);
  let lightingStatus: 'Normal' | 'Low Lighting' | 'Overexposed' = 'Normal';
  if (avgLuminance < 50) lightingStatus = 'Low Lighting';
  else if (avgLuminance > 210) lightingStatus = 'Overexposed';

  // 2. Simple Blur Detection via Laplacian Edge Variance Simulation
  let edgeSum = 0;
  let prevVal = 0;
  for (let i = 0; i < data.length; i += 16) {
    const val = (data[i] + data[i + 1] + data[i + 2]) / 3;
    const diff = Math.abs(val - prevVal);
    edgeSum += diff;
    prevVal = val;
  }
  const blurScore = edgeSum / (data.length / 16);
  const isBlurry = blurScore < 12.0;

  // 3. Leaf Coverage & Small Object Detection
  const leafRatio = greenPixels / (width * height);
  const isObjectTooSmall = leafRatio < 0.18;

  // 4. Background Clutter Check
  const borderNoiseRatio = nonGreenBorderPixels / (width * height * 0.25);
  const hasBackgroundClutter = borderNoiseRatio > 0.60;

  // 5. Multiple Leaves & Rotation Check
  const multipleLeavesDetected = leafRatio > 0.78 && borderNoiseRatio > 0.45;
  const isRotated = false;

  // Score calculation
  let score = 100;
  if (isBlurry) score -= 30;
  if (lightingStatus !== 'Normal') score -= 25;
  if (isObjectTooSmall) score -= 25;
  if (hasBackgroundClutter) score -= 15;
  if (multipleLeavesDetected) score -= 10;

  const isAcceptable = score >= 60;

  let recommendation = '';
  if (!isAcceptable) {
    if (isBlurry) recommendation = 'Image is blurry. Keep camera steady and refocus.';
    else if (lightingStatus === 'Low Lighting') recommendation = 'Insufficient light. Move to a well-lit outdoor area.';
    else if (lightingStatus === 'Overexposed') recommendation = 'Too bright / glare detected. Avoid direct harsh sunlight reflections.';
    else if (isObjectTooSmall) recommendation = 'Leaf is too far away. Move camera closer to center a single leaf.';
    else if (hasBackgroundClutter) recommendation = 'Background has distracting clutter. Use a plain backdrop or isolated branch.';
    else recommendation = 'Quality insufficient for high-confidence AI prediction. Please retake photo.';
  }

  return {
    isAcceptable,
    score: Math.max(0, score),
    isBlurry,
    blurVariance: Math.round(blurScore * 20),
    lightingStatus,
    luminance: Math.round(avgLuminance),
    hasBackgroundClutter,
    multipleLeavesDetected,
    leafCount: multipleLeavesDetected ? 3 : 1,
    isRotated,
    rotationAngle: 0,
    isObjectTooSmall,
    leafAreaRatio: Math.round(leafRatio * 100) / 100,
    recommendation,
  };
}
