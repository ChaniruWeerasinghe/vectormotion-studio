import { useEffect, useMemo, useRef } from 'react';
import { buildShapeFromState } from '../../engine/generators/shapeBuilder';
import {
  createParticle,
  stepParticles,
  type ParticleState,
} from '../../engine/physics/aerodynamicEngine';
import type { StudioState } from '../../types/studio';

interface PhysicsStageOverlayProps {
  state: StudioState;
  gustSignal: number;
}

export function PhysicsStageOverlay({ state, gustSignal }: PhysicsStageOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const particlesRef = useRef<ParticleState[]>([]);
  const cursorRef = useRef({ x: 0, y: 0, active: false });
  const gustImpulseRef = useRef({ vx: 0, vy: 0 });
  const settingsRef = useRef(state.physics);
  settingsRef.current = state.physics;

  const built = useMemo(() => buildShapeFromState(state), [state]);
  const { viewBoxWidth: w, viewBoxHeight: h } = state.viewport;

  // Trigger wind gust when gustSignal increments
  useEffect(() => {
    if (gustSignal > 0) {
      gustImpulseRef.current = {
        vx: (Math.random() > 0.3 ? 1 : -1) * 160,
        vy: -55,
      };
    }
  }, [gustSignal]);

  // Sync particle count
  useEffect(() => {
    const rect = containerRef.current?.getBoundingClientRect();
    const bw = rect?.width || 600;
    const bh = rect?.height || 400;
    const target = state.physics.particleCount;
    const current = particlesRef.current;

    if (current.length < target) {
      for (let i = current.length; i < target; i += 1) {
        current.push(createParticle(bw, bh, true));
      }
    } else if (current.length > target) {
      particlesRef.current = current.slice(0, target);
    }
  }, [state.physics.particleCount]);

  // Animation loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const rect = containerRef.current?.getBoundingClientRect();
      const bw = rect?.width || 600;
      const bh = rect?.height || 400;

      // Decay gust impulse
      gustImpulseRef.current.vx *= Math.pow(0.15, dt);
      gustImpulseRef.current.vy *= Math.pow(0.15, dt);

      stepParticles(
        particlesRef.current,
        settingsRef.current,
        { width: bw, height: bh },
        cursorRef.current,
        gustImpulseRef.current,
        dt,
        now / 1000
      );

      for (let i = 0; i < particlesRef.current.length; i += 1) {
        const el = itemRefs.current[i];
        const p = particlesRef.current[i];
        if (el && p) {
          el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) scale(${p.scale}) rotateX(${p.rx}deg) rotateY(${p.ry}deg) rotateZ(${p.rz}deg)`;
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const fillAttr =
    state.fill.mode === 'none'
      ? 'none'
      : state.fill.mode === 'solid'
        ? state.fill.solidColor
        : 'url(#vm-physics-grad)';

  const rad = (state.fill.linearAngle * Math.PI) / 180;
  const x1 = `${Math.round(50 - Math.cos(rad) * 50)}%`;
  const y1 = `${Math.round(50 - Math.sin(rad) * 50)}%`;
  const x2 = `${Math.round(50 + Math.cos(rad) * 50)}%`;
  const y2 = `${Math.round(50 + Math.sin(rad) * 50)}%`;

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        cursorRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        };
      }}
      onPointerLeave={() => {
        cursorRef.current.active = false;
      }}
      className="absolute inset-0 overflow-hidden"
      style={{ perspective: '900px', transformStyle: 'preserve-3d' }}
    >
      {/* Hidden reusable SVG symbol */}
      <svg width="0" height="0" className="absolute">
        <defs>
          {state.fill.mode === 'linear' && (
            <linearGradient id="vm-physics-grad" x1={x1} y1={y1} x2={x2} y2={y2}>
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
              id="vm-physics-grad"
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
          <symbol id="vm-particle-symbol" viewBox={`0 0 ${w} ${h}`}>
            {built.secondaryPaths.map((d, idx) => (
              <path
                key={idx}
                d={d}
                fill={fillAttr}
                fillOpacity={0.7 - idx * 0.15}
                stroke={state.stroke.width > 0 ? state.stroke.color : 'none'}
                strokeWidth={state.stroke.width}
                strokeLinecap={state.stroke.linecap}
              />
            ))}
            {built.primaryPath && (
              <path
                d={built.primaryPath}
                fill={fillAttr}
                stroke={state.stroke.width > 0 ? state.stroke.color : 'none'}
                strokeWidth={state.stroke.width}
                strokeLinecap={state.stroke.linecap}
              />
            )}
            {built.veinPaths.map((d, idx) => (
              <path
                key={`v-${idx}`}
                d={d}
                fill="none"
                stroke={state.stroke.color}
                strokeWidth={Math.max(0.8, state.stroke.width * 0.65)}
                strokeLinecap="round"
                strokeOpacity={state.leaf.veinOpacity}
              />
            ))}
          </symbol>
        </defs>
      </svg>

      {Array.from({ length: state.physics.particleCount }).map((_, idx) => (
        <div
          key={idx}
          ref={(el) => {
            itemRefs.current[idx] = el;
          }}
          className="pointer-events-none absolute left-0 top-0 will-change-transform"
          style={{ width: 56, height: 56, transformStyle: 'preserve-3d' }}
        >
          <svg width="56" height="56" viewBox={`0 0 ${w} ${h}`}>
            <use href="#vm-particle-symbol" />
          </svg>
        </div>
      ))}
    </div>
  );
}
