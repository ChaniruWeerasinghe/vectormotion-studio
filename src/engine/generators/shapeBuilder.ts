import type { StudioState } from '../../types/studio';
import { generateBlob } from './blobGenerator';
import { generateLeaf } from './leafGenerator';
import { generatePolygon } from './polygonGenerator';
import { generateWaves } from './waveGenerator';

export interface BuiltShape {
  primaryPath: string;
  secondaryPaths: string[];
  veinPaths: string[];
}

/**
 * Builds the active SVG path(s) from the current StudioState.
 */
export function buildShapeFromState(state: StudioState): BuiltShape {
  const { viewBoxWidth: w, viewBoxHeight: h } = state.viewport;

  switch (state.shapeType) {
    case 'leaf': {
      const { outlinePath, veinPaths } = generateLeaf(state.leaf, w, h);
      return {
        primaryPath: outlinePath,
        secondaryPaths: [],
        veinPaths,
      };
    }
    case 'blob': {
      return {
        primaryPath: generateBlob(state.blob, w, h),
        secondaryPaths: [],
        veinPaths: [],
      };
    }
    case 'wave': {
      const waves = generateWaves(state.wave, w, h);
      return {
        primaryPath: waves[0] ?? '',
        secondaryPaths: waves.slice(1),
        veinPaths: [],
      };
    }
    case 'polygon': {
      return {
        primaryPath: generatePolygon(state.polygon, w, h),
        secondaryPaths: [],
        veinPaths: [],
      };
    }
    case 'custom': {
      return {
        primaryPath: state.custom.pathData,
        secondaryPaths: state.custom.secondaryPaths,
        veinPaths: [],
      };
    }
    default:
      return { primaryPath: '', secondaryPaths: [], veinPaths: [] };
  }
}

/**
 * Extracts <path d="..."> strings from an uploaded SVG markup string.
 */
export function parseSvgFileContent(svgText: string): {
  paths: string[];
  viewBoxWidth?: number;
  viewBoxHeight?: number;
} {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgText, 'image/svg+xml');
    const parserError = doc.querySelector('parsererror');
    if (parserError) {
      return { paths: [] };
    }

    const svgEl = doc.querySelector('svg');
    let viewBoxWidth: number | undefined;
    let viewBoxHeight: number | undefined;

    if (svgEl) {
      const vb = svgEl.getAttribute('viewBox');
      if (vb) {
        const parts = vb
          .trim()
          .split(/[\s,]+/)
          .map(Number);
        if (parts.length === 4 && Number.isFinite(parts[2]) && Number.isFinite(parts[3])) {
          viewBoxWidth = parts[2];
          viewBoxHeight = parts[3];
        }
      }
    }

    const pathEls = Array.from(doc.querySelectorAll('path'));
    const paths = pathEls
      .map((el) => el.getAttribute('d')?.trim() ?? '')
      .filter((d) => d.length > 0);

    return { paths, viewBoxWidth, viewBoxHeight };
  } catch {
    return { paths: [] };
  }
}
