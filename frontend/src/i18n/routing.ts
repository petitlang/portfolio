import { defineRouting } from "next-intl/routing";
import { LOCALES, type Locale } from "@/lib/content/types";

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: "fr",
  localePrefix: "always",
});

const HTML_LANG = {
  fr: "fr",
  en: "en",
  zh: "zh-Hans",
} as const satisfies Record<Locale, string>;

/** Value for `<html lang>`: Chinese content is Simplified Chinese. */
export function htmlLang(locale: Locale): (typeof HTML_LANG)[Locale] {
  return HTML_LANG[locale];
}

/** Each language named in itself, as shown in the language switcher. */
export const LOCALE_NAMES = {
  fr: "Français",
  en: "English",
  zh: "中文",
} as const satisfies Record<Locale, string>;
