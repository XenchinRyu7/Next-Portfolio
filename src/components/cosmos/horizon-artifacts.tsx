import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FiArrowUpRight } from "react-icons/fi";
import type { Project } from "@/data/projects";
import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import { formatTimeline } from "@/lib/project-api";

/**
 * Grand full-width Artifact Showcase (Chapter 05 · Event Horizon).
 * Huge widescreen Flagship Poster on top + large 3-column secondary showcase cards below.
 */
export default function HorizonArtifacts({
  projects,
  locale,
  messages,
}: {
  projects: Project[];
  locale: Locale;
  messages: Dictionary["horizon"];
}) {
  if (!projects || projects.length === 0) {
    return (
      <div className="cosmic-panel rounded-3xl p-14 text-center">
        <p className="text-lg text-[#C7D0DF]">{messages.noArtifacts}</p>
      </div>
    );
  }

  const featured = projects[0];
  const secondary = projects.slice(1, 4);

  return (
    <div className="w-full space-y-8 xl:space-y-10">
      {/* Primary Flagship Widescreen Artifact */}
      <Link
        href={localePath(`/work/${featured.slug}`, locale)}
        className="hover-lift cosmic-panel group grid w-full grid-cols-1 overflow-hidden rounded-3xl lg:grid-cols-12"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#070A11] lg:col-span-7 lg:aspect-auto lg:min-h-[480px] lg:border-b-0 lg:border-r xl:min-h-[540px]">
          {featured.images?.[0] ? (
            <Image
              src={featured.images[0].url}
              alt={featured.images[0].alt || `${featured.title} ${messages.previewWord}`}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 1024px) 100vw, 60vw"
            />
          ) : (
            <div className="flex h-full min-h-[320px] items-center justify-center bg-gradient-to-br from-[#0E1526] to-[#040507] p-10">
              <span className="font-serif text-6xl italic text-white/20">
                {featured.title}
              </span>
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040507]/80 via-transparent to-transparent"
          />
          <div className="absolute left-6 top-6 flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-[#93C5FD]/50 bg-[#05080F]/92 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[#93C5FD]">
              {messages.flagship}
            </span>
            <span className="rounded-full border border-white/15 bg-[#05080F]/92 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[#C7D0DF]">
              {featured.kind}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between p-8 md:p-12 xl:p-14 lg:col-span-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#8F9BB0]">
              {featured.role} &middot;{" "}
              {formatTimeline(
                featured.startDate,
                featured.endDate,
                featured.status,
                locale
              )}
            </p>
            <h3 className="display-1 mt-4 text-4xl text-[#F5F7FA] transition-colors group-hover:text-[#93C5FD] md:text-6xl">
              {featured.title}
            </h3>
            <p className="mt-5 text-base leading-relaxed text-[#C7D0DF] md:text-lg">
              {featured.tagline}
            </p>

            <ul className="mt-8 flex flex-wrap gap-2.5">
              {featured.technologies.slice(0, 7).map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-mono text-xs text-[#E2E8F0]"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10 flex items-center justify-between border-t border-white/10 pt-6 font-mono text-xs uppercase tracking-[0.18em] text-[#F5F7FA]">
            <span>{messages.inspect}</span>
            <FiArrowUpRight
              aria-hidden="true"
              className="h-5 w-5 text-[#93C5FD] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </div>
        </div>
      </Link>

      {/* Large Full-Width 3-Column Secondary Artifacts */}
      {secondary.length > 0 && (
        <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-3 xl:gap-8">
          {secondary.map((project, i) => (
            <Link
              key={project.slug}
              href={localePath(`/work/${project.slug}`, locale)}
              className="hover-lift cosmic-panel group flex flex-col overflow-hidden rounded-3xl"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#070A11]">
                {project.images?.[0] ? (
                  <Image
                    src={project.images[0].url}
                    alt={project.images[0].alt || `${project.title} ${messages.previewWord}`}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#0E1526] to-[#040507] p-8">
                    <span className="font-mono text-xs text-[#8F9BB0]">
                      {messages.artifactWord} 0{i + 2} · {project.kind}
                    </span>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040507]/75 via-transparent to-transparent"
                />
                <span className="absolute left-5 top-5 rounded-full border border-white/15 bg-[#05080F]/92 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#C7D0DF]">
                  0{i + 2} · {project.kind}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-7 md:p-9">
                <div>
                  <p className="font-mono text-xs text-[#8F9BB0]">
                    {formatTimeline(
                      project.startDate,
                      project.endDate,
                      project.status,
                      locale
                    )}
                  </p>
                  <h3 className="mt-3 font-serif text-3xl italic leading-tight text-[#F5F7FA] transition-colors group-hover:text-[#93C5FD] xl:text-4xl">
                    {project.title}
                  </h3>
                  <p className="mt-3.5 text-base leading-relaxed text-[#C7D0DF]">
                    {project.tagline}
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-[#C7D0DF]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <FiArrowUpRight
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-[#93C5FD]"
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
