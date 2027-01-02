import { ArrowUpRight } from "lucide-react";
import { JournalStrip } from "@/features/journal/JournalStrip";
import type { JournalTeaser } from "@/features/journal/journal";
import { Link } from "@/i18n/navigation";
import type { ProjectSummary } from "@/lib/content/types";
import { CategoryChips } from "./CategoryChips";
import { ProjectLogo } from "./ProjectLogo";

/**
 * A main project on the home page: logo, name and one sentence first, details
 * after. The whole card opens the project. On a phone it is a short row, so
 * that all three are seen quickly.
 */
export function MainProjectCard({
  project,
  liveDemoLabel,
  journal,
}: {
  project: ProjectSummary;
  liveDemoLabel: string;
  journal: JournalTeaser | null;
}) {
  // "GOGODGO · smart tag for dogs": the name stands out, what it is follows.
  const [name, ...rest] = project.title.split(" · ");
  const what = rest.join(" · ");
  return (
    <article className="module group flex h-full gap-4 p-4 sm:p-5 lg:flex-col lg:gap-5">
      <div className="flex shrink-0 items-start justify-between">
        <ProjectLogo slug={project.slug} size={64} className="max-lg:size-14" />
        <span className="flex items-center gap-3 max-lg:hidden">
          {project.kind === "live-demo" ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-led-up">
              <span
                aria-hidden
                className="size-1.5 rounded-full bg-led-up shadow-[0_0_6px_var(--color-led-up)]"
              />
              {liveDemoLabel}
            </span>
          ) : null}
          <ArrowUpRight
            aria-hidden
            className="size-5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent motion-reduce:transition-none"
          />
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="leading-snug">
          <Link
            href={`/projects/${project.slug}`}
            className="no-underline after:absolute after:inset-0 after:rounded-lg after:content-[''] group-hover:text-accent-ink"
          >
            <span className="text-xl font-bold tracking-tight [font-stretch:118%] lg:text-2xl">
              {name}
            </span>
            {what ? (
              <>
                <span className="sr-only"> · </span>
                <span className="block text-[0.95rem] font-medium text-ink/90">
                  {what}
                </span>
              </>
            ) : null}
          </Link>
        </h3>
        <p
          data-testid="summary"
          className="mt-2 text-[0.95rem] leading-relaxed text-muted"
        >
          {project.tagline}
        </p>
        <div className="mt-4 max-lg:hidden">
          <CategoryChips categories={project.categories} />
        </div>
        {journal ? (
          <div className="mt-auto max-lg:hidden">
            <JournalStrip journal={journal} />
          </div>
        ) : null}
      </div>
    </article>
  );
}
