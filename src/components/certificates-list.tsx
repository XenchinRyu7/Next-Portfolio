"use client";

import React, { useState } from "react";
import {
  FiSearch,
  FiAward,
  FiExternalLink,
  FiFileText,
  FiInbox,
} from "react-icons/fi";
import type { Certificate } from "@/lib/certificate-api";
import CosmicCard from "@/components/cosmos/cosmic-card";
import type { Dictionary } from "@/i18n";

export default function CertificatesList({
  initialItems,
  messages,
}: {
  initialItems: Certificate[];
  messages: Dictionary["certificates"];
}) {
  const [search, setSearch] = useState("");

  const filteredItems = initialItems.filter((cert) => {
    const terms =
      `${cert.title} ${cert.issuer} ${cert.credentialId ?? ""}`.toLowerCase();
    return terms.includes(search.toLowerCase());
  });

  return (
    <div className="space-y-10">
      <div className="relative w-full max-w-md">
        <label htmlFor="certificates-search" className="sr-only">
          {messages.searchAria}
        </label>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#8F9BB0]"
        >
          <FiSearch className="h-4 w-4" />
        </span>
        <input
          id="certificates-search"
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={messages.searchPlaceholder}
          className="cosmic-panel min-h-[46px] w-full rounded-full py-3 pl-11 pr-16 text-sm text-[#F5F7FA] placeholder:text-[#8F9BB0]/70 focus:border-[#93C5FD] focus:outline-none"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute inset-y-0 right-4 flex items-center px-2 font-mono text-xs text-[#8F9BB0] hover:text-[#F5F7FA]"
          >
            {messages.clear}
          </button>
        )}
      </div>

      {filteredItems.length === 0 ? (
        <div className="cosmic-panel flex flex-col items-center justify-center rounded-2xl border-dashed py-16 text-center">
          <FiInbox className="mb-4 h-9 w-9 text-[#8F9BB0]" aria-hidden="true" />
          <p className="text-base text-[#C7D0DF]">
            {messages.noMatch} &ldquo;{search}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setSearch("")}
            className="pressable mt-4 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2 font-mono text-xs uppercase tracking-[0.14em] text-[#F5F7FA] hover:border-[#93C5FD]/60"
          >
            {messages.resetFilter}
          </button>
        </div>
      ) : (
        <div
          data-card-grid
          className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 xl:gap-6"
        >
          {filteredItems.map((cert) => (
            <CosmicCard
              key={cert.id}
              as="article"
              maxTilt={3.8}
              className="cosmic-panel min-h-[224px] rounded-2xl p-6 md:p-7"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate font-mono text-[11px] uppercase tracking-wider text-[#93C5FD]">
                    {cert.issuer}
                  </span>
                  <FiAward
                    className="h-4 w-4 shrink-0 text-[#8F9BB0] transition-colors group-hover:text-[#93C5FD]"
                    aria-hidden="true"
                  />
                </div>
                <h2 className="mt-3.5 font-serif text-2xl italic leading-snug text-[#F5F7FA] md:text-[26px]">
                  {cert.title}
                </h2>
              </div>

              <div className="mt-6 flex items-end justify-between border-t border-white/10 pt-4">
                <div>
                  <span className="block font-mono text-[10px] text-[#8F9BB0]">
                    ID: {cert.credentialId ?? messages.verifiedLabel}
                  </span>
                  <span className="font-mono text-xs text-[#C7D0DF]">
                    {cert.issueDate}
                    {cert.expiryDate ? ` - ${cert.expiryDate}` : ""}
                  </span>
                </div>

                <div className="flex items-center gap-3 font-mono text-xs">
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#C7D0DF] transition-colors hover:text-[#93C5FD]"
                    >
                      <span>{messages.verify}</span>
                      <FiExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                  <a
                    href={cert.file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#C7D0DF] transition-colors hover:text-[#93C5FD]"
                  >
                    <span>{messages.pdf}</span>
                    <FiFileText className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </CosmicCard>
          ))}
        </div>
      )}
    </div>
  );
}
