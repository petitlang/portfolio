import type { Metadata, MetadataRoute } from "next";
import { entryPath } from "@/features/journal/journal";
import { routing } from "@/i18n/routing";
import { getContentSource } from "@/lib/content";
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

/** The site is named after its owner, as the content source spells it. */
export async function siteName(): Promise<string> {
  return (await getContentSource().getProfile("en")).fullName;
}

const OG_LOCALE = {
  fr: "fr_FR",
  en: "en_GB",
  zh: "zh_CN",
} as const satisfies Record<Locale, string>;

/** Title, description, canonical, hreflang and Open Graph for one page. */
export async function pageMetadata({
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
}): Promise<Metadata> {
  const name = await siteName();
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: alternates(path, locale),
    openGraph: {
      type: "website",
      title: absoluteTitle ? title : `${title} · ${name}`,
      description,
      url: localeUrl(path, locale),
      siteName: name,
      locale: OG_LOCALE[locale],
      images: [{ url: "/og.png", width: 1200, height: 630 }],
    },
  };
}

/** Every page of the site in every language, for sitemap.xml. */
export function sitemapEntries(
  projectSlugs: string[],
  journalPages: { slug: string; entry: string }[] = [],
): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/projects/",
    ...projectSlugs.map((slug) => `/projects/${slug}/`),
    ...journalPages.map(({ slug, entry }) => entryPath(slug, entry)),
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
