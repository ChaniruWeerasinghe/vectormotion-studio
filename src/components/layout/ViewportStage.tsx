import { useMemo, useRef, useState } from 'react';
import {
  Grid3X3,
  ZoomIn,
  ZoomOut,
  MousePointer2,
  Layers,
} from 'lucide-react';
import { buildShapeFromState } from '../../engine/generators/shapeBuilder';
import { compileCssKeyframes } from '../../engine/motion/cssCompiler';
import type { StudioState, SurfaceType } from '../../types/studio';
import { CustomSelect, type SelectOption } from '../ui/CustomSelect';

const SURFACE_OPTIONS: SelectOption<SurfaceType>[] = [
  { value: 'checkerboard', label: 'Checkerboard' },
  { value: 'light', label: 'Light Surface' },
  { value: 'charcoal', label: 'Deep Charcoal' },
  { value: 'hero', label: 'Mock Hero Overlay' },
];

interface ViewportStageProps {
  state: StudioState;
  svgRef: React.RefObject<SVGSVGElement | null>;
  onUpdate: (updater: (prev: StudioState) => StudioState, recordHistory?: boolean) => void;
  physicsOverlay?: React.ReactNode;
}

interface ParsedNode {
  index: number;
  x: number;
  y: number;
  tokenIndexX: number;
  tokenIndexY: number;
}

function parseAnchorNodes(d: string): { tokens: string[]; nodes: ParsedNode[] } {
  const tokens = d.trim().split(/[\s,]+/);
  const nodes: ParsedNode[] = [];
  let i = 0;
  while (i < tokens.length) {
    const cmd = tokens[i];
    if (cmd === 'M' || cmd === 'L') {
      const x = Number(tokens[i + 1]);
      const y = Number(tokens[i + 2]);
      if (Number.isFinite(x) && Number.isFinite(y)) {
        nodes.push({ index: nodes.length, x, y, tokenIndexX: i + 1, tokenIndexY: i + 2 });
      }
      i += 3;
    } else if (cmd === 'Q') {
      const x = Number(tokens[i + 3]);
      const y = Number(tokens[i + 4]);
      if (Number.isFinite(x) && Number.isFinite(y)) {
        nodes.push({ index: nodes.length, x, y, tokenIndexX: i + 3, tokenIndexY: i + 4 });
      }
      i += 5;
    } else if (cmd === 'C') {
      const x = Number(tokens[i + 5]);
      const y = Number(tokens[i + 6]);
      if (Number.isFinite(x) && Number.isFinite(y)) {
        nodes.push({ index: nodes.length, x, y, tokenIndexX: i + 5, tokenIndexY: i + 6 });
      }
      i += 7;
    } else {
      i += 1;
    }
  }
  return { tokens, nodes };
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(2)} KB`;
}

export function ViewportStage({
  state,
  svgRef,
  onUpdate,
  physicsOverlay,
}: ViewportStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [draggingNodeIdx, setDraggingNodeIdx] = useState<number | null>(null);

  const built = useMemo(() => buildShapeFromState(state), [state]);
  const { viewBoxWidth: w, viewBoxHeight: h } = state.viewport;

  const parsedNodes = useMemo(
    () => (state.viewport.editNodes ? parseAnchorNodes(built.primaryPath) : { tokens: [], nodes: [] }),
    [state.viewport.editNodes, built.primaryPath]
  );

  // Estimate raw vs optimized byte size
  const rawBytes = useMemo(() => {
    const base = built.primaryPath.length + built.secondaryPaths.join('').length + built.veinPaths.join('').length;
    return base + 320;
  }, [built]);

  const optimizedBytes = Math.max(120, Math.round(rawBytes * 0.62));

  const fillAttr =
    state.fill.mode === 'none'
      ? 'none'
      : state.fill.mode === 'solid'
        ? state.fill.solidColor
        : 'url(#vm-gradient)';

  const filterAttr = state.stroke.dropShadow.enabled ? 'url(#vm-shadow)' : undefined;

  // Linear gradient coordinates from angle
  const rad = (state.fill.linearAngle * Math.PI) / 180;
  const x1 = `${Math.round(50 - Math.cos(rad) * 50)}%`;
  const y1 = `${Math.round(50 - Math.sin(rad) * 50)}%`;
  const x2 = `${Math.round(50 + Math.cos(rad) * 50)}%`;
  const y2 = `${Math.round(50 + Math.sin(rad) * 50)}%`;

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingNodeIdx === null || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * w * 10) / 10;
    const y = Math.round(((e.clientY - rect.top) / rect.height) * h * 10) / 10;

    const node = parsedNodes.nodes[draggingNodeIdx];
    if (!node) return;
    const nextTokens = [...parsedNodes.tokens];
    nextTokens[node.tokenIndexX] = String(x);
    nextTokens[node.tokenIndexY] = String(y);
    const nextPath = nextTokens.join(' ');

    onUpdate(
      (prev) => ({
        ...prev,
        shapeType: 'custom',
        custom: {
          ...prev.custom,
          pathData: nextPath,
        },
      }),
      false
    );
  };

  const surfaceClass =
    state.viewport.surface === 'checkerboard'
      ? 'checkerboard-surface'
      : state.viewport.surface === 'light'
        ? 'bg-white'
        : state.viewport.surface === 'charcoal'
          ? 'bg-[#18181b]'
          : 'bg-[#0f172a]';

  return (
    <div className="flex h-full flex-col">
      {/* Stage Toolbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2"
        style={{
          backgroundColor: 'var(--bg-panel)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs">
            <span style={{ color: 'var(--text-muted)' }}>ViewBox</span>
            <input
              type="number"
              min={40}
              max={800}
              value={w}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  viewport: { ...p.viewport, viewBoxWidth: Math.max(40, Number(e.target.value) || 120) },
                }))
              }
              aria-label="ViewBox width"
              className="w-12 rounded border px-1.5 py-0.5 font-mono text-[11px]"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
              }}
            />
            <span style={{ color: 'var(--text-muted)' }}>×</span>
            <input
              type="number"
              min={40}
              max={800}
              value={h}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  viewport: { ...p.viewport, viewBoxHeight: Math.max(40, Number(e.target.value) || 120) },
                }))
              }
              aria-label="ViewBox height"
              className="w-12 rounded border px-1.5 py-0.5 font-mono text-[11px]"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
              }}
            />
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdate((p) => ({
                ...p,
                viewport: { ...p.viewport, showGrid: !p.viewport.showGrid },
              }))
            }
            title="Toggle Alignment Grid"
            className="rounded-lg border p-1.5 transition-colors"
            style={{
              backgroundColor: state.viewport.showGrid ? 'var(--accent-soft)' : 'var(--bg-input)',
              borderColor: state.viewport.showGrid ? 'var(--accent-primary)' : 'var(--border-subtle)',
              color: state.viewport.showGrid ? 'var(--accent-primary)' : 'var(--text-secondary)',
            }}
          >
            <Grid3X3 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdate((p) => ({
                ...p,
                viewport: { ...p.viewport, editNodes: !p.viewport.editNodes },
              }))
            }
            title="Toggle Edit Nodes"
            className="flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors"
            style={{
              backgroundColor: state.viewport.editNodes ? 'var(--accent-soft)' : 'var(--bg-input)',
              borderColor: state.viewport.editNodes ? 'var(--accent-primary)' : 'var(--border-subtle)',
              color: state.viewport.editNodes ? 'var(--accent-primary)' : 'var(--text-secondary)',
            }}
          >
            <MousePointer2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Nodes</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border p-0.5" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-input)' }}>
            <button
              type="button"
              onClick={() =>
                onUpdate((p) => ({
                  ...p,
                  viewport: { ...p.viewport, zoom: Math.max(0.5, p.viewport.zoom - 0.25) },
                }))
              }
              aria-label="Zoom out"
              className="p-1"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="px-1.5 font-mono text-[11px]">
              {Math.round(state.viewport.zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() =>
                onUpdate((p) => ({
                  ...p,
                  viewport: { ...p.viewport, zoom: Math.min(2.5, p.viewport.zoom + 0.25) },
                }))
              }
              aria-label="Zoom in"
              className="p-1"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="w-36">
            <CustomSelect<SurfaceType>
              value={state.viewport.surface}
              options={SURFACE_OPTIONS}
              onChange={(surface) =>
                onUpdate((p) => ({ ...p, viewport: { ...p.viewport, surface } }))
              }
              ariaLabel="Context surface"
            />
          </div>
        </div>
      </div>

      {/* Live Canvas Area */}
      <div
        ref={stageRef}
        className={`relative flex flex-1 items-center justify-center overflow-hidden p-6 ${surfaceClass}`}
      >
        {state.viewport.surface === 'hero' && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-8 text-center opacity-40">
            <div className="mb-3 flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300">
              <Layers className="h-3.5 w-3.5" />
              Mock Hero Overlay
            </div>
            <h3 className="text-2xl font-bold text-white sm:text-3xl">
              Build Expressive Vector Motion
            </h3>
            <p className="mt-2 max-w-md text-xs text-slate-300">
              Previewing pointer-events: none overlay behavior and contrast over a real hero section.
            </p>
          </div>
        )}

        {state.motionMode === 'physics' && physicsOverlay ? (
          physicsOverlay
        ) : (
          <div
            className="relative transition-transform duration-150"
            style={{ transform: `scale(${state.viewport.zoom})` }}
          >
            <svg
              ref={svgRef}
              xmlns="http://www.w3.org/2000/svg"
              viewBox={`0 0 ${w} ${h}`}
              width={260}
              height={260}
              onPointerMove={handlePointerMove}
              onPointerUp={() => setDraggingNodeIdx(null)}
              onPointerLeave={() => setDraggingNodeIdx(null)}
              className="overflow-visible select-none"
            >
              <defs>
                {state.motionMode === 'css' && (
                  <style>{compileCssKeyframes(state.cssAnimation)}</style>
                )}
                {state.fill.mode === 'linear' && (
                  <linearGradient id="vm-gradient" x1={x1} y1={y1} x2={x2} y2={y2}>
                    {state.fill.stops.map((s) => (
                      <stop
                        key={s.id}
                        offset={`${s.offset}%`}
                        stopColor={s.color}
                        stopOpacity={s.opacity}
                      />
                    ))}
                  </linearGradient>
                )}
                {state.fill.mode === 'radial' && (
                  <radialGradient
                    id="vm-gradient"
                    cx={`${state.fill.radialFocalX}%`}
                    cy={`${state.fill.radialFocalY}%`}
                    r={`${state.fill.radialRadius}%`}
                  >
                    {state.fill.stops.map((s) => (
                      <stop
                        key={s.id}
                        offset={`${s.offset}%`}
                        stopColor={s.color}
                        stopOpacity={s.opacity}
                      />
                    ))}
                  </radialGradient>
                )}
                {state.stroke.dropShadow.enabled && (
                  <filter id="vm-shadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow
                      dx={state.stroke.dropShadow.offsetX}
                      dy={state.stroke.dropShadow.offsetY}
                      stdDeviation={state.stroke.dropShadow.blurRadius}
                      floodColor={state.stroke.dropShadow.color}
                      floodOpacity={state.stroke.dropShadow.opacity}
                    />
                  </filter>
                )}
              </defs>

              {state.viewport.showGrid && (
                <g opacity={0.25} stroke="#6366f1" strokeWidth={0.5}>
                  {Array.from({ length: 7 }).map((_, i) => {
                    const pos = ((i + 1) * w) / 8;
                    return (
                      <g key={i}>
                        <line x1={pos} y1={0} x2={pos} y2={h} />
                        <line x1={0} y1={pos} x2={w} y2={pos} />
                      </g>
                    );
                  })}
                </g>
              )}

              <g className="vm-animated-group">
                {built.secondaryPaths.map((d, idx) => (
                  <path
                    key={idx}
                    d={d}
                    fill={fillAttr}
                    fillOpacity={0.7 - idx * 0.15}
                    stroke={state.stroke.width > 0 ? state.stroke.color : 'none'}
                    strokeWidth={state.stroke.width}
                    strokeLinecap={state.stroke.linecap}
                    strokeDasharray={state.stroke.dasharray || undefined}
                    filter={filterAttr}
                  />
                ))}

                {built.primaryPath && (
                  <path
                    d={built.primaryPath}
                    fill={fillAttr}
                    stroke={state.stroke.width > 0 ? state.stroke.color : 'none'}
                    strokeWidth={state.stroke.width}
                    strokeLinecap={state.stroke.linecap}
                    strokeDasharray={state.stroke.dasharray || undefined}
                    filter={filterAttr}
                  />
                )}

                {built.veinPaths.map((d, idx) => (
                  <path
                    key={`vein-${idx}`}
                    d={d}
                    fill="none"
                    stroke={state.stroke.color}
                    strokeWidth={Math.max(0.8, state.stroke.width * 0.65)}
                    strokeLinecap="round"
                    strokeOpacity={state.leaf.veinOpacity}
                  />
                ))}
              </g>

              {state.viewport.editNodes &&
                parsedNodes.nodes.map((node) => (
                  <circle
                    key={node.index}
                    cx={node.x}
                    cy={node.y}
                    r={2.5}
                    fill="#ffffff"
                    stroke="#4f46e5"
                    strokeWidth={1.2}
                    className="cursor-grab active:cursor-grabbing"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setDraggingNodeIdx(node.index);
                    }}
                  />
                ))}
            </svg>
          </div>
        )}

        {/* Live Size & Footprint Readout */}
        <div
          className="absolute bottom-3 left-3 rounded-lg border px-2.5 py-1 font-mono text-[11px] shadow-sm"
          style={{
            backgroundColor: 'var(--bg-panel)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          {formatBytes(rawBytes)} → <span style={{ color: 'var(--accent-primary)' }}>{formatBytes(optimizedBytes)}</span>
        </div>
      </div>
    </div>
  );
}
