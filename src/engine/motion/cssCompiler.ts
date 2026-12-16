import type { CssAnimationSettings } from '../../types/studio';

/**
 * Compiles self-contained CSS @keyframes for embedding inside an <svg> <style> tag.
 */
export function compileCssKeyframes(settings: CssAnimationSettings): string {
  const { preset, duration, amplitude, easing, transformOrigin, direction, loop } =
    settings;

  const iter = loop ? 'infinite' : '1';
  const fillMode = loop ? 'none' : 'forwards';

  let keyframes = '';
  switch (preset) {
    case 'gentle-float': {
      const y = amplitude;
      const rot = Math.max(1, Math.round(amplitude * 0.4));
      keyframes = `@keyframes vm-anim {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-${y}px) rotate(${rot}deg); }
}`;
      break;
    }
    case 'organic-sway': {
      const deg = Math.max(2, Math.round(amplitude * 1.2));
      keyframes = `@keyframes vm-anim {
  0%, 100% { transform: rotate(-${deg}deg); }
  50% { transform: rotate(${deg}deg); }
}`;
      break;
    }
    case 'pulse-breathe': {
      const scale = (1 + amplitude * 0.012).toFixed(3);
      keyframes = `@keyframes vm-anim {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(${scale}); opacity: 0.82; }
}`;
      break;
    }
    case 'continuous-spin': {
      keyframes = `@keyframes vm-anim {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}`;
      break;
    }
    case 'line-draw': {
      keyframes = `@keyframes vm-anim {
  0% { stroke-dashoffset: 320; }
  100% { stroke-dashoffset: 0; }
}
.vm-animated-group path {
  stroke-dasharray: 320;
}`;
      break;
    }
  }

  return `${keyframes}
.vm-animated-group {
  transform-box: fill-box;
  transform-origin: ${transformOrigin};
  animation: vm-anim ${duration}s ${easing} ${iter} ${direction} ${fillMode};
}`;
}
