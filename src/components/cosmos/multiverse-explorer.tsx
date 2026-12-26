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
      "Handheld apps built for offline resilience, deep-link routing, and responsive gesture physics.",
  },
  "02": {
    sector: "GALAXY β · CORE ARCHITECTURE",
    narrative:
      "Type-safe web platforms spanning relational schemas, APIs, and high-contrast interfaces.",
  },
  "03": {
    sector: "GALAXY γ · INTERACTIVE PHYSICS",
    narrative:
      "Playable worlds in Unity and Godot shaped around frame budgets, shaders, and tactile game feel.",
  },
  "04": {
    sector: "GALAXY δ · AUTONOMOUS HORIZON",
    narrative:
      "Multi-agent LLM pipelines, RAG retrieval, and deterministic tool workflows in production.",
  },
};

/**
 * Full-width 4-column widescreen Multiverse deck (Chapter 02)
 * so all 4 galaxies and their 3D camera triggers fit cleanly inside 1 screen.
 */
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="rounded-full border border-white/10 bg-[#040507]/75 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#C7D0DF] backdrop-blur-md">
          {selected === -1
            ? "3D Camera: Cluster overview · click any galaxy to fly in"
            : `3D Camera locked on ${activeMeta?.sector ?? "Galaxy"}`}
        </p>

        {selected !== -1 && (
          <button
            type="button"
            onClick={() => handleSelect(-1)}
            className="pressable rounded-full border border-[#93C5FD]/60 bg-[#040507]/85 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#93C5FD] backdrop-blur-md hover:bg-[#93C5FD]/15"
          >
            Reset cluster camera
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {skillGroups.map((group, idx) => {
          const isFocused = selected === idx;
          const meta = REALM_DETAILS[group.tag];
          return (
            <div
              key={group.tag}
              className={clsx(
                "cosmic-panel flex flex-col justify-between rounded-2xl p-5 transition-all duration-200",
                isFocused
                  ? "border-[#93C5FD]/75 bg-[#0C1322]/92 shadow-[0_0_36px_rgba(147,197,253,0.14)]"
                  : "hover:border-white/25"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#93C5FD]">
                    {meta?.sector ?? `GALAXY ${group.tag}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelect(idx)}
                    aria-pressed={isFocused}
                    className={clsx(
                      "pressable min-h-[34px] rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em]",
                      isFocused
                        ? "border-[#93C5FD] bg-[#93C5FD] font-medium text-[#040507]"
                        : "border-white/15 bg-white/[0.04] text-[#F5F7FA] hover:border-[#93C5FD]/60"
                    )}
                  >
                    {isFocused ? "Focused" : "Fly to 3D"}
                  </button>
                </div>

                <h3 className="mt-3 font-serif text-3xl italic leading-tight text-[#F5F7FA]">
                  {group.label}
                </h3>
                {meta && (
                  <p className="mt-2 text-xs leading-relaxed text-[#C7D0DF] xl:text-[13px]">
                    {meta.narrative}
                  </p>
                )}
              </div>

              <ul className="mt-4 flex flex-wrap gap-1.5 border-t border-white/10 pt-3.5">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-[#C7D0DF]"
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
