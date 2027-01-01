import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ViewTransition } from "react";
import { BackToProject } from "@/features/journal/BackToProject";
import { JournalRail } from "@/features/journal/JournalRail";
import { hasTimeline } from "@/features/journal/journal";
import { getContentSource } from "@/lib/content";
import type { Locale } from "@/lib/content/types";
import { withDateTexts } from "@/lib/dates";

/** Keeps the timeline in place while the entry beside it changes. */
export default async function JournalLayout({
  children,
  params,
}: LayoutProps<"/[locale]/projects/[slug]/journal">) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  setRequestLocale(locale);
  const content = getContentSource();
  const [project, journal] = await Promise.all([
    content.getProject(slug, locale),
    content.getJournal(slug, locale),
  ]);
  if (!project || !hasTimeline(journal)) notFound();

  return (
    <ViewTransition
      exit={{ "journal-close": "journal-fade", default: "none" }}
      default="none"
    >
      <div className="journal-page mx-auto max-w-6xl px-5 pt-10 sm:px-8 lg:pt-14">
        <BackToProject projectSlug={slug} projectTitle={project.title} />
        <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-16">
          <JournalRail
            projectSlug={slug}
            entries={await withDateTexts(journal, locale)}
          />
          {children}
        </div>
      </div>
    </ViewTransition>
  );
}
