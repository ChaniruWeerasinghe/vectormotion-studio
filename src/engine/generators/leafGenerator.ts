import type { LeafParams } from '../../types/studio';

export interface GeneratedLeaf {
  outlinePath: string;
  veinPaths: string[];
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Generates a parametric botanical/maple leaf outline and optional vein paths
 * scaled to the given viewBox dimensions.
 */
export function generateLeaf(
  params: LeafParams,
  width: number,
  height: number
): GeneratedLeaf {
  const cx = width / 2;
  const cy = height * 0.48;
  const rx = width * 0.36;
  const ry = height * 0.36;

  const lobes = Math.max(1, Math.min(9, Math.round(params.lobeCount)));
  const steps = Math.max(24, lobes * 12);
  const points: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < steps; i += 1) {
    const t = (i / steps) * Math.PI * 2;
    // Base heart/leaf envelope
    const angleFromTop = t - Math.PI / 2;
    const lobeWave = Math.cos(lobes * angleFromTop);
    const serration =
      1 - params.serrationDepth * 0.35 * (1 - lobeWave) * 0.5;

    // Asymmetric variance
    const asym =
      1 +
      params.symmetryVariance *
        0.25 *
        Math.sin(angleFromTop * 2 + 0.7);

    // Taper at stem (bottom) and tip (top)
    const verticalBias = 1 - 0.22 * Math.sin(angleFromTop);
    const rX = rx * serration * asym * verticalBias;
    const rY = ry * serration * (1 + 0.1 * Math.cos(angleFromTop));

    const x = cx + Math.cos(angleFromTop) * rX;
    const y = cy + Math.sin(angleFromTop) * rY;
    points.push({ x: round(x), y: round(y) });
  }

  // Build smooth quadratic/cubic closed path
  let outlinePath = '';
  if (points.length > 2) {
    const firstMidX = round((points[points.length - 1].x + points[0].x) / 2);
    const firstMidY = round((points[points.length - 1].y + points[0].y) / 2);
    outlinePath = `M ${firstMidX} ${firstMidY}`;

    for (let i = 0; i < points.length; i += 1) {
      const curr = points[i];
      const next = points[(i + 1) % points.length];
      const midX = round((curr.x + next.x) / 2);
      const midY = round((curr.y + next.y) / 2);
      outlinePath += ` Q ${curr.x} ${curr.y} ${midX} ${midY}`;
    }
    outlinePath += ' Z';
  }

  // Stem + veins
  const veinPaths: string[] = [];
  const stemStartY = round(cy + ry * 0.72);
  const stemEndY = round(height * 0.94);
  const stemCurveX = round(cx + params.stemCurvature * width * 0.14);

  // Central midrib + stem
  const tipY = round(cy - ry * 0.82);
  veinPaths.push(
    `M ${round(cx)} ${tipY} Q ${round(cx + params.stemCurvature * width * 0.04)} ${round(cy)} ${round(cx)} ${stemStartY} Q ${stemCurveX} ${round((stemStartY + stemEndY) / 2)} ${round(cx + params.stemCurvature * width * 0.06)} ${stemEndY}`
  );

  if (params.showVeins) {
    const veinPairs = Math.max(2, Math.min(5, lobes));
    for (let v = 1; v <= veinPairs; v += 1) {
      const frac = v / (veinPairs + 1);
      const startY = round(tipY + (stemStartY - tipY) * frac);
      const spreadX = rx * 0.62 * Math.sin(frac * Math.PI);
      const endY = round(startY - ry * 0.16);
      const ctrlY = round(startY - ry * 0.05);

      // Left vein
      veinPaths.push(
        `M ${round(cx)} ${startY} Q ${round(cx - spreadX * 0.5)} ${ctrlY} ${round(cx - spreadX)} ${endY}`
      );
      // Right vein
      veinPaths.push(
        `M ${round(cx)} ${startY} Q ${round(cx + spreadX * 0.5)} ${ctrlY} ${round(cx + spreadX)} ${endY}`
      );
    }
  }

  return { outlinePath, veinPaths };
}
