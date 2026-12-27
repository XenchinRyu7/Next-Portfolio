"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FiSearch, FiCalendar, FiInbox } from "react-icons/fi";
import type { GalleryItem } from "@/lib/gallery-api";
import ProjectGallery from "@/components/project-gallery";
import CosmicCard from "@/components/cosmos/cosmic-card";
import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";

export default function GalleryList({
  initialItems,
  locale,
  messages,
  viewerMessages,
}: {
  initialItems: GalleryItem[];
  locale: Locale;
  messages: Dictionary["gallery"];
  viewerMessages: Dictionary["galleryViewer"];
}) {
  const [search, setSearch] = useState("");

  const filteredItems = initialItems.filter((item) => {
    const terms = `${item.title} ${item.description} ${item.date}`.toLowerCase();
    return terms.includes(search.toLowerCase());
  });

  return (
    <div className="space-y-12">
      <div className="relative w-full max-w-md">
        <label htmlFor="gallery-search" className="sr-only">
          {messages.searchAria}
        </label>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#8F9BB0]"
        >
          <FiSearch className="h-4 w-4" />
        </span>
        <input
          id="gallery-search"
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
          className="relative ml-2 space-y-10 border-l border-white/15 py-2 pl-6 md:ml-4 md:space-y-12 md:pl-10"
        >
          {filteredItems.map((item) => (
            <div key={item.id} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[31px] top-8 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#93C5FD] bg-[#040507] shadow-[0_0_12px_rgba(147,197,253,0.5)] md:-left-[47px]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#93C5FD]" />
              </span>

              <CosmicCard
                as="article"
                maxTilt={1.8}
                className="cosmic-panel rounded-3xl p-6 md:p-8"
              >
                <div className="grid grid-cols-12 items-start gap-6 xl:gap-8">
                  <div className="col-span-12 lg:col-span-4">
                    <div className="flex items-center gap-2 font-mono text-xs text-[#93C5FD]">
                      <FiCalendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{item.date}</span>
                    </div>
                    <h2 className="mt-2.5 font-serif text-3xl italic leading-tight text-[#F5F7FA] xl:text-4xl">
                      {item.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#C7D0DF] md:text-base">
                      {item.description}
                    </p>
                    <div className="mt-6">
                      <Link
                        href={localePath(`/gallery/${item.id}`, locale)}
                        className="pressable inline-flex min-h-[42px] items-center rounded-full border border-white/15 bg-white/[0.04] px-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F7FA] hover:border-[#93C5FD]/60 hover:text-[#93C5FD]"
                      >
                        {messages.viewDetails}
                      </Link>
                    </div>
                  </div>

                  <div className="col-span-12 lg:col-span-8">
                    <ProjectGallery
                      images={item.images}
                      title={item.title}
                      maxImages={4}
                      messages={viewerMessages}
                    />
                  </div>
                </div>
              </CosmicCard>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
