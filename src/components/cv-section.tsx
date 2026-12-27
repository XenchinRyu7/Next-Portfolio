"use client";

import React from "react";
import { FiDownload, FiExternalLink, FiFileText } from "react-icons/fi";
import CosmicCard from "@/components/cosmos/cosmic-card";
import type { Dictionary } from "@/i18n";

export default function CVSection({
  messages,
}: {
  messages: Dictionary["cv"];
}) {
  return (
    <section
      suppressHydrationWarning
      className="border-t border-white/10 py-16 md:py-24"
    >
      <div className="w-full px-5 md:px-10 xl:px-14">
        <CosmicCard
          maxTilt={2}
          className="cosmic-panel rounded-3xl p-6 md:p-10 xl:p-12"
        >
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-7">
              <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#93C5FD]">
                <FiFileText className="h-4 w-4" aria-hidden="true" />
                <span>{messages.kicker}</span>
              </div>
              <h3 className="mt-3 font-serif text-3xl italic text-[#F5F7FA] md:text-4xl">
                {messages.title}
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#C7D0DF] md:text-base">
                {messages.paragraph}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row md:col-span-5 md:justify-end">
              <a
                href="/files/Saeful_Rohman_Curriculum_Vitae_Software_Engineer.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="pressable inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[#F5F7FA] hover:border-white/35"
              >
                <FiExternalLink className="h-4 w-4" aria-hidden="true" />
                <span>{messages.previewPdf}</span>
              </a>
              <a
                href="/files/Saeful_Rohman_Curriculum_Vitae_Software_Engineer.pdf"
                download="Saeful_Rohman_Curriculum_Vitae_Software_Engineer.pdf"
                className="pressable inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#F5F7FA] px-6 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#040507] hover:bg-[#93C5FD]"
              >
                <FiDownload className="h-4 w-4" aria-hidden="true" />
                <span>{messages.downloadCv}</span>
              </a>
            </div>
          </div>
        </CosmicCard>
      </div>
    </section>
  );
}
