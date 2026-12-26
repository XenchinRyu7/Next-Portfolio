"use client";

import { useEffect } from "react";

export default function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduce) return;
    // Touch devices already have native momentum scrolling; skip Lenis and its
    // permanent 60fps ticker so phones spend that budget on the 3D scene.
    if (window.matchMedia?.("(pointer: coarse)").matches) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const { default: Lenis } = await import("lenis");
      if (disposed) return;

      const lenis = new Lenis({
        duration: 1.15,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.1,
        wheelMultiplier: 1,
      });

      let rafId = requestAnimationFrame(function loop(time: number) {
        lenis.raf(time);
        rafId = requestAnimationFrame(loop);
      });

      cleanup = () => {
        cancelAnimationFrame(rafId);
        lenis.destroy();
      };
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return null;
}
