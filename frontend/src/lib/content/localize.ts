import type { I18nText, Locale } from "./types";

export function localize(text: I18nText, locale: Locale): string {
  return text[locale];
}
