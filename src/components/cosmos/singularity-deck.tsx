"use client";

import React, { useRef, useState } from "react";
import clsx from "clsx";
import { cosmicState } from "./story-state";

type Preset = {
  id: string;
  label: string;
  yaw: number;
  pitch: number;
};

const PRESETS: Preset[] = [
  { id: "default", label: "Gargantua Tilt", yaw: 0, pitch: 0 },
  { id: "equatorial", label: "Equatorial Rim", yaw: -0.65, pitch: 0.24 },
  { id: "polar", label: "High Inclination", yaw: 0.45, pitch: -0.62 },
  { id: "grazing", label: "Photon Sphere", yaw: 1.05, pitch: 0.08 },
];

export default function SingularityDeck() {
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
  };

  const toggleSwallow = () => {
    const next = !swallowed;
    setSwallowed(next);
    cosmicState.manualSwallow = next;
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
      aria-label="Interactive 3D Black Hole orbit deck. Drag horizontally or vertically to rotate camera angle."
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
        <span className="rounded-full border border-white/15 bg-[#040507]/82 px-4 py-2 backdrop-blur-md">
          16 Stack Relics in Accretion Orbit &middot; Scroll down to swallow
        </span>
        <span className="rounded-full border border-white/15 bg-[#040507]/82 px-4 py-2 text-[#93C5FD] backdrop-blur-md">
          {dragging
            ? "Orbiting singularity..."
            : "Drag anywhere inside frame to orbit 3D black hole"}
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
                  "pressable min-h-[42px] rounded-full border px-5 py-2 font-mono text-xs uppercase tracking-[0.15em] backdrop-blur-md",
                  active
                    ? "border-[#93C5FD] bg-[#93C5FD] font-medium text-[#040507]"
                    : "border-white/15 bg-[#040507]/82 text-[#F5F7FA] hover:border-[#93C5FD]/60"
                )}
              >
                {preset.label}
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
              "pressable min-h-[42px] rounded-full border px-5 py-2 font-mono text-xs uppercase tracking-[0.15em] backdrop-blur-md",
              swallowed
                ? "border-[#93C5FD] bg-[#93C5FD]/20 text-[#93C5FD]"
                : "border-white/15 bg-[#040507]/82 text-[#C7D0DF] hover:border-[#93C5FD]/60 hover:text-[#F5F7FA]"
            )}
          >
            {swallowed ? "Restore Orbit" : "Pull Into Horizon"}
          </button>

          <a
            href="#chapter-horizon"
            className="pressable inline-flex min-h-[42px] items-center rounded-full border border-white/15 bg-[#040507]/82 px-5 py-2 font-mono text-xs uppercase tracking-[0.16em] text-[#C7D0DF] backdrop-blur-md hover:border-[#93C5FD]/60 hover:text-[#93C5FD]"
          >
            Cross event horizon &darr;
          </a>
        </div>
      </div>
    </div>
  );
}
