"use client";

import React, { useState } from "react";
import clsx from "clsx";
import type { SkillGroup } from "@/data/skills";
import type { Dictionary } from "@/i18n";
import { setFocusedGalaxy } from "./story-state";

export default function MultiverseExplorer({
  groups,
  realms,
  messages,
}: {
  groups: SkillGroup[];
  realms: Dictionary["realms"];
  messages: Dictionary["multiverse"];
}) {

  const [selected, setSelected] = useState<number>(-1);

  const handleSelect = (idx: number) => {
    const next = selected === idx ? -1 : idx;
    setSelected(next);
    setFocusedGalaxy(next);
  };

  const activeGroup = selected >= 0 ? groups[selected] : null;
  const activeMeta = activeGroup ? realms[activeGroup.tag as keyof Dictionary["realms"]] : null;

  return (
    <div className="w-full space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-white/10 py-5">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#C7D0DF] md:text-sm">
          {selected === -1
            ? messages.cameraOverview
            : `${messages.cameraLockedPrefix} ${activeMeta?.sector ?? messages.galaxyFallback}`}
        </p>

        {selected !== -1 && (
          <button
            type="button"
            onClick={() => handleSelect(-1)}
            className="pressable rounded-full border border-[#93C5FD]/60 bg-[#93C5FD]/15 px-5 py-2 font-mono text-xs uppercase tracking-[0.16em] text-[#93C5FD] hover:bg-[#93C5FD]/25"
          >
            {messages.resetCamera}
          </button>
        )}
      </div>

      <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-2 xl:gap-8">
        {groups.map((group, idx) => {
          const isFocused = selected === idx;
          const meta = realms[group.tag as keyof Dictionary["realms"]];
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
                    {meta?.sector ?? `${messages.galaxyFallback} ${group.tag}`}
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
                    {isFocused ? messages.focusedIn3d : messages.flyToGalaxy}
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
