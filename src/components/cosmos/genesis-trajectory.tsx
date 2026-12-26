"use client";

import React, { useState } from "react";
import clsx from "clsx";
import { journey } from "@/data/journey";

/**
 * Full-width 5-column horizontal Cosmic Timeline (Chapter 01 · Genesis)
 * designed so the entire 2019-Present trajectory fits cleanly inside 1 screen.
 */
export default function GenesisTrajectory() {
  const [activeIdx, setActiveIdx] = useState<number>(journey.length - 1);

  return (
    <div className="relative w-full">
      {/* Horizontal glowing orbital filament (desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative mb-5 hidden h-6 items-center lg:flex"
      >
        <div className="h-px w-full bg-gradient-to-r from-white/15 via-[#93C5FD]/70 to-white/15" />
      </div>

      <ol className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        {journey.map((stage, i) => {
          const active = i === activeIdx;
          return (
            <li key={stage.id} className="flex">
              <button
                type="button"
                onClick={() => setActiveIdx(i)}
                onMouseEnter={() => setActiveIdx(i)}
                aria-pressed={active}
                className={clsx(
                  "pressable cosmic-panel relative flex w-full flex-col justify-between rounded-2xl p-4 text-left transition-all duration-200 xl:p-5",
                  active
                    ? "border-[#93C5FD]/70 bg-[#0C1322]/90 shadow-[0_0_32px_rgba(147,197,253,0.12)]"
                    : "hover:border-white/25"
                )}
              >
                {/* Top node indicator */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={clsx(
                        "inline-flex h-6 w-6 items-center justify-center rounded-full border font-mono text-[10px]",
                        active
                          ? "border-[#93C5FD] bg-[#93C5FD] font-semibold text-[#040507]"
                          : "border-white/20 bg-white/[0.04] text-[#93C5FD]"
                      )}
                    >
                      0{i + 1}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8F9BB0]">
                      {stage.year}
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-2xl italic leading-tight text-[#F5F7FA]">
                    {stage.title}
                  </h3>
                  <p className="mt-1 font-mono text-[10px] text-[#93C5FD]">
                    {stage.place}
                  </p>
                  <p className="mt-2.5 line-clamp-4 text-xs leading-relaxed text-[#C7D0DF] xl:text-[13px]">
                    {stage.description}
                  </p>
                </div>

                <ul className="mt-4 flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
                  {stage.highlights.map((h) => (
                    <li
                      key={h}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-[#C7D0DF]"
                    >
                      {h}
                    </li>
                  ))}
                </ul>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
