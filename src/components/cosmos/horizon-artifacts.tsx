"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import clsx from "clsx";
import { FiArrowUpRight } from "react-icons/fi";
import type { Project } from "@/data/projects";
import { formatTimeline } from "@/lib/project-api";

/**
 * Full-width single-screen Artifact Console (Chapter 05 · Event Horizon).
 * Left rail selects among the flagship projects; right widescreen stage
 * displays the live preview, metadata, tech stack, and case-study entry.
 */
export default function HorizonArtifacts({
  projects,
}: {
  projects: Project[];
}) {
  const [activeIdx, setActiveIdx] = useState(0);

  if (!projects || projects.length === 0) {
    return (
      <div className="cosmic-panel rounded-2xl p-10 text-center">
        <p className="text-base text-[#C7D0DF]">
          No project artifacts are currently indexed. Visit the full work archive
          for updates.
        </p>
      </div>
    );
  }

  const items = projects.slice(0, 4);
  const active = items[activeIdx] || items[0];

  return (
    <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
      {/* Left Selector Rail (4 Artifacts) */}
      <div className="flex flex-col justify-between gap-2.5 lg:col-span-4">
        {items.map((project, idx) => {
          const selected = idx === activeIdx;
          return (
            <button
              key={project.slug}
              type="button"
              onMouseEnter={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
              aria-pressed={selected}
              className={clsx(
                "pressable cosmic-panel flex flex-1 flex-col justify-center rounded-2xl px-5 py-3.5 text-left transition-all duration-150",
                selected
                  ? "border-[#93C5FD]/70 bg-[#0C1322]/92 shadow-[0_0_28px_rgba(147,197,253,0.12)]"
                  : "hover:border-white/25"
              )}
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                <span className={selected ? "text-[#93C5FD]" : "text-[#8F9BB0]"}>
                  0{idx + 1} &middot; {project.kind}
                </span>
                <span className="text-[#8F9BB0]">
                  {formatTimeline(
                    project.startDate,
                    project.endDate,
                    project.status
                  )}
                </span>
              </div>
              <h3 className="mt-1.5 font-serif text-2xl italic leading-tight text-[#F5F7FA] xl:text-[28px]">
                {project.title}
              </h3>
            </button>
          );
        })}
      </div>

      {/* Right Widescreen Stage */}
      <Link
        href={`/work/${active.slug}`}
        className="hover-lift cosmic-panel group grid grid-cols-1 overflow-hidden rounded-3xl lg:col-span-8 xl:grid-cols-12"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#070A11] xl:col-span-7 xl:aspect-auto xl:min-h-[360px] xl:border-b-0 xl:border-r">
          {active.images?.[0] ? (
            <Image
              src={active.images[0].url}
              alt={active.images[0].alt || `${active.title} preview`}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 1280px) 100vw, 50vw"
            />
          ) : (
            <div className="flex h-full min-h-[240px] items-center justify-center bg-gradient-to-br from-[#0E1526] to-[#040507] p-8">
              <span className="font-serif text-4xl italic text-white/20">
                {active.title}
              </span>
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040507]/80 via-transparent to-transparent"
          />
          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#93C5FD]/50 bg-[#040507]/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#93C5FD] backdrop-blur-md">
              Artifact 0{activeIdx + 1}
            </span>
            <span className="rounded-full border border-white/15 bg-[#040507]/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#C7D0DF] backdrop-blur-md">
              {active.kind}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between p-6 md:p-8 xl:col-span-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8F9BB0]">
              {active.role} &middot;{" "}
              {formatTimeline(active.startDate, active.endDate, active.status)}
            </p>
            <h3 className="display-1 mt-2.5 text-3xl text-[#F5F7FA] transition-colors group-hover:text-[#93C5FD] md:text-4xl">
              {active.title}
            </h3>
            <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-[#C7D0DF]">
              {active.tagline}
            </p>

            <ul className="mt-5 flex flex-wrap gap-1.5">
              {active.technologies.slice(0, 6).map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-[#C7D0DF]"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-xs uppercase tracking-[0.16em] text-[#F5F7FA]">
            <span>Inspect case study</span>
            <FiArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 text-[#93C5FD] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </div>
        </div>
      </Link>
    </div>
  );
}
