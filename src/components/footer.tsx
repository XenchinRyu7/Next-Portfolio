import Link from "next/link";
import CosmicEmblem from "@/components/cosmic-emblem";
import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";

const sitemapLinks = [
  { key: "home", href: "/" },
  { key: "work", href: "/work" },
  { key: "gallery", href: "/gallery" },
  { key: "credentials", href: "/certificates" },
  { key: "about", href: "/about" },
  { key: "contact", href: "/contact" },
] as const;

const externalLinks = [
  { label: "GitHub", href: "https://github.com/XenchinRyu7" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/saeful-rohman" },
  { label: "Instagram", href: "https://www.instagram.com/saefulrdevs/" },
  { label: "Google Developer", href: "http://g.dev/SaefulR" },
  {
    label: "Cloud Skills Boost",
    href: "https://www.cloudskillsboost.google/public_profiles/c05ccf07-66ab-4eb8-abce-2cc38a173704",
  },
];

export default function Footer({
  locale,
  messages,
}: {
  locale: Locale;
  messages: Dictionary["footer"];
}) {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#040507]/96 text-[#F5F7FA]">
      <div className="w-full px-5 py-14 pb-24 md:px-10 md:py-20 md:pb-24 xl:px-14">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <CosmicEmblem className="h-8 w-8 text-[#F5F7FA]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#93C5FD]">
                {messages.signalLabel}
              </span>
            </div>
            <h2 className="display-1 mt-6 text-[clamp(2.4rem,5vw,4.5rem)] leading-[0.94]">
              {messages.headingBefore}{" "}
              <span className="text-[#93C5FD]">{messages.headingAccent}</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#8F9BB0]">
              {messages.paragraph}
            </p>
            <a
              href="mailto:work@saefulrohman.dev"
              className="mt-6 inline-flex items-center gap-2 border-b border-white/30 pb-1 font-mono text-sm text-[#F5F7FA] transition-colors hover:border-[#93C5FD] hover:text-[#93C5FD]"
            >
              work@saefulrohman.dev
            </a>
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8F9BB0]">
              {messages.coordinatesLabel}
            </p>
            <ul className="mt-5 space-y-3 text-sm">
              {sitemapLinks.map((item) => (
                <li key={item.key}>
                  <Link
                    href={localePath(item.href, locale)}
                    className="text-[#C7D0DF] transition-colors hover:text-[#F5F7FA]"
                  >
                    {messages.links[item.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8F9BB0]">
              {messages.externalLabel}
            </p>
            <ul className="mt-5 space-y-3 text-sm">
              {externalLinks.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#C7D0DF] transition-colors hover:text-[#93C5FD]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#8F9BB0] sm:flex-row sm:items-end">
          <p className="font-mono uppercase tracking-[0.14em]">
            &copy; {new Date().getFullYear()} Saeful Rohman &middot; {messages.copyright}
          </p>
          <p className="font-serif text-4xl italic leading-none text-white/40 md:text-6xl">
            {messages.tagline}
          </p>
        </div>
      </div>
    </footer>
  );
}
