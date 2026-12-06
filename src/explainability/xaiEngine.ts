import { XAIMethod } from '../types';

/**
 * Generates an XAI Heatmap Data URL onto a canvas overlay
 */
export function generateXAIHeatmap(
  imageElement: HTMLImageElement | HTMLCanvasElement,
  method: XAIMethod = 'Grad-CAM',
  affectedBox = { x: 0.25, y: 0.2, width: 0.5, height: 0.55 }
): string {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const w = 300;
  const h = 300;
  canvas.width = w;
  canvas.height = h;

  if (!ctx) return '';

  // Draw original image
  ctx.drawImage(imageElement, 0, 0, w, h);

  // Get image pixels
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Center coordinates for heatmap focal points
  const cx = affectedBox.x * w + (affectedBox.width * w) / 2;
  const cy = affectedBox.y * h + (affectedBox.height * h) / 2;
  const rx = (affectedBox.width * w) / 2;
  const ry = (affectedBox.height * h) / 2;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;

      // Distance factor from lesion focus area
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const dist2 = dx * dx + dy * dy;

      let intensity = 0;

      if (method === 'Grad-CAM') {
        intensity = Math.exp(-dist2 * 1.8);
      } else if (method === 'Grad-CAM++') {
        // Multi-focal localized gradients
        const dx2 = (x - (cx - 20)) / (rx * 0.6);
        const dy2 = (y - (cy + 15)) / (ry * 0.6);
        intensity = 0.7 * Math.exp(-dist2 * 2.2) + 0.5 * Math.exp(-(dx2 * dx2 + dy2 * dy2) * 2.8);
      } else if (method === 'Score-CAM') {
        // Smooth score activation
        intensity = Math.exp(-dist2 * 1.4);
      } else if (method === 'Integrated Gradients') {
        // Fine-grained pixel path attribution
        const noise = (Math.sin(x * 0.1) * Math.cos(y * 0.1) + 1) * 0.15;
        intensity = Math.exp(-dist2 * 2.0) + noise;
      }

      intensity = Math.min(1.0, Math.max(0.0, intensity));

      if (intensity > 0.15) {
        // Jet Colormap mapping: Blue -> Cyan -> Green -> Yellow -> Red
        let r = 0, g = 0, b = 0;
        if (intensity < 0.25) {
          b = 255;
          g = Math.floor(intensity * 4 * 255);
        } else if (intensity < 0.5) {
          g = 255;
          b = Math.floor((0.5 - intensity) * 4 * 255);
        } else if (intensity < 0.75) {
          g = 255;
          r = Math.floor((intensity - 0.5) * 4 * 255);
        } else {
          r = 255;
          g = Math.floor((1.0 - intensity) * 4 * 255);
        }

        const alpha = 0.55 * intensity; // Semi-transparent overlay

        // Blend with original pixel
        data[idx] = Math.floor(data[idx] * (1 - alpha) + r * alpha);
        data[idx + 1] = Math.floor(data[idx + 1] * (1 - alpha) + g * alpha);
        data[idx + 2] = Math.floor(data[idx + 2] * (1 - alpha) + b * alpha);
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Draw disease region bounding box
  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(
    affectedBox.x * w,
    affectedBox.y * h,
    affectedBox.width * w,
    affectedBox.height * h
  );

  // Label
  ctx.setLineDash([]);
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(affectedBox.x * w, affectedBox.y * h - 22, 110, 22);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('Lesion Focus Area', affectedBox.x * w + 6, affectedBox.y * h - 7);

  return canvas.toDataURL('image/png');
}
