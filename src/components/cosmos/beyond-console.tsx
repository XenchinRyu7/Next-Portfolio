"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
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
import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";

/**
 * Grand full-width vertical Emergence Sequence (Chapter 06 · Beyond).
 * Spacious Field Chronicles split theater -> full-bleed Verified Credentials
 * marquee ticker -> Engineering CV Dossier -> Grand Open Transmission CTA.
 */
export default function BeyondConsole({
  galleryItems,
  certificates,
  locale,
  messages,
}: {
  galleryItems: GalleryItem[];
  certificates: Certificate[];
  locale: Locale;
  messages: Dictionary["beyond"];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const teaserItems = (galleryItems || []).slice(0, 3);
  const activeItem = teaserItems[activeIndex] || teaserItems[0];
  const repeatedCerts =
    certificates && certificates.length > 0
      ? [...certificates, ...certificates]
      : [];

  return (
    <div className="w-full space-y-28 md:space-y-40">
      {/* 1. Spacious Full-Width Field Chronicles Theater */}
      {teaserItems.length > 0 && (
        <div className="w-full px-5 md:px-10 xl:px-16">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="label text-[#93C5FD]">{messages.fieldChroniclesLabel}</p>
              <h3 className="display-1 mt-3 text-[clamp(2.6rem,6vw,5.4rem)]">
                {messages.fieldTitleBefore}{" "}
                <span className="not-italic text-[#C7D0DF]">
                  {messages.fieldTitleAccent}
                </span>
              </h3>
            </div>
            <p className="max-w-lg text-base leading-relaxed text-[#C7D0DF] md:text-lg">
              {messages.fieldParagraph}
            </p>
          </div>

          {/* Desktop Widescreen Split Grid */}
          <div className="hidden w-full grid-cols-12 items-stretch gap-8 lg:grid xl:gap-10">
            <div className="col-span-7 flex flex-col">
              <div className="cosmic-panel relative aspect-[16/10] w-full overflow-hidden rounded-3xl">
                {teaserItems.map((item, idx) => (
                  <div
                    key={`img-${item.id}`}
                    className={clsx(
                      "absolute inset-0 transition-[opacity,transform] duration-500 ease-out",
                      idx === activeIndex
                        ? "opacity-100 scale-100"
                        : "pointer-events-none opacity-0 scale-[1.02]"
                    )}
                    aria-hidden={idx !== activeIndex}
                  >
                    {item.images?.[0] && (
                      <Image
                        src={item.images[0].url}
                        alt={item.images[0].alt || item.title}
                        fill
                        className="object-cover"
                        sizes="60vw"
                      />
                    )}
                  </div>
                ))}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#040507]/95 via-[#040507]/70 to-transparent p-8">
                  <div className="flex items-center gap-2 font-mono text-xs text-[#93C5FD]">
                    <FiCalendar className="h-4 w-4" aria-hidden="true" />
                    <span>{activeItem.date}</span>
                  </div>
                  <h4 className="mt-2 font-serif text-3xl italic text-[#F5F7FA] xl:text-4xl">
                    {activeItem.title}
                  </h4>
                </div>
              </div>
            </div>

            <div className="col-span-5 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                {teaserItems.map((item, idx) => {
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => setActiveIndex(idx)}
                      aria-pressed={isSelected}
                      className={clsx(
                        "pressable cosmic-panel w-full rounded-2xl p-6 text-left transition-[background-color,border-color] duration-150 xl:p-7",
                        isSelected
                          ? "border-[#93C5FD]/70 bg-[#0D1424]/92 shadow-[0_0_32px_rgba(147,197,253,0.12)]"
                          : "hover:border-white/25"
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-xs text-[#93C5FD]">
                          0{idx + 1}
                        </span>
                        <span className="font-mono text-xs text-[#8F9BB0]">
                          {item.date}
                        </span>
                      </div>
                      <h4 className="mt-2.5 font-serif text-2xl italic text-[#F5F7FA] xl:text-3xl">
                        {item.title}
                      </h4>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#C7D0DF] xl:text-base">
                        {item.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <Link
                  href={localePath("/gallery", locale)}
                  className="pressable cosmic-panel inline-flex min-h-[46px] items-center gap-2.5 rounded-full px-6 py-3 font-mono text-xs uppercase tracking-[0.15em] text-[#F5F7FA] hover:border-[#93C5FD]/60 hover:text-[#93C5FD]"
                >
                  <span>{messages.openFullGallery}</span>
                  <FiArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Mobile Carousel */}
          <div className="space-y-5 lg:hidden">
            <div className="cosmic-panel overflow-hidden rounded-2xl">
              <div className="relative aspect-[16/10] w-full bg-[#060911]">
                {activeItem.images?.[0] && (
                  <Image
                    src={activeItem.images[0].url}
                    alt={activeItem.images[0].alt || activeItem.title}
                    fill
                    className="object-cover"
                    sizes="100vw"
                  />
                )}
                <div className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-[#040507]/85 px-3 py-1 font-mono text-xs text-[#F5F7FA]">
                  {activeIndex + 1} / {teaserItems.length}
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-center gap-2 font-mono text-xs text-[#93C5FD]">
                  <FiCalendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{activeItem.date}</span>
                </div>
                <h4 className="mt-2 font-serif text-2xl italic text-[#F5F7FA]">
                  {activeItem.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#C7D0DF]">
                  {activeItem.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev > 0 ? prev - 1 : teaserItems.length - 1
                    )
                  }
                  aria-label={messages.previousChronicleAria}
                  className="pressable cosmic-panel inline-flex h-11 w-11 items-center justify-center rounded-full font-mono text-sm text-[#F5F7FA]"
                >
                  &larr;
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev < teaserItems.length - 1 ? prev + 1 : 0
                    )
                  }
                  aria-label={messages.nextChronicleAria}
                  className="pressable cosmic-panel inline-flex h-11 w-11 items-center justify-center rounded-full font-mono text-sm text-[#F5F7FA]"
                >
                  &rarr;
                </button>
              </div>

              <Link
                href={localePath("/gallery", locale)}
                className="pressable cosmic-panel inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 font-mono text-xs uppercase tracking-[0.14em] text-[#F5F7FA]"
              >
                <span>{messages.fullGallery}</span>
                <FiArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 2. Full-Width Edge-to-Edge Verified Certifications Marquee */}
      {repeatedCerts.length > 0 && (
        <div className="w-full overflow-hidden border-t border-white/10 pt-24 md:pt-32">
          <div className="mb-12 flex w-full flex-col justify-between gap-6 px-5 md:flex-row md:items-end md:px-10 xl:px-16">
            <div>
              <p className="label text-[#93C5FD]">{messages.credentialsLabel}</p>
              <h3 className="display-1 mt-3 text-[clamp(2.6rem,6vw,5.2rem)]">
                {messages.credentialsTitleBefore}{" "}
                <span className="not-italic text-[#C7D0DF]">
                  {messages.credentialsTitleAccent}
                </span>
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-pressed={paused}
                aria-label={
                  paused ? messages.resumeAria : messages.pauseAria
                }
                className="pressable cosmic-panel inline-flex h-11 items-center gap-2 rounded-full px-5 font-mono text-xs uppercase tracking-[0.14em] text-[#C7D0DF] hover:border-white/30 hover:text-[#F5F7FA]"
              >
                {paused ? (
                  <>
                    <FiPlay
                      className="h-3.5 w-3.5 text-[#93C5FD]"
                      aria-hidden="true"
                    />
                    <span>{messages.resumeLabel}</span>
                  </>
                ) : (
                  <>
                    <FiPause
                      className="h-3.5 w-3.5 text-[#93C5FD]"
                      aria-hidden="true"
                    />
                    <span>{messages.pauseLabel}</span>
                  </>
                )}
              </button>

              <Link
                href={localePath("/certificates", locale)}
                className="pressable cosmic-panel inline-flex h-11 items-center rounded-full px-6 font-mono text-xs uppercase tracking-[0.14em] text-[#F5F7FA] hover:border-[#93C5FD]/60 hover:text-[#93C5FD]"
              >
                {messages.viewAllCredentials}
              </Link>
            </div>
          </div>

          <div className="relative w-full overflow-hidden border-y border-white/10 bg-[#040507]/90 py-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#040507] to-transparent md:w-32"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#040507] to-transparent md:w-32"
            />

            <div
              data-paused={paused}
              className="marquee-track flex w-max gap-6 px-6 hover:[animation-play-state:paused]"
            >
              {repeatedCerts.map((cert, index) => (
                <article
                  key={`${cert.id}-${index}`}
                  className="cosmic-panel flex h-[224px] w-[340px] flex-col justify-between rounded-2xl p-7 transition-colors duration-200 hover:border-white/25 md:w-[420px]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="truncate font-mono text-xs uppercase tracking-wider text-[#8F9BB0]">
                        {cert.issuer}
                      </span>
                      <FiAward
                        className="h-4 w-4 shrink-0 text-[#93C5FD]"
                        aria-hidden="true"
                      />
                    </div>
                    <h4 className="mt-3.5 line-clamp-2 font-serif text-2xl italic leading-snug text-[#F5F7FA]">
                      {cert.title}
                    </h4>
                  </div>

                  <div className="flex items-end justify-between border-t border-white/10 pt-4">
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-[#8F9BB0]">
                        {messages.issuedLabel}
                      </span>
                      <span className="font-mono text-xs text-[#C7D0DF]">
                        {cert.issueDate}
                        {cert.expiryDate ? ` - ${cert.expiryDate}` : ""}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 font-mono text-xs">
                      {cert.credentialUrl && (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#C7D0DF] transition-colors hover:text-[#93C5FD]"
                        >
                          <span>{messages.verifyLabel}</span>
                          <FiExternalLink
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </a>
                      )}
                      <a
                        href={cert.file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#C7D0DF] transition-colors hover:text-[#93C5FD]"
                      >
                        <span>{messages.pdfLabel}</span>
                        <FiFileText
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. Full-Width Engineering Dossier (CV) + Grand Open Transmission CTA */}
      <div className="w-full space-y-12 px-5 md:space-y-16 md:px-10 xl:px-16">
        <div className="cosmic-panel grid w-full grid-cols-1 items-center gap-8 rounded-3xl p-8 md:grid-cols-12 md:p-12 xl:p-14">
          <div className="md:col-span-7">
            <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.18em] text-[#93C5FD]">
              <FiFileText className="h-4 w-4" aria-hidden="true" />
              <span>{messages.engineeringDossierLabel}</span>
            </div>
            <h3 className="mt-3 font-serif text-3xl italic text-[#F5F7FA] md:text-5xl">
              {messages.dossierTitle}
            </h3>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#C7D0DF]">
              {messages.dossierParagraph}
            </p>
          </div>

          <div className="flex flex-col gap-3.5 sm:flex-row md:col-span-5 md:justify-end">
            <a
              href="/files/Saeful_Rohman_Curriculum_Vitae_Software_Engineer.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="pressable inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 font-mono text-xs uppercase tracking-[0.15em] text-[#F5F7FA] hover:border-white/35"
            >
              <FiExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>{messages.previewPdf}</span>
            </a>
            <a
              href="/files/Saeful_Rohman_Curriculum_Vitae_Software_Engineer.pdf"
              download="Saeful_Rohman_Curriculum_Vitae_Software_Engineer.pdf"
              className="pressable inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#F5F7FA] px-7 py-3 font-mono text-xs font-medium uppercase tracking-[0.15em] text-[#040507] hover:bg-[#93C5FD]"
            >
              <FiDownload className="h-4 w-4" aria-hidden="true" />
              <span>{messages.downloadCv}</span>
            </a>
          </div>
        </div>

        <div className="cosmic-panel w-full rounded-3xl p-8 md:p-14 xl:p-16">
          <p className="label text-[#93C5FD]">{messages.openTransmissionLabel}</p>
          <h3 className="display-1 mt-4 max-w-5xl text-[clamp(3rem,7.8vw,6.8rem)] leading-[0.9]">
            {messages.ctaTitleBefore}{" "}
            <span className="not-italic text-[#93C5FD]">
              {messages.ctaTitleAccent}
            </span>
          </h3>
          <div className="mt-10 grid grid-cols-1 items-end gap-8 md:grid-cols-12">
            <p className="max-w-2xl text-base leading-relaxed text-[#C7D0DF] md:col-span-7 md:text-lg">
              {messages.ctaParagraph}
            </p>
            <div className="flex flex-wrap gap-3.5 md:col-span-5 md:justify-end">
              <a
                href={localePath("/contact", locale)}
                className="pressable inline-flex min-h-[50px] items-center justify-center rounded-full bg-[#F5F7FA] px-8 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.15em] text-[#040507] hover:bg-[#93C5FD]"
              >
                {messages.sendBrief}
              </a>
              <a
                href={localePath("/about", locale)}
                className="pressable inline-flex min-h-[50px] items-center justify-center rounded-full border border-white/20 bg-white/[0.04] px-8 py-3.5 font-mono text-xs uppercase tracking-[0.15em] text-[#F5F7FA] hover:border-[#93C5FD]/60 hover:text-[#93C5FD]"
              >
                {messages.readProfile}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
