export type ShapeType = 'leaf' | 'blob' | 'wave' | 'polygon' | 'custom';

export interface LeafParams {
  lobeCount: number;
  serrationDepth: number;
  symmetryVariance: number;
  stemCurvature: number;
  showVeins: boolean;
  veinOpacity: number;
}

export interface BlobParams {
  pointCount: number;
  seed: number;
  randomness: number;
  smoothness: number;
}

export interface WaveParams {
  waveCount: number;
  amplitude: number;
  frequency: number;
  phaseShift: number;
  stackOffset: number;
}

export interface PolygonParams {
  vertexCount: number;
  isStar: boolean;
  innerRadiusRatio: number;
  cornerRounding: number;
}

export interface CustomPathParams {
  pathData: string;
  secondaryPaths: string[];
}

export type FillMode = 'solid' | 'linear' | 'radial' | 'none';

export interface GradientStop {
  id: string;
  offset: number; // 0 to 100
  color: string;
  opacity: number; // 0 to 1
}

export interface FillSettings {
  mode: FillMode;
  solidColor: string;
  linearAngle: number;
  radialFocalX: number; // 0 to 100
  radialFocalY: number; // 0 to 100
  radialRadius: number; // 10 to 100
  stops: GradientStop[];
}

export type StrokeLinecap = 'round' | 'butt' | 'square';

export interface DropShadowSettings {
  enabled: boolean;
  blurRadius: number;
  offsetX: number;
  offsetY: number;
  opacity: number;
  color: string;
}

export interface StrokeSettings {
  color: string;
  width: number;
  linecap: StrokeLinecap;
  dasharray: string;
  dropShadow: DropShadowSettings;
}

export type MotionMode = 'static' | 'css' | 'physics';

export type CssAnimationPreset =
  | 'gentle-float'
  | 'organic-sway'
  | 'pulse-breathe'
  | 'continuous-spin'
  | 'line-draw';

export type CssEasing = 'ease-in-out' | 'ease-in' | 'ease-out' | 'linear';

export interface CssAnimationSettings {
  preset: CssAnimationPreset;
  duration: number;
  amplitude: number;
  easing: CssEasing;
  transformOrigin: string;
  direction: 'normal' | 'reverse';
  loop: boolean;
}

export interface PhysicsSettings {
  particleCount: number;
  gravity: number;
  airDensity: number;
  windSpeed: number;
  gustTurbulence: number;
  flutterTorque: number;
  cursorRadius: number;
  cursorForce: number;
}

export type SurfaceType = 'checkerboard' | 'light' | 'charcoal' | 'hero';

export interface ViewportSettings {
  viewBoxWidth: number;
  viewBoxHeight: number;
  showGrid: boolean;
  zoom: number;
  surface: SurfaceType;
  editNodes: boolean;
}

export interface OptimizerSettings {
  precision: 1 | 2 | 3;
  pruneDefs: boolean;
  minified: boolean;
}

export type PresetId =
  | 'autumn-leaf'
  | 'organic-blob'
  | 'layered-wave'
  | 'geometric-badge'
  | 'pulse-loader';

export interface StudioState {
  projectName: string;
  shapeType: ShapeType;
  leaf: LeafParams;
  blob: BlobParams;
  wave: WaveParams;
  polygon: PolygonParams;
  custom: CustomPathParams;
  fill: FillSettings;
  stroke: StrokeSettings;
  motionMode: MotionMode;
  cssAnimation: CssAnimationSettings;
  physics: PhysicsSettings;
  viewport: ViewportSettings;
  optimizer: OptimizerSettings;
}

export interface HistoryState {
  past: StudioState[];
  present: StudioState;
  future: StudioState[];
}
