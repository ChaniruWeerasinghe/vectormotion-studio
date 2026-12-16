import { useEffect, useRef, useState } from 'react';

export function useContainerResponsive() {
  const containerRef = useRef<HTMLElement | null>(null);
  const [barWidth, setBarWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );
  const [viewportHeight, setViewportHeight] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerHeight : 900
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const updateSize = () => {
      setBarWidth(el.clientWidth);
      setViewportHeight(window.innerHeight);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    window.addEventListener('resize', updateSize);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  const showSecondaryOnBar = barWidth >= 640;
  const showExtrasOnBar = barWidth >= 860;
  const isShortViewport = viewportHeight < 460;
  const isVeryShortViewport = viewportHeight < 360;
  const showMoreMenuButton = !showExtrasOnBar;

  return {
    containerRef,
    barWidth,
    viewportHeight,
    showSecondaryOnBar,
    showExtrasOnBar,
    isShortViewport,
    isVeryShortViewport,
    showMoreMenuButton,
  };
}
