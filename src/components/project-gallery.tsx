"use client";

import Image from "next/image";
import React, { useState, useEffect } from "react";
import { FiX, FiMaximize2 } from "react-icons/fi";
import type { Dictionary } from "@/i18n";

type ProjectImage = {
  url: string;
  alt?: string;
};

export default function ProjectGallery({
  images,
  title,
  maxImages,
  messages,
}: {
  images: ProjectImage[];
  title: string;
  maxImages?: number;
  messages: Dictionary["galleryViewer"];
}) {
  const [activeImage, setActiveImage] = useState<string | null>(null);

  const displayImages = maxImages ? images.slice(0, maxImages) : images;

  useEffect(() => {
    if (activeImage) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveImage(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeImage]);

  if (!images || images.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {displayImages.map((image, index) => (
          <button
            type="button"
            key={`${image.url}-${index}`}
            onClick={() => setActiveImage(image.url)}
            aria-label={`${messages.inspectPrefix} ${title} ${messages.inspectMid} ${index + 1}`}
            className="group relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-[#0A0D14] text-left transition-colors hover:border-white/25"
          >
            <Image
              src={image.url}
              alt={image.alt ?? `${title} ${messages.screenshotWord} ${index + 1}`}
              fill
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <span className="rounded-full border border-white/20 bg-[#05080F]/92 p-3 text-[#F5F7FA]">
                <FiMaximize2 className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </button>
        ))}
      </div>

      {activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} ${messages.previewSuffix}`}
          onClick={() => setActiveImage(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setActiveImage(null)}
            className="pressable absolute right-5 top-5 z-[110] inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0A0D14] text-[#F5F7FA] hover:bg-white/15"
            aria-label={messages.closeAria}
          >
            <FiX className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-enter relative flex max-h-full max-w-full items-center justify-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeImage}
              alt={`${title} ${messages.enlargedSuffix}`}
              className="max-h-[88vh] max-w-[92vw] select-none rounded-xl border border-white/15 object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </>
  );
}
