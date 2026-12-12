import { Link } from "@/i18n/navigation";
import type { ProjectSummary } from "@/lib/content/types";
import { CategoryChips } from "./CategoryChips";

export function ProjectCard({
  project,
  liveDemoLabel,
  separator,
}: {
  project: ProjectSummary;
  liveDemoLabel: string;
  separator: string;
}) {
  return (
    <article className="flex h-full flex-col border-t-2 border-ink pt-4">
      <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted">
        <span>{project.period}</span>
        {project.kind === "live-demo" ? (
          <span className="inline-flex items-center gap-1.5 text-accent-ink">
            <span aria-hidden className="size-2 rounded-full bg-accent" />
            {liveDemoLabel}
          </span>
        ) : null}
      </p>
      <h2 className="mt-2 text-lg leading-snug font-semibold">
        <Link
          href={`/projects/${project.slug}`}
          className="no-underline hover:text-accent-ink hover:underline"
        >
          {project.title}
        </Link>
      </h2>
      <div className="mt-3">
        <CategoryChips categories={project.categories} />
      </div>
      <p className="mt-2 text-[0.95rem] leading-relaxed">{project.tagline}</p>
      <p className="mt-auto pt-4 text-sm text-muted">
        {project.tags.join(separator)}
      </p>
    </article>
  );
}
