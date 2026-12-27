"use client";

import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import type { Project } from "@/data/projects";
import { formatTimeline } from "@/lib/project-api";
import CosmicCard from "@/components/cosmos/cosmic-card";
import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";

export default function ProjectCard({
  project,
  index,
  locale,
  messages,
}: {
  project: Project;
  index: number;
  locale: Locale;
  messages: Dictionary["work"]["card"];
}) {
  return (
    <Link
      href={localePath(`/work/${project.slug}`, locale)}
      className="block h-full rounded-2xl"
      aria-label={`${project.title}, ${messages.inspect}`}
    >
      <CosmicCard
        as="article"
        maxTilt={3.5}
        className="cosmic-panel h-full rounded-2xl"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#07090F]">
          {project.images?.[0] ? (
            <Image
              src={project.images[0].url}
              alt={project.images[0].alt || `${messages.thumbnailPrefix} ${project.title}`}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              sizes="(max-width: 768px) 100vw, 33vw"
              priority={index < 2}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F1626] to-[#040507] p-6">
              <span className="font-mono text-xs text-[#8F9BB0]">
                {String(index + 1).padStart(2, "0")} / {project.kind}
              </span>
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040507]/78 via-transparent to-transparent"
          />
          <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-[#05080F]/92 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C7D0DF]">
            {project.kind}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-6">
          <div>
            <p className="font-mono text-xs text-[#8F9BB0]">
              {formatTimeline(
                project.startDate,
                project.endDate,
                project.status,
                locale
              )}
            </p>
            <h3 className="mt-2 font-serif text-3xl italic leading-tight text-[#F5F7FA] transition-colors group-hover:text-[#93C5FD]">
              {project.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#C7D0DF]">
              {project.tagline}
            </p>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {project.technologies.slice(0, 5).map((s) => (
                <li
                  key={s}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-[#C7D0DF]"
                >
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#C7D0DF] group-hover:text-[#F5F7FA]">
            <span>{messages.inspect}</span>
            <FiArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 text-[#93C5FD] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </div>
        </div>
      </CosmicCard>
    </Link>
  );
}
