import { routing } from "@/i18n/routing";
import type { Locale, Profile } from "@/lib/content/types";

export const SITE_URL = "https://petitlang.fyi";

/** Absolute URL of `path` (starting and ending with "/") in `locale`. */
export function localeUrl(path: string, locale: Locale): string {
  return `${SITE_URL}/${locale}${path === "/" ? "/" : path}`;
}

/** Canonical URL plus hreflang links to every language version of a page. */
export function alternates(path: string, locale: Locale) {
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, localeUrl(path, l)]),
  ) as Record<Locale, string>;
  return {
    canonical: localeUrl(path, locale),
    languages: {
      ...languages,
      "x-default": localeUrl(path, routing.defaultLocale),
    },
  };
}

/** schema.org Person for the home page. */
export function personJsonLd(profile: Profile, locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.fullName,
    jobTitle: profile.headline,
    description: profile.about,
    email: `mailto:${profile.email}`,
    url: localeUrl("/", locale),
    homeLocation: { "@type": "Place", name: profile.location },
    sameAs: [profile.linkedinUrl, profile.githubUrl],
  };
}
