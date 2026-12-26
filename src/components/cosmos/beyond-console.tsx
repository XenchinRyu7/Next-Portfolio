"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiArrowRight,
  FiAward,
  FiCalendar,
  FiDownload,
  FiExternalLink,
  FiFileText,
  FiPause,
  FiPlay,
} from "react-icons/fi";
import type { GalleryItem } from "@/lib/gallery-api";
import type { Certificate } from "@/lib/certificate-api";

/**
 * Unified full-width single-screen Emergence Console (Chapter 06 · Beyond).
 * Combines Field Chronicles, Verified Certifications (with auto-cycle + Pause),
 * and the Engineering CV Dossier into one clean widescreen view.
 */
export default function BeyondConsole({
  galleryItems,
  certificates,
}: {
  galleryItems: GalleryItem[];
  certificates: Certificate[];
}) {
  const [galIdx, setGalIdx] = useState(0);
  const [certIdx, setCertIdx] = useState(0);
  const [certPaused, setCertPaused] = useState(false);

  const highlights = (galleryItems || []).slice(0, 4);
  const certs = (certificates || []).slice(0, 6);

  useEffect(() => {
    if (certs.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCertPaused(true);
      return;
    }
    if (certPaused) return;

    const timer = window.setInterval(() => {
      setCertIdx((prev) => (prev + 1) % certs.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [certPaused, certs.length]);

  const activeGal = highlights[galIdx];
  const activeCert = certs[certIdx];

  return (
    <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
      {/* Column 1: Field Chronicles (5 cols) */}
      <div className="cosmic-panel flex flex-col justify-between rounded-2xl p-5 lg:col-span-5">
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#93C5FD]">
              Field Chronicles
            </span>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C7D0DF] hover:text-[#93C5FD]"
            >
              <span>Full gallery</span>
              <FiArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          {activeGal ? (
            <div className="mt-3.5">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/10 bg-[#060911]">
                {activeGal.images?.[0] && (
                  <Image
                    src={activeGal.images[0].url}
                    alt={activeGal.images[0].alt || activeGal.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                )}
                <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#040507]/85 px-2.5 py-1 font-mono text-[10px] text-[#93C5FD] backdrop-blur-sm">
                  <FiCalendar className="h-3 w-3" aria-hidden="true" />
                  <span>{activeGal.date}</span>
                </div>
              </div>

              <h3 className="mt-3 line-clamp-1 font-serif text-2xl italic text-[#F5F7FA]">
                {activeGal.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#C7D0DF]">
                {activeGal.description}
              </p>
            </div>
          ) : (
            <p className="mt-6 text-sm text-[#8F9BB0]">
              No field chronicles loaded.
            </p>
          )}
        </div>

        {highlights.length > 1 && (
          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setGalIdx((p) => (p > 0 ? p - 1 : highlights.length - 1))
                }
                aria-label="Previous chronicle"
                className="pressable inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] font-mono text-xs text-[#F5F7FA] hover:border-[#93C5FD]/60"
              >
                &larr;
              </button>
              <button
                type="button"
                onClick={() =>
                  setGalIdx((p) => (p < highlights.length - 1 ? p + 1 : 0))
                }
                aria-label="Next chronicle"
                className="pressable inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] font-mono text-xs text-[#F5F7FA] hover:border-[#93C5FD]/60"
              >
                &rarr;
              </button>
            </div>
            <span className="font-mono text-[10px] text-[#8F9BB0]">
              0{galIdx + 1} / 0{highlights.length}
            </span>
          </div>
        )}
      </div>

      {/* Column 2: Verified Certifications (4 cols) */}
      <div className="cosmic-panel flex flex-col justify-between rounded-2xl p-5 lg:col-span-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#93C5FD]">
              Verified Credentials
            </span>
            <div className="flex items-center gap-2">
              {certs.length > 1 && (
                <button
                  type="button"
                  onClick={() => setCertPaused((p) => !p)}
                  aria-pressed={certPaused}
                  aria-label={
                    certPaused
                      ? "Resume credentials rotation"
                      : "Pause credentials rotation"
                  }
                  className="pressable inline-flex h-7 items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-2.5 font-mono text-[10px] uppercase text-[#C7D0DF] hover:border-white/30"
                >
                  {certPaused ? (
                    <>
                      <FiPlay
                        className="h-2.5 w-2.5 text-[#93C5FD]"
                        aria-hidden="true"
                      />
                      <span>Play</span>
                    </>
                  ) : (
                    <>
                      <FiPause
                        className="h-2.5 w-2.5 text-[#93C5FD]"
                        aria-hidden="true"
                      />
                      <span>Pause</span>
                    </>
                  )}
                </button>
              )}
              <Link
                href="/certificates"
                className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C7D0DF] hover:text-[#93C5FD]"
              >
                <span>All</span>
                <FiArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {activeCert ? (
            <div className="mt-4 rounded-xl border border-white/10 bg-[#040507]/60 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-mono text-[10px] uppercase tracking-wider text-[#8F9BB0]">
                  {activeCert.issuer}
                </span>
                <FiAward
                  className="h-4 w-4 shrink-0 text-[#93C5FD]"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-2.5 line-clamp-2 font-serif text-2xl italic leading-snug text-[#F5F7FA]">
                {activeCert.title}
              </h3>
              <p className="mt-2 font-mono text-[11px] text-[#8F9BB0]">
                Issued {activeCert.issueDate}
                {activeCert.expiryDate ? ` - ${activeCert.expiryDate}` : ""}
              </p>

              <div className="mt-4 flex items-center gap-4 border-t border-white/10 pt-3 font-mono text-[11px]">
                {activeCert.credentialUrl && (
                  <a
                    href={activeCert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#C7D0DF] hover:text-[#93C5FD]"
                  >
                    <span>Verify</span>
                    <FiExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
                <a
                  href={activeCert.file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#C7D0DF] hover:text-[#93C5FD]"
                >
                  <span>PDF</span>
                  <FiFileText className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            <p className="mt-6 text-sm text-[#8F9BB0]">
              No certifications loaded.
            </p>
          )}
        </div>

        {certs.length > 1 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
            <div className="flex items-center gap-1.5">
              {certs.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCertIdx(idx)}
                  aria-label={`Show certificate ${idx + 1}`}
                  aria-pressed={idx === certIdx}
                  className={`h-2 rounded-full transition-all ${
                    idx === certIdx
                      ? "w-6 bg-[#93C5FD]"
                      : "w-2 bg-white/20 hover:bg-white/45"
                  }`}
                />
              ))}
            </div>
            <span className="font-mono text-[10px] text-[#8F9BB0]">
              0{certIdx + 1} / 0{certs.length}
            </span>
          </div>
        )}
      </div>

      {/* Column 3: Engineering Dossier (CV) & Direct Signal (3 cols) */}
      <div className="cosmic-panel flex flex-col justify-between rounded-2xl p-5 lg:col-span-3">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#93C5FD]">
            <FiFileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Engineering Dossier</span>
          </div>
          <h3 className="mt-3 font-serif text-2xl italic leading-tight text-[#F5F7FA]">
            Curriculum Vitae &amp; Direct Signal.
          </h3>
          <p className="mt-2.5 text-xs leading-relaxed text-[#C7D0DF]">
            Informatics Engineering (GPA 3.83), production deployments, AI agent
            architectures, and full technical stack in one PDF.
          </p>

          <div className="mt-4 rounded-xl border border-white/10 bg-[#040507]/60 p-3.5">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-[#8F9BB0]">
              Direct Email
            </span>
            <a
              href="mailto:work@saefulrohman.dev"
              className="mt-1 block truncate font-mono text-xs text-[#93C5FD] hover:underline"
            >
              work@saefulrohman.dev
            </a>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-3.5">
          <a
            href="/files/Saeful_Rohman_Curriculum_Vitae_Software_Engineer.pdf"
            download="Saeful_Rohman_Curriculum_Vitae_Software_Engineer.pdf"
            className="pressable inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#F5F7FA] px-4 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#040507] hover:bg-[#93C5FD]"
          >
            <FiDownload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download CV</span>
          </a>
          <a
            href="/files/Saeful_Rohman_Curriculum_Vitae_Software_Engineer.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="pressable inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F7FA] hover:border-white/35"
          >
            <FiExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Preview PDF</span>
          </a>
        </div>
      </div>
    </div>
  );
}
