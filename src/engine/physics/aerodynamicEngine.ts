import type { PhysicsSettings } from '../../types/studio';

export interface ParticleState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  scale: number;
  phase: number;
}

export function createParticle(width: number, height: number, randomY = false): ParticleState {
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -40 - Math.random() * 80,
    vx: (Math.random() - 0.5) * 20,
    vy: 15 + Math.random() * 25,
    rx: Math.random() * 360,
    ry: Math.random() * 360,
    rz: Math.random() * 360,
    vrx: (Math.random() - 0.5) * 90,
    vry: (Math.random() - 0.5) * 90,
    vrz: (Math.random() - 0.5) * 60,
    scale: 0.45 + Math.random() * 0.55,
    phase: Math.random() * Math.PI * 2,
  };
}

export function stepParticles(
  particles: ParticleState[],
  settings: PhysicsSettings,
  bounds: { width: number; height: number },
  cursor: { x: number; y: number; active: boolean },
  gustImpulse: { vx: number; vy: number },
  dt: number,
  time: number
): void {
  const {
    gravity,
    airDensity,
    windSpeed,
    gustTurbulence,
    flutterTorque,
    cursorRadius,
    cursorForce,
  } = settings;

  for (let i = 0; i < particles.length; i += 1) {
    const p = particles[i];

    // Harmonic wind gust
    const gust =
      Math.sin(time * 1.3 + p.phase) * 24 * gustTurbulence +
      Math.cos(time * 0.7 + p.y * 0.01) * 16 * gustTurbulence;

    const targetWindX = windSpeed + gust + gustImpulse.vx;

    // Orientation-dependent cross-sectional drag
    const tiltFactor = 0.35 + 0.65 * Math.abs(Math.cos((p.rx * Math.PI) / 180));
    const drag = airDensity * tiltFactor;

    p.vx += (targetWindX - p.vx) * drag * dt * 2.2;
    p.vy += (gravity - p.vy * drag * 1.4 + gustImpulse.vy) * dt;

    // Cursor air-wake interaction
    if (cursor.active && cursorForce > 0) {
      const dx = p.x - cursor.x;
      const dy = p.y - cursor.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1 && dist < cursorRadius) {
        const strength = (1 - dist / cursorRadius) * cursorForce * 420;
        p.vx += (dx / dist) * strength * dt;
        p.vy += (dy / dist) * strength * dt;
      }
    }

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Coupled 3D flutter torque driven by horizontal glide speed
    const glide = Math.abs(p.vx) * 0.04 * flutterTorque;
    p.rx += (p.vrx * flutterTorque + glide * 25) * dt;
    p.ry += (p.vry * flutterTorque + glide * 18) * dt;
    p.rz += (p.vrz * flutterTorque + p.vx * 0.5) * dt;

    // Wrap around bounds
    if (p.y > bounds.height + 50) {
      p.y = -40;
      p.x = Math.random() * bounds.width;
      p.vy = 15 + Math.random() * 20;
    }
    if (p.x > bounds.width + 50) p.x = -40;
    if (p.x < -50) p.x = bounds.width + 40;
  }
}
