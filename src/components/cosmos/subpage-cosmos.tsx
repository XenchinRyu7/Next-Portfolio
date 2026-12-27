"use client";

import React, { useEffect, useRef, useState } from "react";
import { FiPause, FiPlay } from "react-icons/fi";
import type { Dictionary } from "@/i18n";

const EASE = "cubic-bezier(0.25, 1, 0.5, 1)";

/**
 * Lightweight deep-space starfield + IntersectionObserver card reveal engine
 * for subpages (/work, /gallery, /certificates, /about, /contact) so they feel
 * alive and connected to the homepage 3D universe without heavy GPU overhead.
 */
export default function SubpageCosmos({
  messages,
}: {
  messages: Dictionary["space"];
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nebulaRef = useRef<HTMLDivElement>(null);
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
    let isMobile = w < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1 : 1.5);

    const paintNebula = () => {
      const el = nebulaRef.current;
      if (!el) return;
      if (!isMobile) {
        el.style.background = "";
        return;
      }
      // Mobile never receives mouse parallax, so the static nebula can live on
      // the compositor instead of being re-rasterized into the canvas each frame.
      const radius = Math.max(w, h) * 0.52;
      const cx = w * 0.82;
      const cy = h * 0.18;
      el.style.background = `radial-gradient(circle ${radius}px at ${cx}px ${cy}px, rgba(147,197,253,0.09) 0%, rgba(56,110,200,0.035) 45%, rgba(4,5,7,0) 100%)`;
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      isMobile = w < 768;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintNebula();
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

      // Desktop keeps the subtle pointer-parallax event-horizon nebula in canvas;
      // mobile uses the compositor-backed static gradient from nebulaRef.
      if (!isMobile) {
        const cx = w * 0.82 - smoothX * 0.5;
        const cy = h * 0.18 - smoothY * 0.5;
        const grad = ctx.createRadialGradient(
          cx,
          cy,
          10,
          cx,
          cy,
          Math.max(w, h) * 0.52
        );
        grad.addColorStop(0, "rgba(147, 197, 253, 0.09)");
        grad.addColorStop(0.45, "rgba(56, 110, 200, 0.035)");
        grad.addColorStop(1, "rgba(4, 5, 7, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      for (const s of stars) {
        const sy = (s.y - t * s.speed * 0.4 + 100) % 1;
        const px = s.x * w + smoothX * s.r * 0.65;
        const py = sy * h + smoothY * s.r * 0.65;
        const alpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.phase));
        ctx.globalAlpha = s.ice ? alpha : alpha * 0.85;
        ctx.fillStyle = s.ice ? "#93c5fd" : "#f5f7fa";
        ctx.beginPath();
        ctx.arc((px + w) % w, (py + h) % h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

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

  // 2. Staggered entrance for [data-card-grid] & [data-subpage-reveal]
  // using native IntersectionObserver + CSS transitions (no GSAP on subpages).
  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduce) return;

    let disposed = false;
    let rafId = 0;
    const observers: IntersectionObserver[] = [];
    const timeouts: number[] = [];
    const touched: HTMLElement[] = [];

    rafId = requestAnimationFrame(() => {
      if (disposed) return;

      const clearNode = (node: HTMLElement) => {
        node.style.removeProperty("opacity");
        node.style.removeProperty("transform");
        node.style.removeProperty("transition");
        node.style.removeProperty("will-change");
      };

      const revealGroup = (
        trigger: HTMLElement,
        targets: HTMLElement[],
        opts: {
          y: number;
          scale?: number;
          duration: number;
          stagger: number;
          rootMargin: string;
        }
      ) => {
        if (targets.length === 0) return;
        targets.forEach((node) => {
          touched.push(node);
          node.style.opacity = "0";
          node.style.transform = `translate3d(0, ${opts.y}px, 0) scale(${opts.scale ?? 1})`;
          node.style.willChange = "transform, opacity";
        });

        let started = false;
        const play = () => {
          if (started) return;
          started = true;
          targets.forEach((node, i) => {
            const delay = i * opts.stagger;
            node.style.transition = `opacity ${opts.duration}ms ${EASE} ${delay}s, transform ${opts.duration}ms ${EASE} ${delay}s`;
          });
          requestAnimationFrame(() => {
            if (disposed) return;
            targets.forEach((node) => {
              node.style.opacity = "1";
              node.style.transform = "translate3d(0, 0, 0) scale(1)";
            });
          });
          const totalMs =
            (opts.duration + (targets.length - 1) * opts.stagger) * 1000 + 100;
          timeouts.push(
            window.setTimeout(() => {
              targets.forEach(clearNode);
            }, totalMs)
          );
        };

        if (typeof IntersectionObserver === "undefined") {
          play();
          return;
        }
        const observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              observer.disconnect();
              play();
            }
          },
          { rootMargin: opts.rootMargin, threshold: 0 }
        );
        observers.push(observer);
        observer.observe(trigger);
      };

      const grids = document.querySelectorAll<HTMLElement>("[data-card-grid]");
      grids.forEach((grid) => {
        const targets = Array.from(grid.children).filter(
          (c): c is HTMLElement => c instanceof HTMLElement
        );
        revealGroup(grid, targets, {
          y: 26,
          scale: 0.97,
          duration: 720,
          stagger: 0.055,
          rootMargin: "0px 0px -12% 0px",
        });
      });

      const blocks = document.querySelectorAll<HTMLElement>(
        "[data-subpage-reveal]"
      );
      blocks.forEach((block) => {
        revealGroup(block, [block], {
          y: 22,
          duration: 700,
          stagger: 0,
          rootMargin: "0px 0px -10% 0px",
        });
      });
    });

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      observers.forEach((observer) => observer.disconnect());
      timeouts.forEach((id) => clearTimeout(id));
      touched.forEach((node) => {
        node.style.removeProperty("opacity");
        node.style.removeProperty("transform");
        node.style.removeProperty("transition");
        node.style.removeProperty("will-change");
      });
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
      <div
        ref={nebulaRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />
      <button
        type="button"
        onClick={togglePause}
        aria-pressed={paused}
        aria-label={paused ? messages.resumeAria : messages.pauseAria}
        className="pressable fixed bottom-4 right-5 z-30 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-[#05080F]/94 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F7FA] hover:border-[#93C5FD]/60 md:bottom-6 md:right-10"
      >
        {paused ? (
          <>
            <FiPlay className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
            <span>{messages.playLabel}</span>
          </>
        ) : (
          <>
            <FiPause className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
            <span>{messages.pauseLabel}</span>
          </>
        )}
      </button>
    </>
  );
}
