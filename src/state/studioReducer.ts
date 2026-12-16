import type { HistoryState, PresetId, StudioState } from '../types/studio';
import { decodeStateFromHash, loadStateFromStorage } from './urlSerializer';

const MAX_HISTORY = 50;

export const DEFAULT_STUDIO_STATE: StudioState = {
  projectName: 'Autumn Leaf',
  shapeType: 'leaf',
  leaf: {
    lobeCount: 5,
    serrationDepth: 0.35,
    symmetryVariance: 0.08,
    stemCurvature: 0.25,
    showVeins: true,
    veinOpacity: 0.45,
  },
  blob: {
    pointCount: 7,
    seed: 42,
    randomness: 0.35,
    smoothness: 0.75,
  },
  wave: {
    waveCount: 3,
    amplitude: 14,
    frequency: 2,
    phaseShift: 0.4,
    stackOffset: 16,
  },
  polygon: {
    vertexCount: 6,
    isStar: true,
    innerRadiusRatio: 0.5,
    cornerRounding: 0.15,
  },
  custom: {
    pathData: 'M 60 15 C 85 15 105 35 105 60 C 105 85 85 105 60 105 C 35 105 15 85 15 60 C 15 35 35 15 60 15 Z',
    secondaryPaths: [],
  },
  fill: {
    mode: 'linear',
    solidColor: '#ea580c',
    linearAngle: 135,
    radialFocalX: 50,
    radialFocalY: 50,
    radialRadius: 60,
    stops: [
      { id: 'stop-1', offset: 0, color: '#f97316', opacity: 1 },
      { id: 'stop-2', offset: 55, color: '#ea580c', opacity: 1 },
      { id: 'stop-3', offset: 100, color: '#9a3412', opacity: 1 },
    ],
  },
  stroke: {
    color: '#7c2d12',
    width: 1.5,
    linecap: 'round',
    dasharray: '',
    dropShadow: {
      enabled: true,
      blurRadius: 4,
      offsetX: 0,
      offsetY: 4,
      opacity: 0.25,
      color: '#18181b',
    },
  },
  motionMode: 'css',
  cssAnimation: {
    preset: 'gentle-float',
    duration: 3.5,
    amplitude: 8,
    easing: 'ease-in-out',
    transformOrigin: '50% 50%',
    direction: 'normal',
    loop: true,
  },
  physics: {
    particleCount: 18,
    gravity: 65,
    airDensity: 0.45,
    windSpeed: 28,
    gustTurbulence: 0.5,
    flutterTorque: 1.2,
    cursorRadius: 110,
    cursorForce: 1.4,
  },
  viewport: {
    viewBoxWidth: 120,
    viewBoxHeight: 120,
    showGrid: false,
    zoom: 1,
    surface: 'checkerboard',
    editNodes: false,
  },
  optimizer: {
    precision: 2,
    pruneDefs: true,
    minified: false,
  },
};

export const PRESETS: Record<PresetId, Partial<StudioState>> = {
  'autumn-leaf': {
    ...DEFAULT_STUDIO_STATE,
  },
  'organic-blob': {
    projectName: 'Organic Blob',
    shapeType: 'blob',
    blob: {
      pointCount: 8,
      seed: 17,
      randomness: 0.42,
      smoothness: 0.85,
    },
    fill: {
      mode: 'radial',
      solidColor: '#6366f1',
      linearAngle: 120,
      radialFocalX: 35,
      radialFocalY: 35,
      radialRadius: 70,
      stops: [
        { id: 'stop-1', offset: 0, color: '#a5b4fc', opacity: 1 },
        { id: 'stop-2', offset: 60, color: '#6366f1', opacity: 1 },
        { id: 'stop-3', offset: 100, color: '#312e81', opacity: 1 },
      ],
    },
    stroke: {
      ...DEFAULT_STUDIO_STATE.stroke,
      color: '#4338ca',
      width: 0,
    },
    motionMode: 'css',
    cssAnimation: {
      ...DEFAULT_STUDIO_STATE.cssAnimation,
      preset: 'pulse-breathe',
      duration: 4,
      amplitude: 10,
    },
  },
  'layered-wave': {
    projectName: 'Layered Wave',
    shapeType: 'wave',
    wave: {
      waveCount: 3,
      amplitude: 12,
      frequency: 2,
      phaseShift: 0.6,
      stackOffset: 18,
    },
    fill: {
      mode: 'linear',
      solidColor: '#0ea5e9',
      linearAngle: 180,
      radialFocalX: 50,
      radialFocalY: 50,
      radialRadius: 60,
      stops: [
        { id: 'stop-1', offset: 0, color: '#38bdf8', opacity: 0.9 },
        { id: 'stop-2', offset: 100, color: '#0284c7', opacity: 0.7 },
      ],
    },
    stroke: {
      ...DEFAULT_STUDIO_STATE.stroke,
      color: '#0369a1',
      width: 1,
    },
    motionMode: 'css',
    cssAnimation: {
      ...DEFAULT_STUDIO_STATE.cssAnimation,
      preset: 'gentle-float',
      duration: 4.5,
      amplitude: 6,
    },
  },
  'geometric-badge': {
    projectName: 'Geometric Badge',
    shapeType: 'polygon',
    polygon: {
      vertexCount: 8,
      isStar: true,
      innerRadiusRatio: 0.62,
      cornerRounding: 0.2,
    },
    fill: {
      mode: 'linear',
      solidColor: '#10b981',
      linearAngle: 45,
      radialFocalX: 50,
      radialFocalY: 50,
      radialRadius: 60,
      stops: [
        { id: 'stop-1', offset: 0, color: '#34d399', opacity: 1 },
        { id: 'stop-2', offset: 100, color: '#059669', opacity: 1 },
      ],
    },
    stroke: {
      ...DEFAULT_STUDIO_STATE.stroke,
      color: '#065f46',
      width: 1.5,
    },
    motionMode: 'css',
    cssAnimation: {
      ...DEFAULT_STUDIO_STATE.cssAnimation,
      preset: 'continuous-spin',
      duration: 8,
      easing: 'linear',
    },
  },
  'pulse-loader': {
    projectName: 'Pulse Loader',
    shapeType: 'polygon',
    polygon: {
      vertexCount: 6,
      isStar: false,
      innerRadiusRatio: 0.5,
      cornerRounding: 0.35,
    },
    fill: {
      mode: 'none',
      solidColor: '#6366f1',
      linearAngle: 90,
      radialFocalX: 50,
      radialFocalY: 50,
      radialRadius: 60,
      stops: [
        { id: 'stop-1', offset: 0, color: '#818cf8', opacity: 1 },
        { id: 'stop-2', offset: 100, color: '#4f46e5', opacity: 1 },
      ],
    },
    stroke: {
      ...DEFAULT_STUDIO_STATE.stroke,
      color: '#6366f1',
      width: 3,
      dasharray: '12 6',
      dropShadow: {
        ...DEFAULT_STUDIO_STATE.stroke.dropShadow,
        enabled: false,
      },
    },
    motionMode: 'css',
    cssAnimation: {
      ...DEFAULT_STUDIO_STATE.cssAnimation,
      preset: 'line-draw',
      duration: 2.4,
      easing: 'ease-in-out',
    },
  },
};

export type StudioAction =
  | { type: 'UPDATE'; updater: (prev: StudioState) => StudioState; recordHistory?: boolean }
  | { type: 'LOAD_PRESET'; presetId: PresetId }
  | { type: 'RESET_CANVAS' }
  | { type: 'UNDO' }
  | { type: 'REDO' };

function pushHistory(state: HistoryState, nextPresent: StudioState): HistoryState {
  const past = [...state.past, state.present].slice(-MAX_HISTORY);
  return {
    past,
    present: nextPresent,
    future: [],
  };
}

export function studioReducer(state: HistoryState, action: StudioAction): HistoryState {
  switch (action.type) {
    case 'UPDATE': {
      const nextPresent = action.updater(state.present);
      if (action.recordHistory === false) {
        return { ...state, present: nextPresent };
      }
      return pushHistory(state, nextPresent);
    }
    case 'LOAD_PRESET': {
      const preset = PRESETS[action.presetId];
      if (!preset) return state;
      const nextPresent: StudioState = {
        ...DEFAULT_STUDIO_STATE,
        ...preset,
        viewport: state.present.viewport,
        optimizer: state.present.optimizer,
      };
      return pushHistory(state, nextPresent);
    }
    case 'RESET_CANVAS': {
      return pushHistory(state, {
        ...DEFAULT_STUDIO_STATE,
        viewport: {
          ...DEFAULT_STUDIO_STATE.viewport,
          surface: state.present.viewport.surface,
        },
      });
    }
    case 'UNDO': {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      const newPast = state.past.slice(0, -1);
      return {
        past: newPast,
        present: previous,
        future: [state.present, ...state.future].slice(0, MAX_HISTORY),
      };
    }
    case 'REDO': {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      const newFuture = state.future.slice(1);
      return {
        past: [...state.past, state.present].slice(-MAX_HISTORY),
        present: next,
        future: newFuture,
      };
    }
    default:
      return state;
  }
}

export function getInitialHistoryState(): HistoryState {
  const fromHash =
    typeof window !== 'undefined' ? decodeStateFromHash(window.location.hash) : null;
  const fromStorage = fromHash ? null : loadStateFromStorage();
  const restored = fromHash ?? fromStorage;

  const present: StudioState = restored
    ? {
        ...DEFAULT_STUDIO_STATE,
        ...restored,
        leaf: { ...DEFAULT_STUDIO_STATE.leaf, ...(restored.leaf ?? {}) },
        blob: { ...DEFAULT_STUDIO_STATE.blob, ...(restored.blob ?? {}) },
        wave: { ...DEFAULT_STUDIO_STATE.wave, ...(restored.wave ?? {}) },
        polygon: { ...DEFAULT_STUDIO_STATE.polygon, ...(restored.polygon ?? {}) },
        custom: { ...DEFAULT_STUDIO_STATE.custom, ...(restored.custom ?? {}) },
        fill: { ...DEFAULT_STUDIO_STATE.fill, ...(restored.fill ?? {}) },
        stroke: {
          ...DEFAULT_STUDIO_STATE.stroke,
          ...(restored.stroke ?? {}),
          dropShadow: {
            ...DEFAULT_STUDIO_STATE.stroke.dropShadow,
            ...(restored.stroke?.dropShadow ?? {}),
          },
        },
        cssAnimation: {
          ...DEFAULT_STUDIO_STATE.cssAnimation,
          ...(restored.cssAnimation ?? {}),
        },
        physics: { ...DEFAULT_STUDIO_STATE.physics, ...(restored.physics ?? {}) },
        viewport: { ...DEFAULT_STUDIO_STATE.viewport, ...(restored.viewport ?? {}) },
        optimizer: { ...DEFAULT_STUDIO_STATE.optimizer, ...(restored.optimizer ?? {}) },
      }
    : DEFAULT_STUDIO_STATE;

  return {
    past: [],
    present,
    future: [],
  };
}
