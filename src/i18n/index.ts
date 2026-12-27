import { en, type Dictionary } from "./en";
import { id } from "./id";
import type { Locale } from "./config";

/**
 * Server-only dictionary lookup. Keep this import out of client components so
 * neither language bundle is shipped to the browser; pass only the message
 * slices an island actually needs.
 */
export function getDictionary(locale: Locale): Dictionary {
  return locale === "id" ? id : en;
}

export type { Dictionary };
export type { Locale };
