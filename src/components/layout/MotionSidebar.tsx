import { Wind, Sparkles, PauseCircle } from 'lucide-react';
import type {
  CssAnimationPreset,
  CssEasing,
  MotionMode,
  StudioState,
} from '../../types/studio';
import { CustomSelect, type SelectOption } from '../ui/CustomSelect';
import { RangeSlider } from '../ui/RangeSlider';

const PRESET_OPTIONS: SelectOption<CssAnimationPreset>[] = [
  { value: 'gentle-float', label: 'Gentle Float' },
  { value: 'organic-sway', label: 'Organic Sway' },
  { value: 'pulse-breathe', label: 'Pulse / Breathe' },
  { value: 'continuous-spin', label: 'Continuous Spin' },
  { value: 'line-draw', label: 'Line Draw (Stroke)' },
];

const EASING_OPTIONS: SelectOption<CssEasing>[] = [
  { value: 'ease-in-out', label: 'Ease In-Out' },
  { value: 'ease-in', label: 'Ease In' },
  { value: 'ease-out', label: 'Ease Out' },
  { value: 'linear', label: 'Linear' },
];

const ORIGIN_OPTIONS: SelectOption<string>[] = [
  { value: '50% 50%', label: 'Center (50% 50%)' },
  { value: '50% 95%', label: 'Stem Base (50% 95%)' },
  { value: '50% 5%', label: 'Top (50% 5%)' },
  { value: '0% 50%', label: 'Left (0% 50%)' },
  { value: '100% 50%', label: 'Right (100% 50%)' },
];

interface MotionSidebarProps {
  state: StudioState;
  onUpdate: (updater: (prev: StudioState) => StudioState) => void;
  onTriggerGust?: () => void;
}

export function MotionSidebar({
  state,
  onUpdate,
  onTriggerGust,
}: MotionSidebarProps) {
  const setMode = (motionMode: MotionMode) =>
    onUpdate((p) => ({ ...p, motionMode }));

  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider">
          Motion & Physics Engine
        </h2>

        <div
          className="grid grid-cols-3 gap-1 rounded-lg border p-1"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => setMode('static')}
            className="flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors"
            style={{
              backgroundColor:
                state.motionMode === 'static' ? 'var(--bg-panel)' : 'transparent',
              color:
                state.motionMode === 'static'
                  ? 'var(--accent-primary)'
                  : 'var(--text-muted)',
            }}
          >
            <PauseCircle className="h-3.5 w-3.5" />
            Static
          </button>
          <button
            type="button"
            onClick={() => setMode('css')}
            className="flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors"
            style={{
              backgroundColor:
                state.motionMode === 'css' ? 'var(--bg-panel)' : 'transparent',
              color:
                state.motionMode === 'css'
                  ? 'var(--accent-primary)'
                  : 'var(--text-muted)',
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            CSS
          </button>
          <button
            type="button"
            onClick={() => setMode('physics')}
            className="flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors"
            style={{
              backgroundColor:
                state.motionMode === 'physics' ? 'var(--bg-panel)' : 'transparent',
              color:
                state.motionMode === 'physics'
                  ? 'var(--accent-primary)'
                  : 'var(--text-muted)',
            }}
          >
            <Wind className="h-3.5 w-3.5" />
            Physics
          </button>
        </div>
      </section>

      {state.motionMode === 'static' && (
        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          Static mode renders a clean, zero-animation SVG. Switch to <strong>CSS</strong> for self-contained keyframe animations or <strong>Physics</strong> for a real-time aerodynamic particle field.
        </p>
      )}

      {state.motionMode === 'css' && (
        <section className="space-y-3">
          <div className="space-y-1">
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Animation Preset
            </span>
            <CustomSelect<CssAnimationPreset>
              value={state.cssAnimation.preset}
              options={PRESET_OPTIONS}
              onChange={(preset) =>
                onUpdate((p) => ({
                  ...p,
                  cssAnimation: { ...p.cssAnimation, preset },
                }))
              }
              ariaLabel="CSS animation preset"
            />
          </div>

          <RangeSlider
            label="Duration"
            value={state.cssAnimation.duration}
            min={0.5}
            max={12}
            step={0.25}
            unit="s"
            onChange={(duration) =>
              onUpdate((p) => ({
                ...p,
                cssAnimation: { ...p.cssAnimation, duration },
              }))
            }
          />

          {state.cssAnimation.preset !== 'continuous-spin' &&
            state.cssAnimation.preset !== 'line-draw' && (
              <RangeSlider
                label="Amplitude"
                value={state.cssAnimation.amplitude}
                min={1}
                max={24}
                step={1}
                onChange={(amplitude) =>
                  onUpdate((p) => ({
                    ...p,
                    cssAnimation: { ...p.cssAnimation, amplitude },
                  }))
                }
              />
            )}

          <div className="space-y-1">
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Easing
            </span>
            <CustomSelect<CssEasing>
              value={state.cssAnimation.easing}
              options={EASING_OPTIONS}
              onChange={(easing) =>
                onUpdate((p) => ({
                  ...p,
                  cssAnimation: { ...p.cssAnimation, easing },
                }))
              }
              ariaLabel="Animation easing"
            />
          </div>

          <div className="space-y-1">
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Transform Origin
            </span>
            <CustomSelect<string>
              value={state.cssAnimation.transformOrigin}
              options={ORIGIN_OPTIONS}
              onChange={(transformOrigin) =>
                onUpdate((p) => ({
                  ...p,
                  cssAnimation: { ...p.cssAnimation, transformOrigin },
                }))
              }
              ariaLabel="Transform origin"
            />
          </div>

          <label className="flex items-center justify-between text-xs pt-1">
            <span style={{ color: 'var(--text-secondary)' }}>Reverse Direction</span>
            <input
              type="checkbox"
              checked={state.cssAnimation.direction === 'reverse'}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  cssAnimation: {
                    ...p.cssAnimation,
                    direction: e.target.checked ? 'reverse' : 'normal',
                  },
                }))
              }
              className="h-4 w-4 accent-indigo-600"
            />
          </label>

          <label className="flex items-center justify-between text-xs">
            <span style={{ color: 'var(--text-secondary)' }}>Loop Infinitely</span>
            <input
              type="checkbox"
              checked={state.cssAnimation.loop}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  cssAnimation: { ...p.cssAnimation, loop: e.target.checked },
                }))
              }
              className="h-4 w-4 accent-indigo-600"
            />
          </label>
        </section>
      )}

      {state.motionMode === 'physics' && (
        <section className="space-y-3">
          <RangeSlider
            label="Particle Count"
            value={state.physics.particleCount}
            min={1}
            max={60}
            step={1}
            onChange={(particleCount) =>
              onUpdate((p) => ({ ...p, physics: { ...p.physics, particleCount } }))
            }
          />
          <RangeSlider
            label="Gravity"
            value={state.physics.gravity}
            min={0}
            max={200}
            step={5}
            unit=" px/s²"
            onChange={(gravity) =>
              onUpdate((p) => ({ ...p, physics: { ...p.physics, gravity } }))
            }
          />
          <RangeSlider
            label="Air Density / Drag"
            value={state.physics.airDensity}
            min={0.05}
            max={1}
            step={0.05}
            onChange={(airDensity) =>
              onUpdate((p) => ({ ...p, physics: { ...p.physics, airDensity } }))
            }
          />
          <RangeSlider
            label="Ambient Wind"
            value={state.physics.windSpeed}
            min={-80}
            max={80}
            step={2}
            onChange={(windSpeed) =>
              onUpdate((p) => ({ ...p, physics: { ...p.physics, windSpeed } }))
            }
          />
          <RangeSlider
            label="Gust Turbulence"
            value={state.physics.gustTurbulence}
            min={0}
            max={1.5}
            step={0.05}
            onChange={(gustTurbulence) =>
              onUpdate((p) => ({ ...p, physics: { ...p.physics, gustTurbulence } }))
            }
          />
          <RangeSlider
            label="3D Flutter Torque"
            value={state.physics.flutterTorque}
            min={0}
            max={3}
            step={0.1}
            onChange={(flutterTorque) =>
              onUpdate((p) => ({ ...p, physics: { ...p.physics, flutterTorque } }))
            }
          />
          <RangeSlider
            label="Cursor Wake Radius"
            value={state.physics.cursorRadius}
            min={30}
            max={240}
            step={10}
            unit="px"
            onChange={(cursorRadius) =>
              onUpdate((p) => ({ ...p, physics: { ...p.physics, cursorRadius } }))
            }
          />
          <RangeSlider
            label="Cursor Push Force"
            value={state.physics.cursorForce}
            min={0}
            max={3}
            step={0.1}
            onChange={(cursorForce) =>
              onUpdate((p) => ({ ...p, physics: { ...p.physics, cursorForce } }))
            }
          />

          {onTriggerGust && (
            <button
              type="button"
              onClick={onTriggerGust}
              className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              <Wind className="h-3.5 w-3.5" />
              Trigger Wind Gust
            </button>
          )}
        </section>
      )}
    </div>
  );
}
