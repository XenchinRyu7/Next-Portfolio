"use client";

import React, { useRef, useState } from "react";
import clsx from "clsx";
import type { Dictionary } from "@/i18n";
import { cosmicState, wakeCosmos } from "./story-state";

type Preset = {
  id: "default" | "equatorial" | "polar" | "grazing";
  yaw: number;
  pitch: number;
};

const PRESETS: Preset[] = [
  { id: "default", yaw: 0, pitch: 0 },
  { id: "equatorial", yaw: -0.65, pitch: 0.24 },
  { id: "polar", yaw: 0.45, pitch: -0.62 },
  { id: "grazing", yaw: 1.05, pitch: 0.08 },
];

export default function SingularityDeck({
  messages,
}: {
  messages: Dictionary["singularityDeck"];
}) {
  const [activePreset, setActivePreset] = useState<string>("default");
  const [dragging, setDragging] = useState(false);
  const [swallowed, setSwallowed] = useState(false);
  const dragStart = useRef<{ x: number; y: number; yaw: number; pitch: number }>({
    x: 0,
    y: 0,
    yaw: 0,
    pitch: 0,
  });

  const applyPreset = (preset: Preset) => {
    setActivePreset(preset.id);
    cosmicState.userOrbitYaw = preset.yaw;
    cosmicState.userOrbitPitch = preset.pitch;
    wakeCosmos();
  };

  const toggleSwallow = () => {
    const next = !swallowed;
    setSwallowed(next);
    cosmicState.manualSwallow = next;
    wakeCosmos();
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setActivePreset("custom");
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      yaw: cosmicState.userOrbitYaw,
      pitch: cosmicState.userOrbitPitch,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    cosmicState.userOrbitYaw = dragStart.current.yaw - dx * 0.0065;
    cosmicState.userOrbitPitch = Math.max(
      -0.95,
      Math.min(0.85, dragStart.current.pitch - dy * 0.005)
    );
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
  };

  return (
    <div
      role="region"
      aria-label={messages.ariaLabel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={clsx(
        "relative flex min-h-[62vh] w-full select-none flex-col justify-between rounded-3xl border border-white/15 bg-transparent p-6 transition-colors md:min-h-[68vh] md:p-10",
        dragging
          ? "cursor-grabbing border-[#93C5FD]/70"
          : "cursor-grab hover:border-white/30"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs uppercase tracking-[0.18em] text-[#C7D0DF]">
        <span className="rounded-full border border-white/15 bg-[#05080F]/92 px-4 py-2">
          {messages.badge}
        </span>
        <span className="rounded-full border border-white/15 bg-[#05080F]/92 px-4 py-2 text-[#93C5FD]">
          {dragging ? messages.orbiting : messages.dragHint}
        </span>
      </div>

      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="flex flex-wrap items-center justify-between gap-4 pt-8"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          {PRESETS.map((preset) => {
            const active = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                aria-pressed={active}
                className={clsx(
                  "pressable min-h-[44px] rounded-full border px-5 py-2 font-mono text-xs uppercase tracking-[0.15em]",
                  active
                    ? "border-[#93C5FD] bg-[#93C5FD] font-medium text-[#040507]"
                    : "border-white/15 bg-[#05080F]/92 text-[#F5F7FA] hover:border-[#93C5FD]/60"
                )}
              >
                {messages.presets[preset.id]}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={toggleSwallow}
            aria-pressed={swallowed}
            className={clsx(
              "pressable min-h-[44px] rounded-full border px-5 py-2 font-mono text-xs uppercase tracking-[0.15em]",
              swallowed
                ? "border-[#93C5FD] bg-[#0B172A]/95 text-[#93C5FD]"
                : "border-white/15 bg-[#05080F]/92 text-[#C7D0DF] hover:border-[#93C5FD]/60 hover:text-[#F5F7FA]"
            )}
          >
            {swallowed ? messages.restoreOrbit : messages.pullIntoHorizon}
          </button>

          <a
            href="#chapter-horizon"
            className="pressable inline-flex min-h-[44px] items-center rounded-full border border-white/15 bg-[#05080F]/92 px-5 py-2 font-mono text-xs uppercase tracking-[0.16em] text-[#C7D0DF] hover:border-[#93C5FD]/60 hover:text-[#93C5FD]"
          >
            {messages.crossHorizon} &darr;
          </a>
        </div>
      </div>
    </div>
  );
}
