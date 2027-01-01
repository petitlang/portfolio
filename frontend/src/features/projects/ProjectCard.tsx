import { ArrowUpRight } from "lucide-react";
import { JournalStrip } from "@/features/journal/JournalStrip";
import type { JournalTeaser } from "@/features/journal/journal";
import { Link } from "@/i18n/navigation";
import type { ProjectSummary } from "@/lib/content/types";
import { CategoryChips } from "./CategoryChips";
import { ProjectLogo } from "./ProjectLogo";

/** A project as a module on the board; the whole card opens the project. */
export function ProjectCard({
  project,
  liveDemoLabel,
  journal,
  headingLevel = 2,
}: {
  project: ProjectSummary;
  liveDemoLabel: string;
  /** Set when the project has a timeline to follow. */
  journal?: JournalTeaser | null;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="module group flex h-full flex-col p-5 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0">
      <ArrowUpRight
        aria-hidden
        className="absolute top-5 right-5 size-5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent motion-reduce:transition-none"
      />
      <ProjectLogo slug={project.slug} size={44} className="mb-3" />
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 pr-7 text-xs text-muted">
        <span className="font-mono">{project.period}</span>
        {project.kind === "live-demo" ? (
          <span className="inline-flex items-center gap-1.5 font-medium text-led-up">
            <span
              aria-hidden
              className="size-1.5 rounded-full bg-led-up shadow-[0_0_6px_var(--color-led-up)] motion-safe:animate-led"
            />
            {liveDemoLabel}
          </span>
        ) : null}
      </p>
      <Heading className="mt-3 text-lg leading-snug font-semibold [font-stretch:108%]">
        <Link
          href={`/projects/${project.slug}`}
          className="no-underline after:absolute after:inset-0 after:rounded-lg after:content-[''] group-hover:text-accent-ink"
        >
          {project.title}
        </Link>
      </Heading>
      <div className="mt-3">
        <CategoryChips categories={project.categories} />
      </div>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
        {project.tagline}
      </p>
      {journal ? <JournalStrip journal={journal} /> : null}
      <ul
        className={`flex flex-wrap gap-1.5 ${journal ? "pt-4" : "mt-auto pt-5"}`}
      >
        {project.tags.map((tag) => (
          <li
            key={tag}
            className="rounded border border-rule/70 bg-paper/50 px-1.5 py-0.5 font-mono text-[0.7rem] text-muted"
          >
            {tag}
          </li>
        ))}
      </ul>
    </article>
  );
}
