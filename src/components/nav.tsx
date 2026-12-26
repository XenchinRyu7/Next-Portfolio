"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { FiMenu, FiTerminal, FiX } from "react-icons/fi";
import CosmicEmblem from "@/components/cosmic-emblem";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work" },
  { label: "Gallery", href: "/gallery" },
  { label: "Credentials", href: "/certificates" },
  { label: "About", href: "/about" },
];

export default function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      setScrolled(window.scrollY > 24);
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const openTerminal = () => {
    setMobileOpen(false);
    window.dispatchEvent(new CustomEvent("open-terminal"));
  };

  return (
    <header
      className={clsx(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-200",
        scrolled || mobileOpen
          ? "border-b border-white/10 bg-[#040507]/95 md:bg-[#040507]/85 md:backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="flex h-16 w-full items-center justify-between gap-4 px-5 md:h-[72px] md:px-10 xl:px-14">
        {/* Geometric Singularity/Incursion Emblem (zero letters inside logo) */}
        <Link
          href="/"
          aria-label="Saeful Rohman Home"
          className="group flex items-center gap-3 rounded-lg py-1 pr-2 text-[#F5F7FA] transition-opacity hover:opacity-90"
        >
          <CosmicEmblem className="h-9 w-9 text-[#F5F7FA] transition-transform duration-300 ease-out group-hover:rotate-12" />
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-[#C7D0DF] sm:inline">
            Saeful Rohman
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors duration-150",
                  active
                    ? "bg-white/10 text-[#F5F7FA]"
                    : "text-[#C7D0DF] hover:bg-white/[0.06] hover:text-[#F5F7FA]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openTerminal}
            aria-label="Open interactive terminal"
            title="Open terminal"
            className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#C7D0DF] hover:border-[#93C5FD]/50 hover:text-[#F5F7FA]"
          >
            <FiTerminal className="h-4 w-4" aria-hidden="true" />
          </button>

          <Link
            href="/contact"
            className="pressable hidden h-10 items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F7FA] hover:border-[#93C5FD] hover:bg-[#93C5FD] hover:text-[#040507] sm:inline-flex"
          >
            <span>Transmit brief</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className="pressable inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#F5F7FA] md:hidden"
          >
            {mobileOpen ? (
              <FiX className="h-5 w-5" aria-hidden="true" />
            ) : (
              <FiMenu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-white/10 bg-[#040507]/98 px-5 py-5 md:hidden"
        >
          <ul className="flex flex-col gap-1.5">
            {navLinks.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname?.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={clsx(
                      "flex min-h-[44px] items-center rounded-lg px-4 font-mono text-xs uppercase tracking-[0.16em] transition-colors",
                      active
                        ? "bg-white/10 text-[#F5F7FA]"
                        : "text-[#C7D0DF] hover:bg-white/[0.06] hover:text-[#F5F7FA]"
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="pt-2">
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="pressable flex min-h-[44px] items-center justify-center rounded-full bg-[#F5F7FA] px-4 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#040507]"
              >
                Transmit brief
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
