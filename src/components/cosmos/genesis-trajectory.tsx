"use client";

import React, { useEffect, useRef } from "react";
import clsx from "clsx";
import type { JourneyStage } from "@/data/journey";

/**
 * Grand full-width vertical scroll-linked Genesis Trajectory (Chapter 01).
 * Stages flow downward along a central glowing GPU-driven orbital spine.
 */
export default function GenesisTrajectory({
  stages,
}: {
  stages: JourneyStage[];
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduce) {
      if (beamRef.current) beamRef.current.style.transform = "scaleY(1)";
      return;
    }

    // Measure wrapper position only on mount/resize; scroll uses cached numbers.
    let wrapTop = 0;
    let wrapHeight = 1;
    let vh = window.innerHeight;
    const measure = () => {
      const wrap = wrapRef.current;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      wrapTop = rect.top + window.scrollY;
      wrapHeight = rect.height;
      vh = window.innerHeight;
    };

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const beam = beamRef.current;
      if (!beam) return;
      const top = wrapTop - window.scrollY;
      const total = Math.max(1, wrapHeight - vh * 0.55);
      const passed = vh * 0.52 - top;
      const ratio = Math.max(0.04, Math.min(1, passed / total));
      beam.style.transform = `scaleY(${ratio})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    update();
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative mt-20 w-full md:mt-28">
      {/* Static vertical filament track */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-5 top-0 w-px bg-white/15 md:left-1/2 md:-translate-x-1/2"
      />
      {/* GPU scroll-linked active orbital beam */}
      <div
        ref={beamRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-5 top-0 w-px origin-top bg-gradient-to-b from-[#93C5FD] via-[#F5F7FA] to-[#93C5FD] will-change-transform md:left-1/2 md:-translate-x-1/2"
        style={{ transform: "scaleY(0.05)" }}
      />

      <ol className="space-y-12 md:space-y-20">
        {stages.map((stage, i) => {
          const isLeft = i % 2 === 0;
          return (
            <li
              key={stage.id}
              className="relative grid w-full grid-cols-1 pl-14 md:grid-cols-2 md:gap-20 md:pl-0 xl:gap-28"
            >
              {/* Central orbital star-node marker */}
              <div
                aria-hidden="true"
                className="absolute left-5 top-9 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border border-[#93C5FD]/80 bg-[#040507] font-mono text-xs text-[#93C5FD] shadow-[0_0_18px_rgba(147,197,253,0.4)] md:left-1/2 md:h-11 md:w-11"
              >
                {String(i + 1).padStart(2, "0")}
              </div>

              {/* Horizontal connector arm on desktop */}
              <div
                aria-hidden="true"
                className={clsx(
                  "pointer-events-none absolute top-[57px] hidden h-px w-10 bg-[#93C5FD]/40 md:block xl:w-14",
                  isLeft ? "right-1/2 mr-5" : "left-1/2 ml-5"
                )}
              />

              <div
                className={clsx(
                  "hover-lift cosmic-panel w-full rounded-3xl p-7 md:p-10 xl:p-12",
                  isLeft
                    ? "md:col-start-1 md:text-right"
                    : "md:col-start-2 md:text-left"
                )}
              >
                <div
                  className={clsx(
                    "flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.16em]",
                    isLeft ? "md:justify-end" : "justify-start"
                  )}
                >
                  <span className="text-[#93C5FD]">{stage.tag}</span>
                  <span className="text-white/25">/</span>
                  <span className="text-[#8F9BB0]">{stage.year}</span>
                </div>

                <h3 className="mt-4 font-serif text-3xl italic leading-[1.02] text-[#F5F7FA] md:text-5xl">
                  {stage.title}
                </h3>
                <p className="mt-2 font-mono text-xs uppercase tracking-[0.12em] text-[#8F9BB0] md:text-sm">
                  {stage.place}
                </p>
                <p className="mt-5 text-base leading-relaxed text-[#C7D0DF] md:text-lg">
                  {stage.description}
                </p>

                <ul
                  className={clsx(
                    "mt-7 flex flex-wrap gap-2.5",
                    isLeft ? "md:justify-end" : "justify-start"
                  )}
                >
                  {stage.highlights.map((h) => (
                    <li
                      key={h}
                      className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 font-mono text-xs text-[#E2E8F0]"
                    >
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
