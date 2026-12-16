import type { StudioState } from '../../types/studio';
import { serializeStudioSvg } from './svgSerializer';

/**
 * Generates a self-contained HTML + vanilla JS aerodynamic physics overlay bundle
 * configured with the user's exact slider values.
 */
export function generatePhysicsHtmlBundle(state: StudioState): string {
  const svgMarkup = serializeStudioSvg({
    ...state,
    motionMode: 'static',
  });
  const innerContent = svgMarkup
    .replace(/^<svg[^>]*>/, '')
    .replace(/<\/svg>$/, '');

  const { viewBoxWidth: w, viewBoxHeight: h } = state.viewport;
  const p = state.physics;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${state.projectName} — Physics Overlay</title>
  <style>
    html, body { margin: 0; padding: 0; min-height: 100vh; background: #0f172a; color: #f4f4f5; font-family: system-ui, sans-serif; }
    .vm-physics-layer {
      position: fixed; inset: 0; pointer-events: none; overflow: hidden;
      perspective: 900px; transform-style: preserve-3d; z-index: 50;
    }
    .vm-particle {
      position: absolute; left: 0; top: 0; width: 56px; height: 56px;
      will-change: transform; transform-style: preserve-3d;
    }
  </style>
</head>
<body>
  <svg width="0" height="0" style="position:absolute">
    <symbol id="vm-symbol" viewBox="0 0 ${w} ${h}">
      ${innerContent}
    </symbol>
  </svg>
  <div id="vm-layer" class="vm-physics-layer"></div>

  <script>
    (() => {
      const cfg = ${JSON.stringify(p)};
      const layer = document.getElementById('vm-layer');
      const particles = [];
      const cursor = { x: 0, y: 0, active: false };

      window.addEventListener('pointermove', (e) => {
        cursor.x = e.clientX; cursor.y = e.clientY; cursor.active = true;
      });
      window.addEventListener('pointerleave', () => { cursor.active = false; });

      for (let i = 0; i < cfg.particleCount; i++) {
        const el = document.createElement('div');
        el.className = 'vm-particle';
        el.innerHTML = '<svg width="56" height="56" viewBox="0 0 ${w} ${h}"><use href="#vm-symbol"/></svg>';
        layer.appendChild(el);
        particles.push({
          el,
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          vx: (Math.random() - 0.5) * 20,
          vy: 15 + Math.random() * 25,
          rx: Math.random() * 360, ry: Math.random() * 360, rz: Math.random() * 360,
          vrx: (Math.random() - 0.5) * 90, vry: (Math.random() - 0.5) * 90, vrz: (Math.random() - 0.5) * 60,
          scale: 0.45 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2
        });
      }

      let last = performance.now();
      function frame(now) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const t = now / 1000;
        const W = window.innerWidth, H = window.innerHeight;

        for (const pt of particles) {
          const gust = Math.sin(t * 1.3 + pt.phase) * 24 * cfg.gustTurbulence;
          const drag = cfg.airDensity * (0.35 + 0.65 * Math.abs(Math.cos(pt.rx * Math.PI / 180)));
          pt.vx += ((cfg.windSpeed + gust) - pt.vx) * drag * dt * 2.2;
          pt.vy += (cfg.gravity - pt.vy * drag * 1.4) * dt;

          if (cursor.active && cfg.cursorForce > 0) {
            const dx = pt.x - cursor.x, dy = pt.y - cursor.y;
            const d = Math.hypot(dx, dy);
            if (d > 1 && d < cfg.cursorRadius) {
              const f = (1 - d / cfg.cursorRadius) * cfg.cursorForce * 420;
              pt.vx += (dx / d) * f * dt;
              pt.vy += (dy / d) * f * dt;
            }
          }

          pt.x += pt.vx * dt; pt.y += pt.vy * dt;
          pt.rx += pt.vrx * cfg.flutterTorque * dt;
          pt.ry += pt.vry * cfg.flutterTorque * dt;
          pt.rz += (pt.vrz * cfg.flutterTorque + pt.vx * 0.5) * dt;

          if (pt.y > H + 50) { pt.y = -40; pt.x = Math.random() * W; }
          if (pt.x > W + 50) pt.x = -40;
          if (pt.x < -50) pt.x = W + 40;

          pt.el.style.transform = \`translate3d(\${pt.x}px,\${pt.y}px,0) scale(\${pt.scale}) rotateX(\${pt.rx}deg) rotateY(\${pt.ry}deg) rotateZ(\${pt.rz}deg)\`;
        }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    })();
  </script>
</body>
</html>`;
}
