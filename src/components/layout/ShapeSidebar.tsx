import { useRef } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Upload,
  Shapes,
  Palette,
  PenTool,
} from 'lucide-react';
import { parseSvgFileContent } from '../../engine/generators/shapeBuilder';
import type {
  FillMode,
  GradientStop,
  ShapeType,
  StrokeLinecap,
  StudioState,
} from '../../types/studio';
import { CustomSelect, type SelectOption } from '../ui/CustomSelect';
import { RangeSlider } from '../ui/RangeSlider';

const SHAPE_OPTIONS: SelectOption<ShapeType>[] = [
  { value: 'leaf', label: 'Botanical Leaf' },
  { value: 'blob', label: 'Organic Blob' },
  { value: 'wave', label: 'Layered Wave' },
  { value: 'polygon', label: 'Polygon / Star' },
  { value: 'custom', label: 'Custom Path / SVG' },
];

const FILL_OPTIONS: SelectOption<FillMode>[] = [
  { value: 'solid', label: 'Solid Color' },
  { value: 'linear', label: 'Linear Gradient' },
  { value: 'radial', label: 'Radial Gradient' },
  { value: 'none', label: 'None (Transparent)' },
];

const LINECAP_OPTIONS: SelectOption<StrokeLinecap>[] = [
  { value: 'round', label: 'Round' },
  { value: 'butt', label: 'Butt' },
  { value: 'square', label: 'Square' },
];

interface ShapeSidebarProps {
  state: StudioState;
  onUpdate: (updater: (prev: StudioState) => StudioState) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export function ShapeSidebar({ state, onUpdate, onNotify }: ShapeSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSvgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseSvgFileContent(text);
      if (parsed.paths.length === 0) {
        onNotify('No <path> elements found in SVG file', 'error');
        return;
      }
      onUpdate((prev) => ({
        ...prev,
        shapeType: 'custom',
        custom: {
          pathData: parsed.paths[0],
          secondaryPaths: parsed.paths.slice(1),
        },
        viewport: {
          ...prev.viewport,
          viewBoxWidth: parsed.viewBoxWidth ?? prev.viewport.viewBoxWidth,
          viewBoxHeight: parsed.viewBoxHeight ?? prev.viewport.viewBoxHeight,
        },
      }));
      onNotify(`Imported ${parsed.paths.length} path(s) from ${file.name}`);
    } catch {
      onNotify('Failed to read SVG file', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const addStop = () => {
    const newStop: GradientStop = {
      id: `stop-${Date.now()}`,
      offset: 50,
      color: '#818cf8',
      opacity: 1,
    };
    onUpdate((prev) => ({
      ...prev,
      fill: {
        ...prev.fill,
        stops: [...prev.fill.stops, newStop],
      },
    }));
  };

  const updateStop = (id: string, patch: Partial<GradientStop>) => {
    onUpdate((prev) => ({
      ...prev,
      fill: {
        ...prev.fill,
        stops: prev.fill.stops.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      },
    }));
  };

  const removeStop = (id: string) => {
    if (state.fill.stops.length <= 2) {
      onNotify('Gradients require at least 2 stops', 'error');
      return;
    }
    onUpdate((prev) => ({
      ...prev,
      fill: {
        ...prev.fill,
        stops: prev.fill.stops.filter((s) => s.id !== id),
      },
    }));
  };

  const moveStop = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= state.fill.stops.length) return;
    onUpdate((prev) => {
      const next = [...prev.fill.stops];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return {
        ...prev,
        fill: { ...prev.fill, stops: next },
      };
    });
  };

  return (
    <div className="space-y-5">
      {/* Shape Generator Section */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Shapes className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
          <h2 className="text-xs font-semibold uppercase tracking-wider">
            Shape Generator
          </h2>
        </div>

        <CustomSelect<ShapeType>
          value={state.shapeType}
          options={SHAPE_OPTIONS}
          onChange={(shapeType) =>
            onUpdate((prev) => ({ ...prev, shapeType }))
          }
          ariaLabel="Shape generator type"
        />

        {state.shapeType === 'leaf' && (
          <div className="space-y-3 pt-1">
            <RangeSlider
              label="Lobe Count"
              value={state.leaf.lobeCount}
              min={1}
              max={9}
              step={1}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, leaf: { ...p.leaf, lobeCount: v } }))
              }
            />
            <RangeSlider
              label="Serration Depth"
              value={state.leaf.serrationDepth}
              min={0}
              max={1}
              step={0.05}
              onChange={(v) =>
                onUpdate((p) => ({
                  ...p,
                  leaf: { ...p.leaf, serrationDepth: v },
                }))
              }
            />
            <RangeSlider
              label="Symmetry Variance"
              value={state.leaf.symmetryVariance}
              min={0}
              max={1}
              step={0.05}
              onChange={(v) =>
                onUpdate((p) => ({
                  ...p,
                  leaf: { ...p.leaf, symmetryVariance: v },
                }))
              }
            />
            <RangeSlider
              label="Stem Curvature"
              value={state.leaf.stemCurvature}
              min={-1}
              max={1}
              step={0.05}
              onChange={(v) =>
                onUpdate((p) => ({
                  ...p,
                  leaf: { ...p.leaf, stemCurvature: v },
                }))
              }
            />
            <label className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-secondary)' }}>Show Veins</span>
              <input
                type="checkbox"
                checked={state.leaf.showVeins}
                onChange={(e) =>
                  onUpdate((p) => ({
                    ...p,
                    leaf: { ...p.leaf, showVeins: e.target.checked },
                  }))
                }
                className="h-4 w-4 accent-indigo-600"
              />
            </label>
            {state.leaf.showVeins && (
              <RangeSlider
                label="Vein Opacity"
                value={state.leaf.veinOpacity}
                min={0.1}
                max={1}
                step={0.05}
                onChange={(v) =>
                  onUpdate((p) => ({
                    ...p,
                    leaf: { ...p.leaf, veinOpacity: v },
                  }))
                }
              />
            )}
          </div>
        )}

        {state.shapeType === 'blob' && (
          <div className="space-y-3 pt-1">
            <RangeSlider
              label="Point Count"
              value={state.blob.pointCount}
              min={3}
              max={16}
              step={1}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, blob: { ...p.blob, pointCount: v } }))
              }
            />
            <RangeSlider
              label="Organic Seed"
              value={state.blob.seed}
              min={1}
              max={100}
              step={1}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, blob: { ...p.blob, seed: v } }))
              }
            />
            <RangeSlider
              label="Randomness"
              value={state.blob.randomness}
              min={0}
              max={1}
              step={0.05}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, blob: { ...p.blob, randomness: v } }))
              }
            />
            <RangeSlider
              label="Smoothness"
              value={state.blob.smoothness}
              min={0.1}
              max={1}
              step={0.05}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, blob: { ...p.blob, smoothness: v } }))
              }
            />
          </div>
        )}

        {state.shapeType === 'wave' && (
          <div className="space-y-3 pt-1">
            <RangeSlider
              label="Wave Layers"
              value={state.wave.waveCount}
              min={1}
              max={6}
              step={1}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, wave: { ...p.wave, waveCount: v } }))
              }
            />
            <RangeSlider
              label="Amplitude"
              value={state.wave.amplitude}
              min={2}
              max={35}
              step={1}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, wave: { ...p.wave, amplitude: v } }))
              }
            />
            <RangeSlider
              label="Frequency"
              value={state.wave.frequency}
              min={0.5}
              max={5}
              step={0.25}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, wave: { ...p.wave, frequency: v } }))
              }
            />
            <RangeSlider
              label="Phase Shift"
              value={state.wave.phaseShift}
              min={0}
              max={6.28}
              step={0.1}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, wave: { ...p.wave, phaseShift: v } }))
              }
            />
            <RangeSlider
              label="Stack Offset"
              value={state.wave.stackOffset}
              min={4}
              max={30}
              step={1}
              onChange={(v) =>
                onUpdate((p) => ({ ...p, wave: { ...p.wave, stackOffset: v } }))
              }
            />
          </div>
        )}

        {state.shapeType === 'polygon' && (
          <div className="space-y-3 pt-1">
            <RangeSlider
              label="Vertex Count"
              value={state.polygon.vertexCount}
              min={3}
              max={20}
              step={1}
              onChange={(v) =>
                onUpdate((p) => ({
                  ...p,
                  polygon: { ...p.polygon, vertexCount: v },
                }))
              }
            />
            <label className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-secondary)' }}>Star Mode</span>
              <input
                type="checkbox"
                checked={state.polygon.isStar}
                onChange={(e) =>
                  onUpdate((p) => ({
                    ...p,
                    polygon: { ...p.polygon, isStar: e.target.checked },
                  }))
                }
                className="h-4 w-4 accent-indigo-600"
              />
            </label>
            {state.polygon.isStar && (
              <RangeSlider
                label="Inner Radius Ratio"
                value={state.polygon.innerRadiusRatio}
                min={0.2}
                max={0.9}
                step={0.05}
                onChange={(v) =>
                  onUpdate((p) => ({
                    ...p,
                    polygon: { ...p.polygon, innerRadiusRatio: v },
                  }))
                }
              />
            )}
            <RangeSlider
              label="Corner Rounding"
              value={state.polygon.cornerRounding}
              min={0}
              max={0.45}
              step={0.02}
              onChange={(v) =>
                onUpdate((p) => ({
                  ...p,
                  polygon: { ...p.polygon, cornerRounding: v },
                }))
              }
            />
          </div>
        )}

        {state.shapeType === 'custom' && (
          <div className="space-y-2.5 pt-1">
            <textarea
              rows={4}
              value={state.custom.pathData}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  custom: { ...p.custom, pathData: e.target.value },
                }))
              }
              placeholder="Paste SVG <path d='...'> data"
              className="w-full rounded-lg border p-2 font-mono text-[11px] focus:outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept=".svg,image/svg+xml"
              onChange={handleSvgUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Upload className="h-3.5 w-3.5" />
              Upload .svg File
            </button>
          </div>
        )}
      </section>

      <hr style={{ borderColor: 'var(--border-subtle)' }} />

      {/* Fill & Gradient Studio */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
          <h2 className="text-xs font-semibold uppercase tracking-wider">
            Fill & Gradient
          </h2>
        </div>

        <CustomSelect<FillMode>
          value={state.fill.mode}
          options={FILL_OPTIONS}
          onChange={(mode) =>
            onUpdate((p) => ({ ...p, fill: { ...p.fill, mode } }))
          }
          ariaLabel="Fill mode"
        />

        {state.fill.mode === 'solid' && (
          <label className="flex items-center justify-between text-xs">
            <span style={{ color: 'var(--text-secondary)' }}>Fill Color</span>
            <input
              type="color"
              value={state.fill.solidColor}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  fill: { ...p.fill, solidColor: e.target.value },
                }))
              }
              className="h-7 w-12 cursor-pointer rounded border bg-transparent"
              style={{ borderColor: 'var(--border-subtle)' }}
            />
          </label>
        )}

        {state.fill.mode === 'linear' && (
          <RangeSlider
            label="Gradient Angle"
            value={state.fill.linearAngle}
            min={0}
            max={360}
            step={5}
            unit="°"
            onChange={(v) =>
              onUpdate((p) => ({ ...p, fill: { ...p.fill, linearAngle: v } }))
            }
          />
        )}

        {state.fill.mode === 'radial' && (
          <div className="space-y-2.5">
            <RangeSlider
              label="Focal X"
              value={state.fill.radialFocalX}
              min={0}
              max={100}
              step={1}
              unit="%"
              onChange={(v) =>
                onUpdate((p) => ({
                  ...p,
                  fill: { ...p.fill, radialFocalX: v },
                }))
              }
            />
            <RangeSlider
              label="Focal Y"
              value={state.fill.radialFocalY}
              min={0}
              max={100}
              step={1}
              unit="%"
              onChange={(v) =>
                onUpdate((p) => ({
                  ...p,
                  fill: { ...p.fill, radialFocalY: v },
                }))
              }
            />
            <RangeSlider
              label="Radius"
              value={state.fill.radialRadius}
              min={10}
              max={100}
              step={1}
              unit="%"
              onChange={(v) =>
                onUpdate((p) => ({
                  ...p,
                  fill: { ...p.fill, radialRadius: v },
                }))
              }
            />
          </div>
        )}

        {(state.fill.mode === 'linear' || state.fill.mode === 'radial') && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                Gradient Stops
              </span>
              <button
                type="button"
                onClick={addStop}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                }}
              >
                <Plus className="h-3 w-3" />
                Add
              </button>
            </div>

            <div className="space-y-2">
              {state.fill.stops.map((stop, idx) => (
                <div
                  key={stop.id}
                  className="rounded-lg border p-2 space-y-1.5"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="color"
                      value={stop.color}
                      onChange={(e) => updateStop(stop.id, { color: e.target.value })}
                      className="h-6 w-8 cursor-pointer rounded border bg-transparent"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    />
                    <span className="font-mono text-[11px]">
                      {stop.offset}% · {Math.round(stop.opacity * 100)}%
                    </span>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => moveStop(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move stop up"
                        className="p-1 opacity-70 hover:opacity-100 disabled:opacity-25"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStop(idx, 1)}
                        disabled={idx === state.fill.stops.length - 1}
                        aria-label="Move stop down"
                        className="p-1 opacity-70 hover:opacity-100 disabled:opacity-25"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeStop(stop.id)}
                        aria-label="Remove stop"
                        className="p-1 opacity-70 hover:opacity-100"
                        style={{ color: 'var(--danger)' }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={stop.offset}
                      onChange={(e) =>
                        updateStop(stop.id, { offset: Number(e.target.value) })
                      }
                      aria-label="Stop offset"
                      className="h-1 w-full accent-indigo-600"
                    />
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={stop.opacity}
                      onChange={(e) =>
                        updateStop(stop.id, { opacity: Number(e.target.value) })
                      }
                      aria-label="Stop opacity"
                      className="h-1 w-full accent-indigo-600"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <hr style={{ borderColor: 'var(--border-subtle)' }} />

      {/* Stroke & Drop Shadow */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <PenTool className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
          <h2 className="text-xs font-semibold uppercase tracking-wider">
            Stroke & Shadow
          </h2>
        </div>

        <label className="flex items-center justify-between text-xs">
          <span style={{ color: 'var(--text-secondary)' }}>Stroke Color</span>
          <input
            type="color"
            value={state.stroke.color}
            onChange={(e) =>
              onUpdate((p) => ({
                ...p,
                stroke: { ...p.stroke, color: e.target.value },
              }))
            }
            className="h-7 w-12 cursor-pointer rounded border bg-transparent"
            style={{ borderColor: 'var(--border-subtle)' }}
          />
        </label>

        <RangeSlider
          label="Stroke Width"
          value={state.stroke.width}
          min={0}
          max={10}
          step={0.5}
          unit="px"
          onChange={(v) =>
            onUpdate((p) => ({ ...p, stroke: { ...p.stroke, width: v } }))
          }
        />

        <div className="space-y-1">
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Line Cap
          </span>
          <CustomSelect<StrokeLinecap>
            value={state.stroke.linecap}
            options={LINECAP_OPTIONS}
            onChange={(linecap) =>
              onUpdate((p) => ({ ...p, stroke: { ...p.stroke, linecap } }))
            }
            ariaLabel="Stroke linecap"
          />
        </div>

        <div className="space-y-1">
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Dash Array
          </span>
          <input
            type="text"
            value={state.stroke.dasharray}
            onChange={(e) =>
              onUpdate((p) => ({
                ...p,
                stroke: { ...p.stroke, dasharray: e.target.value },
              }))
            }
            placeholder="e.g. 6 4"
            className="w-full rounded-lg border px-2.5 py-1.5 font-mono text-xs focus:outline-none focus:ring-2"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <label className="flex items-center justify-between text-xs pt-1">
          <span style={{ color: 'var(--text-secondary)' }}>Drop Shadow</span>
          <input
            type="checkbox"
            checked={state.stroke.dropShadow.enabled}
            onChange={(e) =>
              onUpdate((p) => ({
                ...p,
                stroke: {
                  ...p.stroke,
                  dropShadow: {
                    ...p.stroke.dropShadow,
                    enabled: e.target.checked,
                  },
                },
              }))
            }
            className="h-4 w-4 accent-indigo-600"
          />
        </label>

        {state.stroke.dropShadow.enabled && (
          <div className="space-y-2.5 pl-1">
            <RangeSlider
              label="Blur Radius"
              value={state.stroke.dropShadow.blurRadius}
              min={0}
              max={16}
              step={1}
              onChange={(v) =>
                onUpdate((p) => ({
                  ...p,
                  stroke: {
                    ...p.stroke,
                    dropShadow: { ...p.stroke.dropShadow, blurRadius: v },
                  },
                }))
              }
            />
            <RangeSlider
              label="Offset Y"
              value={state.stroke.dropShadow.offsetY}
              min={-12}
              max={16}
              step={1}
              onChange={(v) =>
                onUpdate((p) => ({
                  ...p,
                  stroke: {
                    ...p.stroke,
                    dropShadow: { ...p.stroke.dropShadow, offsetY: v },
                  },
                }))
              }
            />
            <RangeSlider
              label="Shadow Opacity"
              value={state.stroke.dropShadow.opacity}
              min={0.05}
              max={0.8}
              step={0.05}
              onChange={(v) =>
                onUpdate((p) => ({
                  ...p,
                  stroke: {
                    ...p.stroke,
                    dropShadow: { ...p.stroke.dropShadow, opacity: v },
                  },
                }))
              }
            />
          </div>
        )}
      </section>
    </div>
  );
}
