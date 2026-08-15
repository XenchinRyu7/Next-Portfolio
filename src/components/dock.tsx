"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { FiHome, FiBriefcase, FiImage, FiAward, FiUser, FiMail, FiTerminal } from "react-icons/fi";
import type { IconType } from "react-icons";

type DockItem = {
  icon: IconType;
  label: string;
  href: string;
};

const items: DockItem[] = [
  { icon: FiHome, label: "Home", href: "/" },
  { icon: FiBriefcase, label: "Work", href: "/work" },
  { icon: FiImage, label: "Gallery", href: "/gallery" },
  { icon: FiAward, label: "Credentials", href: "/certificates" },
  { icon: FiUser, label: "About", href: "/about" },
  { icon: FiMail, label: "Contact", href: "/contact" },
  { icon: FiTerminal, label: "Terminal", href: "#terminal" },
];

const BASE_SIZE = 40;
const BASE_SIZE_MOBILE = 32;
/** Icons within this horizontal distance (px) of the cursor start growing. */
const MAGNIFY_RANGE = 150;
/** Largest icon is BASE_SIZE * MAGNIFY_FACTOR. */
const MAGNIFY_FACTOR = 1.45;
/** Max vertical lift (px) applied to the icon nearest the cursor. */
const MAX_LIFT = 8;
/**
 * Exponential smoothing rate (1/s), applied frame-rate-independently.
 * Tuned to feel like the previous framer-motion spring
 * (mass 0.1, stiffness 200, damping 15): fast, smooth, no overshoot.
 */
const SMOOTHING = 14;

type IconState = {
  el: HTMLDivElement | null;
  size: number;
  lift: number;
};

export default function Dock() {
  const containerRef = useRef<HTMLDivElement>(null);
  const statesRef = useRef<IconState[]>(
    items.map(() => ({ el: null, size: BASE_SIZE, lift: 0 }))
  );
  const mouseXRef = useRef<number>(Infinity);
  const isMobileRef = useRef(false);
  const [isMobile, setIsMobile] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      isMobileRef.current = mobile;
      setIsMobile(mobile);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const mx = mouseXRef.current;
      const base = isMobileRef.current ? BASE_SIZE_MOBILE : BASE_SIZE;
      const maxSize = base * MAGNIFY_FACTOR;
      const k = 1 - Math.exp(-SMOOTHING * dt);
      const mobile = isMobileRef.current;

      for (const state of statesRef.current) {
        if (!state.el) continue;

        const rect = state.el.getBoundingClientRect();
        const abs = Math.abs(mx - (rect.left + rect.width / 2));

        let targetSize = base;
        let targetLift = 0;
        if (mx !== Infinity && abs < MAGNIFY_RANGE) {
          const t = 1 - abs / MAGNIFY_RANGE;
          targetSize = base + (maxSize - base) * t;
          targetLift = MAX_LIFT * t;
        }

        state.size += (targetSize - state.size) * k;
        state.lift += (targetLift - state.lift) * k;

        state.el.style.width = `${state.size}px`;
        state.el.style.height = `${state.size}px`;
        state.el.style.marginBottom = mobile ? "0px" : `${state.lift}px`;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 pointer-events-none max-w-[95vw] w-fit flex justify-center">
      <div
        ref={containerRef}
        onMouseMove={(e) => {
          mouseXRef.current = e.clientX;
        }}
        onMouseLeave={() => {
          mouseXRef.current = Infinity;
          setHoveredIdx(null);
        }}
        className="pointer-events-auto flex flex-wrap md:flex-nowrap items-center justify-center md:items-end gap-2 md:gap-3 rounded-2xl border border-[var(--ink)]/10 bg-[var(--bone)]/70 px-3 py-2 md:px-4 md:py-3 shadow-[0_20px_50px_rgba(0,0,0,0.15)] backdrop-blur-md transition-all duration-300 w-fit max-w-[90vw]"
        style={{ height: isMobile ? "auto" : "64px" }}
      >
        {items.map((item, idx) => (
          <DockIcon
            key={item.label}
            item={item}
            idx={idx}
            state={statesRef.current[idx]}
            hoveredIdx={hoveredIdx}
            setHoveredIdx={setHoveredIdx}
          />
        ))}
      </div>
    </div>
  );
}

function DockIcon({
  item,
  idx,
  state,
  hoveredIdx,
  setHoveredIdx,
}: {
  item: DockItem;
  idx: number;
  state: IconState;
  hoveredIdx: number | null;
  setHoveredIdx: (idx: number | null) => void;
}) {
  const pathname = usePathname();

  const Icon = item.icon;
  const isExternal = item.href.startsWith("http");
  const isActive = pathname === item.href;
  const isTerminal = item.href === "#terminal";

  const tooltip = (
    <span
      className={clsx(
        "absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-[var(--ink)]/10 bg-[var(--bone)] px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[var(--ink)] shadow-md transition-all duration-200 pointer-events-none",
        hoveredIdx === idx ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
      )}
    >
      {item.label}
    </span>
  );

  const innerContent = (
    <>
      {tooltip}
      <Icon style={{ width: "20px", height: "20px" }} />
    </>
  );

  const contentClass = clsx(
    "relative flex items-center justify-center rounded-xl border transition-colors duration-200 pointer-events-auto cursor-pointer",
    isActive
      ? "bg-[var(--ink)] border-[var(--ink)] text-[var(--bone)]"
      : "bg-[var(--bone)] border-[var(--ink)]/15 text-[var(--ink)]/75 hover:bg-[var(--acid)] hover:border-[var(--ink)]"
  );

  const boxProps = {
    onMouseEnter: () => setHoveredIdx(idx),
    ref: (el: HTMLDivElement | null) => {
      state.el = el;
      if (el) {
        el.style.width = `${state.size}px`;
        el.style.height = `${state.size}px`;
        el.style.marginBottom = "0px";
      }
    },
  };

  if (isTerminal) {
    return (
      <div
        {...boxProps}
        className="flex items-end justify-center"
      >
        <button
          onClick={(e) => {
            e.preventDefault();
            window.dispatchEvent(new CustomEvent("open-terminal"));
          }}
          className={clsx(contentClass, "w-full h-full")}
        >
          {innerContent}
        </button>
      </div>
    );
  }

  return (
    <div
      {...boxProps}
      className="flex items-end justify-center"
    >
      <Link
        href={item.href}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        className={clsx(contentClass, "w-full h-full")}
      >
        {innerContent}
      </Link>
    </div>
  );
}
