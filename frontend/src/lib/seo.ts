import type { Metadata, MetadataRoute } from "next";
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

const SITE_NAME = "Mouzheng LI";

const OG_LOCALE = {
  fr: "fr_FR",
  en: "en_GB",
  zh: "zh_CN",
} as const satisfies Record<Locale, string>;

/** Title, description, canonical, hreflang and Open Graph for one page. */
export function pageMetadata({
  title,
  absoluteTitle = false,
  description,
  path,
  locale,
}: {
  title: string;
  absoluteTitle?: boolean;
  description: string;
  path: string;
  locale: Locale;
}): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: alternates(path, locale),
    openGraph: {
      type: "website",
      title: absoluteTitle ? title : `${title} · ${SITE_NAME}`,
      description,
      url: localeUrl(path, locale),
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale],
      images: [{ url: "/og.png", width: 1200, height: 630 }],
    },
  };
}

/** Every page of the site in every language, for sitemap.xml. */
export function sitemapEntries(projectSlugs: string[]): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/projects/",
    ...projectSlugs.map((slug) => `/projects/${slug}/`),
    "/cv/",
    "/ops/",
  ];
  return paths.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: localeUrl(path, locale),
      alternates: { languages: alternates(path, locale).languages },
    })),
  );
}
