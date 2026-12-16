import { buildShapeFromState } from '../generators/shapeBuilder';
import { compileCssKeyframes } from '../motion/cssCompiler';
import type { StudioState } from '../../types/studio';

function roundNumbersInString(input: string, precision: 1 | 2 | 3): string {
  return input.replace(/-?\d+\.\d+/g, (match) => {
    const num = parseFloat(match);
    if (!Number.isFinite(num)) return match;
    return Number(num.toFixed(precision)).toString();
  });
}

/**
 * Serializes the current StudioState into a clean, optimized standalone SVG string.
 */
export function serializeStudioSvg(state: StudioState): string {
  const { precision, pruneDefs, minified } = state.optimizer;
  const { viewBoxWidth: w, viewBoxHeight: h } = state.viewport;
  const built = buildShapeFromState(state);

  const fillAttr =
    state.fill.mode === 'none'
      ? 'none'
      : state.fill.mode === 'solid'
        ? state.fill.solidColor
        : 'url(#vm-gradient)';

  const filterAttr = state.stroke.dropShadow.enabled ? ' filter="url(#vm-shadow)"' : '';
  const strokeColor = state.stroke.width > 0 ? state.stroke.color : 'none';

  const rad = (state.fill.linearAngle * Math.PI) / 180;
  const x1 = `${Math.round(50 - Math.cos(rad) * 50)}%`;
  const y1 = `${Math.round(50 - Math.sin(rad) * 50)}%`;
  const x2 = `${Math.round(50 + Math.cos(rad) * 50)}%`;
  const y2 = `${Math.round(50 + Math.sin(rad) * 50)}%`;

  const defsParts: string[] = [];

  if (state.motionMode === 'css') {
    defsParts.push(`<style>${compileCssKeyframes(state.cssAnimation)}</style>`);
  }

  const needsGradient =
    !pruneDefs || state.fill.mode === 'linear' || state.fill.mode === 'radial';

  if (needsGradient && state.fill.mode === 'linear') {
    const stops = state.fill.stops
      .map(
        (s) =>
          `<stop offset="${s.offset}%" stop-color="${s.color}" stop-opacity="${s.opacity}" />`
      )
      .join(minified ? '' : '\n      ');
    defsParts.push(
      `<linearGradient id="vm-gradient" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">\n      ${stops}\n    </linearGradient>`
    );
  } else if (needsGradient && state.fill.mode === 'radial') {
    const stops = state.fill.stops
      .map(
        (s) =>
          `<stop offset="${s.offset}%" stop-color="${s.color}" stop-opacity="${s.opacity}" />`
      )
      .join(minified ? '' : '\n      ');
    defsParts.push(
      `<radialGradient id="vm-gradient" cx="${state.fill.radialFocalX}%" cy="${state.fill.radialFocalY}%" r="${state.fill.radialRadius}%">\n      ${stops}\n    </radialGradient>`
    );
  }

  if (state.stroke.dropShadow.enabled) {
    const ds = state.stroke.dropShadow;
    defsParts.push(
      `<filter id="vm-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="${ds.offsetX}" dy="${ds.offsetY}" stdDeviation="${ds.blurRadius}" flood-color="${ds.color}" flood-opacity="${ds.opacity}" /></filter>`
    );
  }

  const dashAttr = state.stroke.dasharray
    ? ` stroke-dasharray="${state.stroke.dasharray}"`
    : '';

  const pathElements: string[] = [];
  built.secondaryPaths.forEach((d, idx) => {
    const roundedD = roundNumbersInString(d, precision);
    const op = Number((0.7 - idx * 0.15).toFixed(2));
    pathElements.push(
      `<path d="${roundedD}" fill="${fillAttr}" fill-opacity="${op}" stroke="${strokeColor}" stroke-width="${state.stroke.width}" stroke-linecap="${state.stroke.linecap}"${dashAttr}${filterAttr} />`
    );
  });

  if (built.primaryPath) {
    const roundedD = roundNumbersInString(built.primaryPath, precision);
    pathElements.push(
      `<path d="${roundedD}" fill="${fillAttr}" stroke="${strokeColor}" stroke-width="${state.stroke.width}" stroke-linecap="${state.stroke.linecap}"${dashAttr}${filterAttr} />`
    );
  }

  built.veinPaths.forEach((d) => {
    const roundedD = roundNumbersInString(d, precision);
    const vw = Number(Math.max(0.8, state.stroke.width * 0.65).toFixed(precision));
    pathElements.push(
      `<path d="${roundedD}" fill="none" stroke="${state.stroke.color}" stroke-width="${vw}" stroke-linecap="round" stroke-opacity="${state.leaf.veinOpacity}" />`
    );
  });

  const defsBlock =
    defsParts.length > 0 ? `<defs>\n    ${defsParts.join('\n    ')}\n  </defs>` : '';

  const groupOpen = state.motionMode === 'css' ? '<g class="vm-animated-group">' : '<g>';
  const rawSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">\n  ${defsBlock}\n  ${groupOpen}\n    ${pathElements.join('\n    ')}\n  </g>\n</svg>`;

  if (minified) {
    return rawSvg
      .replace(/>\s+</g, '><')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  return rawSvg;
}

/**
 * Encodes an SVG string into a CSS background-image data URI.
 */
export function toCssDataUri(svgString: string): string {
  const compact = svgString.replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();
  const encoded = encodeURIComponent(compact)
    .replace(/'/g, '%27')
    .replace(/"/g, '%22');
  return `background-image: url("data:image/svg+xml,${encoded}");`;
}
