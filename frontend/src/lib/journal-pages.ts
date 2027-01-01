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
