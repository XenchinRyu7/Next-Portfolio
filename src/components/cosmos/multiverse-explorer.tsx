"use client";

import React, { useState } from "react";
import clsx from "clsx";
import { skillGroups } from "@/data/skills";
import { setFocusedGalaxy } from "./story-state";

const REALM_DETAILS: Record<
  string,
  {
    sector: string;
    narrative: string;
  }
> = {
  "01": {
    sector: "GALAXY α · POCKET ORBIT",
    narrative:
      "Tactile handheld applications engineered for offline resilience, deep-link routing, push orchestration, and responsive gesture physics.",
  },
  "02": {
    sector: "GALAXY β · CORE ARCHITECTURE",
    narrative:
      "End-to-end web architectures spanning relational databases, distributed type-safe APIs, containerized deploys, and high-contrast interfaces.",
  },
  "03": {
    sector: "GALAXY γ · INTERACTIVE PHYSICS",
    narrative:
      "Playable worlds built in Unity and Godot where frame-time budgets, custom shaders, physics loops, and tactile game feel drive every interaction.",
  },
  "04": {
    sector: "GALAXY δ · AUTONOMOUS HORIZON",
    narrative:
      "Multi-agent LLM pipelines, vector retrieval systems, and deterministic tool workflows that execute complex tasks reliably in production.",
  },
};

export default function MultiverseExplorer() {
  const [selected, setSelected] = useState<number>(-1);

  const handleSelect = (idx: number) => {
    const next = selected === idx ? -1 : idx;
    setSelected(next);
    setFocusedGalaxy(next);
  };

  const activeGroup = selected >= 0 ? skillGroups[selected] : null;
  const activeMeta = activeGroup ? REALM_DETAILS[activeGroup.tag] : null;

  return (
    <div className="w-full space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-white/10 py-5">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#C7D0DF] md:text-sm">
          {selected === -1
            ? "3D Camera: Wide cluster overview · select any galaxy to fly in"
            : `3D Camera locked on ${activeMeta?.sector ?? "Galaxy"}`}
        </p>

        {selected !== -1 && (
          <button
            type="button"
            onClick={() => handleSelect(-1)}
            className="pressable rounded-full border border-[#93C5FD]/60 bg-[#93C5FD]/15 px-5 py-2 font-mono text-xs uppercase tracking-[0.16em] text-[#93C5FD] hover:bg-[#93C5FD]/25"
          >
            Reset cluster camera
          </button>
        )}
      </div>

      <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-2 xl:gap-8">
        {skillGroups.map((group, idx) => {
          const isFocused = selected === idx;
          const meta = REALM_DETAILS[group.tag];
          return (
            <div
              key={group.tag}
              className={clsx(
                "cosmic-panel flex flex-col justify-between rounded-3xl p-8 transition-all duration-200 md:p-10 xl:p-12",
                isFocused
                  ? "border-[#93C5FD]/75 bg-[#0C1322]/92 shadow-[0_0_48px_rgba(147,197,253,0.16)]"
                  : "hover:border-white/25"
              )}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#93C5FD]">
                    {meta?.sector ?? `GALAXY ${group.tag}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelect(idx)}
                    aria-pressed={isFocused}
                    className={clsx(
                      "pressable min-h-[42px] rounded-full border px-5 py-2 font-mono text-xs uppercase tracking-[0.15em]",
                      isFocused
                        ? "border-[#93C5FD] bg-[#93C5FD] font-medium text-[#040507]"
                        : "border-white/15 bg-white/[0.04] text-[#F5F7FA] hover:border-[#93C5FD]/60"
                    )}
                  >
                    {isFocused ? "Focused in 3D" : "Fly to galaxy"}
                  </button>
                </div>

                <h3 className="mt-5 font-serif text-4xl italic leading-tight text-[#F5F7FA] md:text-5xl">
                  {group.label}
                </h3>
                {meta && (
                  <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#C7D0DF] md:text-lg">
                    {meta.narrative}
                  </p>
                )}
              </div>

              <ul className="mt-8 flex flex-wrap gap-2.5 border-t border-white/10 pt-6">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-mono text-xs text-[#E2E8F0]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
