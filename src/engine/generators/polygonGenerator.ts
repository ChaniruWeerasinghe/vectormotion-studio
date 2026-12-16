import type { PolygonParams } from '../../types/studio';

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Generates a regular polygon or star SVG path with optional corner rounding.
 */
export function generatePolygon(
  params: PolygonParams,
  width: number,
  height: number
): string {
  const vertices = Math.max(3, Math.min(20, Math.round(params.vertexCount)));
  const cx = width / 2;
  const cy = height / 2;
  const outerR = Math.min(width, height) * 0.38;
  const innerR = outerR * Math.max(0.15, Math.min(0.95, params.innerRadiusRatio));

  const totalPoints = params.isStar ? vertices * 2 : vertices;
  const pts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < totalPoints; i += 1) {
    const angle = (i / totalPoints) * Math.PI * 2 - Math.PI / 2;
    const r = params.isStar && i % 2 === 1 ? innerR : outerR;
    pts.push({
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    });
  }

  const rounding = Math.max(0, Math.min(0.48, params.cornerRounding));
  if (rounding <= 0.01) {
    return (
      pts
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${round(p.x)} ${round(p.y)}`)
        .join(' ') + ' Z'
    );
  }

  let d = '';
  for (let i = 0; i < pts.length; i += 1) {
    const prev = pts[(i - 1 + pts.length) % pts.length];
    const curr = pts[i];
    const next = pts[(i + 1) % pts.length];

    const startX = curr.x + (prev.x - curr.x) * rounding;
    const startY = curr.y + (prev.y - curr.y) * rounding;
    const endX = curr.x + (next.x - curr.x) * rounding;
    const endY = curr.y + (next.y - curr.y) * rounding;

    if (i === 0) {
      d += `M ${round(startX)} ${round(startY)}`;
    } else {
      d += ` L ${round(startX)} ${round(startY)}`;
    }
    d += ` Q ${round(curr.x)} ${round(curr.y)} ${round(endX)} ${round(endY)}`;
  }

  return `${d} Z`;
}
