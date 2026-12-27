"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { FiMenu, FiTerminal, FiX } from "react-icons/fi";
import CosmicEmblem from "@/components/cosmic-emblem";
import type { Dictionary } from "@/i18n";
import {
  localeMeta,
  localePath,
  stripLocalePath,
  type Locale,
} from "@/i18n/config";

const navLinks = [
  { key: "home", href: "/" },
  { key: "work", href: "/work" },
  { key: "gallery", href: "/gallery" },
  { key: "credentials", href: "/certificates" },
  { key: "about", href: "/about" },
] as const;

export default function Nav({
  locale,
  pathname,
  alternateHref,
  messages,
  common,
}: {
  locale: Locale;
  pathname: string;
  alternateHref: string;
  messages: Dictionary["nav"];
  common: Dictionary["common"];
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const basePath = stripLocalePath(pathname || "/");
  const alternateLocale: Locale = locale === "id" ? "en" : "id";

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
          href={localePath("/", locale)}
          aria-label={common.homeAria}
          className="group flex items-center gap-3 rounded-lg py-1 pr-2 text-[#F5F7FA] transition-opacity hover:opacity-90"
        >
          <CosmicEmblem className="h-9 w-9 text-[#F5F7FA] transition-transform duration-300 ease-out group-hover:rotate-12" />
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-[#C7D0DF] sm:inline">
            Saeful Rohman
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label={messages.primaryAria} className="hidden items-center gap-1 lg:flex">
          {navLinks.map((item) => {
            const active =
              item.href === "/"
                ? basePath === "/"
                : basePath === item.href || basePath.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.key}
                href={localePath(item.href, locale)}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors duration-150",
                  active
                    ? "bg-white/10 text-[#F5F7FA]"
                    : "text-[#C7D0DF] hover:bg-white/[0.06] hover:text-[#F5F7FA]"
                )}
              >
                {messages[item.key]}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2.5">
          <Link
            href={alternateHref}
            hrefLang={localeMeta[alternateLocale].hreflang}
            lang={localeMeta[alternateLocale].htmlLang}
            aria-label={common.languageSwitchTo}
            title={common.languageSwitchTo}
            className="pressable inline-flex h-10 min-w-[40px] items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[#C7D0DF] hover:border-[#93C5FD]/50 hover:text-[#F5F7FA]"
          >
            {common.languageSwitchShort}
          </Link>

          <button
            type="button"
            onClick={openTerminal}
            aria-label={messages.openTerminalAria}
            title={messages.openTerminalTitle}
            className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#C7D0DF] hover:border-[#93C5FD]/50 hover:text-[#F5F7FA]"
          >
            <FiTerminal className="h-4 w-4" aria-hidden="true" />
          </button>

          <Link
            href={localePath("/contact", locale)}
            className="pressable hidden h-10 items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F7FA] hover:border-[#93C5FD] hover:bg-[#93C5FD] hover:text-[#040507] sm:inline-flex"
          >
            <span>{messages.transmitBrief}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? messages.closeMenu : messages.openMenu}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className="pressable inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#F5F7FA] lg:hidden"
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
          aria-label={messages.mobileAria}
          className="border-t border-white/10 bg-[#040507]/98 px-5 py-5 lg:hidden"
        >
          <ul className="flex flex-col gap-1.5">
            {navLinks.map((item) => {
              const active =
                item.href === "/"
                  ? basePath === "/"
                  : basePath === item.href || basePath.startsWith(`${item.href}/`);
              return (
                <li key={item.key}>
                  <Link
                    href={localePath(item.href, locale)}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={clsx(
                      "flex min-h-[44px] items-center rounded-lg px-4 font-mono text-xs uppercase tracking-[0.16em] transition-colors",
                      active
                        ? "bg-white/10 text-[#F5F7FA]"
                        : "text-[#C7D0DF] hover:bg-white/[0.06] hover:text-[#F5F7FA]"
                    )}
                  >
                    {messages[item.key]}
                  </Link>
                </li>
              );
            })}
            <li className="pt-2">
              <Link
                href={localePath("/contact", locale)}
                onClick={() => setMobileOpen(false)}
                className="pressable flex min-h-[44px] items-center justify-center rounded-full bg-[#F5F7FA] px-4 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#040507]"
              >
                {messages.transmitBrief}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
