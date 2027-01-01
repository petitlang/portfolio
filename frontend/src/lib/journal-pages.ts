import {
  hasTimeline,
  type JournalTeaser,
  teaser,
} from "@/features/journal/journal";
import type {
  ContentSource,
  Locale,
  ProjectSummary,
} from "@/lib/content/types";

/** What each project card says about its journal, by project slug. */
export async function journalTeasers(
  source: ContentSource,
  projects: ProjectSummary[],
  locale: Locale,
): Promise<Record<string, JournalTeaser | null>> {
  const rows = await Promise.all(
    projects.map(async ({ slug }) => [
      slug,
      teaser(await source.getJournal(slug, locale)),
    ]),
  );
  return Object.fromEntries(rows);
}

/** Entries that have their own page: those of projects that show a timeline. */
export async function journalPages(
  source: ContentSource,
): Promise<{ slug: string; entry: string }[]> {
  const slugs = await source.getProjectSlugs();
  const journals = await Promise.all(
    slugs.map(async (slug) => ({
      slug,
      entries: await source.getJournal(slug, "en"),
    })),
  );
  return journals
    .filter(({ entries }) => hasTimeline(entries))
    .flatMap(({ slug, entries }) =>
      entries.map((e) => ({ slug, entry: e.id })),
    );
}

/** Names the page that stands in for a site without a single journal. */
export const PLACEHOLDER = "_";

/**
 * The entry pages to build. A static export refuses a route without any page,
 * so a site without journals builds a placeholder, which
 * scripts/drop-placeholder-pages.mjs then removes.
 */
export async function journalParams(
  source: ContentSource,
): Promise<{ slug: string; entry: string }[]> {
  const pages = await journalPages(source);
  return pages.length > 0 ? pages : [{ slug: PLACEHOLDER, entry: PLACEHOLDER }];
}
