import type { WaveParams } from '../../types/studio';

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Generates an array of closed layered wave paths from back to front.
 */
export function generateWaves(
  params: WaveParams,
  width: number,
  height: number
): string[] {
  const count = Math.max(1, Math.min(6, Math.round(params.waveCount)));
  const paths: string[] = [];
  const samples = 24;

  for (let layer = 0; layer < count; layer += 1) {
    const baseY =
      height * 0.35 +
      layer * params.stackOffset * (height / 120);
    const phase = params.phaseShift + layer * 0.85;
    const amp = params.amplitude * (height / 120) * (1 - layer * 0.08);
    const freq = Math.max(0.5, params.frequency);

    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= samples; i += 1) {
      const t = i / samples;
      const x = t * width;
      const y =
        baseY +
        Math.sin(t * Math.PI * 2 * freq + phase) * amp;
      pts.push({ x: round(x), y: round(y) });
    }

    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const curr = pts[i];
      const next = pts[i + 1];
      const midX = round((curr.x + next.x) / 2);
      const midY = round((curr.y + next.y) / 2);
      d += ` Q ${curr.x} ${curr.y} ${midX} ${midY}`;
    }
    const last = pts[pts.length - 1];
    d += ` L ${last.x} ${last.y} L ${round(width)} ${round(height)} L 0 ${round(height)} Z`;
    paths.push(d);
  }

  return paths;
}
