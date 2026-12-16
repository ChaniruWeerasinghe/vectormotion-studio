import type { BlobParams } from '../../types/studio';

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

function seededRandom(seed: number): () => number {
  let s = (seed % 2147483647) || 1;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates a closed organic blob SVG path using Catmull-Rom splines
 * converted to cubic Bézier curves.
 */
export function generateBlob(
  params: BlobParams,
  width: number,
  height: number
): string {
  const count = Math.max(3, Math.min(16, Math.round(params.pointCount)));
  const rand = seededRandom(params.seed * 13 + 7);
  const cx = width / 2;
  const cy = height / 2;
  const baseRadius = Math.min(width, height) * 0.36;

  const points: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2;
    const jitter = (rand() - 0.5) * 2 * params.randomness * 0.45;
    const r = baseRadius * (1 + jitter);
    points.push({
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    });
  }

  const tension = Math.max(0.1, Math.min(1, params.smoothness));
  let d = `M ${round(points[0].x)} ${round(points[0].y)}`;

  for (let i = 0; i < count; i += 1) {
    const p0 = points[(i - 1 + count) % count];
    const p1 = points[i];
    const p2 = points[(i + 1) % count];
    const p3 = points[(i + 2) % count];

    const cp1x = p1.x + ((p2.x - p0.x) / 6) * tension * 1.5;
    const cp1y = p1.y + ((p2.y - p0.y) / 6) * tension * 1.5;
    const cp2x = p2.x - ((p3.x - p1.x) / 6) * tension * 1.5;
    const cp2y = p2.y - ((p3.y - p1.y) / 6) * tension * 1.5;

    d += ` C ${round(cp1x)} ${round(cp1y)} ${round(cp2x)} ${round(cp2y)} ${round(p2.x)} ${round(p2.y)}`;
  }

  return `${d} Z`;
}
