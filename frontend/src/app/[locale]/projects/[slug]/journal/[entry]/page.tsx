import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { JournalEntryView } from "@/features/journal/JournalEntryView";
import { entryPath } from "@/features/journal/journal";
import { getContentSource } from "@/lib/content";
import type { Locale } from "@/lib/content/types";
import { journalParams } from "@/lib/journal-pages";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

type Params = { locale: Locale; slug: string; entry: string };

export function generateStaticParams() {
  return journalParams(getContentSource());
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/projects/[slug]/journal/[entry]">): Promise<Metadata> {
  const { locale, slug, entry: id } = (await params) as Params;
  const entry = await getContentSource().getJournalEntry(slug, id, locale);
  if (!entry) return {};
  return pageMetadata({
    title: entry.title,
    description: entry.gist,
    path: entryPath(slug, id),
    locale,
  });
}

export default async function JournalEntryPage({
  params,
}: PageProps<"/[locale]/projects/[slug]/journal/[entry]">) {
  const { locale, slug, entry: id } = (await params) as Params;
  setRequestLocale(locale);
  const content = getContentSource();
  const [entry, journal] = await Promise.all([
    content.getJournalEntry(slug, id, locale),
    content.getJournal(slug, locale),
  ]);
  if (!entry) notFound();
  return (
    <JournalEntryView
      projectSlug={slug}
      entry={entry}
      journal={journal}
      locale={locale}
    />
  );
}
