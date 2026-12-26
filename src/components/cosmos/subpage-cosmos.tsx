"use client";

import React, { useEffect, useRef, useState } from "react";
import { FiPause, FiPlay } from "react-icons/fi";

/**
 * Lightweight deep-space starfield + GSAP ScrollTrigger card stagger engine
 * for subpages (/work, /gallery, /certificates, /about, /contact) so they feel
 * alive and connected to the homepage 3D universe without heavy GPU overhead.
 */
export default function SubpageCosmos() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // 1. Subtle 60fps starfield + orbital horizon glow
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduce) {
      pausedRef.current = true;
      setPaused(true);
    }

    let w = window.innerWidth;
    let h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1 : 1.5);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const count = w < 768 ? 85 : 160;
    const stars = Array.from({ length: count }, (_, i) => ({
      x: ((i * 7919) % 1000) / 1000,
      y: ((i * 6271) % 1000) / 1000,
      r: 0.55 + ((i * 31) % 10) * 0.14,
      speed: 0.004 + ((i * 17) % 10) * 0.0018,
      phase: (i * 1.37) % (Math.PI * 2),
      ice: i % 4 === 0,
    }));

    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerX = (e.clientX / w - 0.5) * 18;
      pointerY = (e.clientY / h - 0.5) * 12;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let t = 0;
    let last = performance.now();
    let rafId = 0;

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (!pausedRef.current) {
        t += dt;
        smoothX += (pointerX - smoothX) * 0.06;
        smoothY += (pointerY - smoothY) * 0.06;
      }

      ctx.clearRect(0, 0, w, h);

      // Subtle distant event-horizon nebula arc in upper right
      const grad = ctx.createRadialGradient(
        w * 0.82 - smoothX * 0.5,
        h * 0.18 - smoothY * 0.5,
        10,
        w * 0.82 - smoothX * 0.5,
        h * 0.18 - smoothY * 0.5,
        Math.max(w, h) * 0.52
      );
      grad.addColorStop(0, "rgba(147, 197, 253, 0.09)");
      grad.addColorStop(0.45, "rgba(56, 110, 200, 0.035)");
      grad.addColorStop(1, "rgba(4, 5, 7, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        const sy = (s.y - t * s.speed * 0.4 + 100) % 1;
        const px = s.x * w + smoothX * s.r * 0.65;
        const py = sy * h + smoothY * s.r * 0.65;
        const alpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.phase));
        ctx.fillStyle = s.ice
          ? `rgba(147, 197, 253, ${alpha.toFixed(3)})`
          : `rgba(245, 247, 250, ${(alpha * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc((px + w) % w, (py + h) % h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!pausedRef.current && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = 0;
      }
    };

    draw(performance.now());

    const resumeListener = () => {
      if (!pausedRef.current && !rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(draw);
      }
    };
    canvas.addEventListener("subpage-resume", resumeListener);

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        resumeListener();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("subpage-resume", resumeListener);
    };
  }, []);

  // 2. GSAP ScrollTrigger staggered entrance for [data-cosmic-card] & [data-subpage-reveal]
  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduce) return;

    let disposed = false;
    let revert: (() => void) | undefined;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/dist/ScrollTrigger"),
      ]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);

      // Wait one animation frame so initial React island hydrations settle cleanly
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      if (disposed) return;

      const ctx = gsap.context(() => {
        // Animate direct grid children (astro-island / li / hydrated items) so unhydrated React roots are never mutated
        const grids = gsap.utils.toArray<HTMLElement>("[data-card-grid]");
        grids.forEach((grid) => {
          const targets = Array.from(grid.children).filter(
            (c): c is HTMLElement => c instanceof HTMLElement
          );
          if (targets.length === 0) return;

          gsap.from(targets, {
            y: 26,
            scale: 0.97,
            opacity: 0,
            duration: 0.72,
            stagger: 0.055,
            ease: "power3.out",
            clearProps: "transform,opacity,scale",
            scrollTrigger: {
              trigger: grid,
              start: "top 88%",
              once: true,
            },
          });
        });

        const blocks = gsap.utils.toArray<HTMLElement>("[data-subpage-reveal]");
        blocks.forEach((el) => {
          gsap.from(el, {
            y: 22,
            opacity: 0,
            duration: 0.7,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              once: true,
            },
          });
        });
      });

      revert = () => ctx.revert();
    })();

    return () => {
      disposed = true;
      revert?.();
    };
  }, []);

  const togglePause = () => {
    setPaused((prev) => {
      const next = !prev;
      pausedRef.current = next;
      if (!next && canvasRef.current) {
        canvasRef.current.dispatchEvent(new Event("subpage-resume"));
      }
      return next;
    });
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />
      <button
        type="button"
        onClick={togglePause}
        aria-pressed={paused}
        aria-label={
          paused
            ? "Resume background starfield"
            : "Pause background starfield"
        }
        className="pressable fixed bottom-4 right-5 z-30 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-[#05080F]/94 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F7FA] hover:border-[#93C5FD]/60 md:bottom-6 md:right-10"
      >
        {paused ? (
          <>
            <FiPlay className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
            <span>Play Space</span>
          </>
        ) : (
          <>
            <FiPause className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
            <span>Pause Space</span>
          </>
        )}
      </button>
    </>
  );
}
