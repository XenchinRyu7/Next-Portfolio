export type Locale = "en" | "id";

export const localeMeta: Record<
  Locale,
  { htmlLang: string; ogLocale: string; hreflang: string }
> = {
  en: {
    htmlLang: "en",
    ogLocale: "en_US",
    hreflang: "en",
  },
  id: {
    htmlLang: "id",
    ogLocale: "id_ID",
    hreflang: "id",
  },
};

/** Prefix an internal path for the active locale. Hash, mailto and external URLs are untouched. */
export function localePath(href: string, locale: Locale): string {
  if (locale === "en") return href;
  if (
    !href.startsWith("/") ||
    href.startsWith("//") ||
    href.startsWith("/#")
  ) {
    return href;
  }
  if (href === "/") return "/id";
  if (href === "/id" || href.startsWith("/id/")) return href;
  return `/id${href}`;
}

/** Remove the `/id` prefix from a pathname so it can be paired across locales. */
export function stripLocalePath(pathname: string): string {
  if (pathname === "/id" || pathname === "/id/") return "/";
  if (pathname.startsWith("/id/")) return pathname.slice(3) || "/";
  return pathname || "/";
}

/** Build the equivalent pathname in the target locale, preserving the current route. */
export function switchLocalePath(pathname: string, target: Locale): string {
  const base = stripLocalePath(pathname);
  return localePath(base, target);
}
