"use client";

import React, { useRef } from "react";
import clsx from "clsx";

type CosmicCardProps = {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "article";
  /** Maximum 3D perspective tilt in degrees (default 3.5) */
  maxTilt?: number;
};

/**
 * 60fps interactive 3D micro-tilt + cursor-tracking gravitational spotlight card.
 * Updates CSS custom properties directly on the DOM node without React re-renders.
 */
export default function CosmicCard({
  children,
  className,
  as: Tag = "div",
  maxTilt = 3.5,
}: CosmicCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = (x / Math.max(1, rect.width)) * 2 - 1;
    const py = (y / Math.max(1, rect.height)) * 2 - 1;

    el.style.setProperty("--mx", `${x.toFixed(1)}px`);
    el.style.setProperty("--my", `${y.toFixed(1)}px`);
    el.style.setProperty("--rx", `${(-py * maxTilt).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(px * maxTilt).toFixed(2)}deg`);
    el.setAttribute("data-hovered", "true");
  };

  const onPointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.removeAttribute("data-hovered");
  };

  return (
    <Tag
      ref={ref as React.RefObject<HTMLDivElement>}
      suppressHydrationWarning
      data-cosmic-card
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={clsx("cosmic-tilt-card group relative overflow-hidden", className)}
    >
      {/* Relativistic cursor-tracking border & surface spotlight */}
      <span
        aria-hidden="true"
        className="cosmic-card-spotlight pointer-events-none absolute inset-0 z-0 rounded-[inherit]"
      />
      <span
        aria-hidden="true"
        className="cosmic-card-border-beam pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
      />
      <div className="relative z-10 flex h-full w-full flex-col justify-between">
        {children}
      </div>
    </Tag>
  );
}
