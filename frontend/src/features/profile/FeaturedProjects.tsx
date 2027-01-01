import { ArrowRight, Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { JournalTeaser } from "@/features/journal/journal";
import { ProjectCard } from "@/features/projects/ProjectCard";
import { Link } from "@/i18n/navigation";
import type { Locale, ProjectSummary } from "@/lib/content/types";
import { SectionHeading } from "./SectionHeading";

export async function FeaturedProjects({
  projects,
  journals,
  locale,
}: {
  projects: ProjectSummary[];
  /** What each card says about its project's journal, by slug. */
  journals: Record<string, JournalTeaser | null>;
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "home" });
  const tp = await getTranslations({ locale, namespace: "projects" });
  return (
    <section aria-labelledby="featured-title">
      <SectionHeading
        id="featured-title"
        icon={Sparkles}
        aside={
          <Link
            href="/projects"
            className="group inline-flex shrink-0 items-center gap-1.5 text-[0.95rem] text-accent-ink no-underline hover:text-accent"
          >
            {t("allProjects")}
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </Link>
        }
      >
        {t("featured")}
      </SectionHeading>
      <ul className="mt-6 grid gap-5 md:grid-cols-3">
        {projects.map((project) => (
          <li key={project.slug}>
            <ProjectCard
              project={project}
              liveDemoLabel={tp("liveDemo")}
              journal={journals[project.slug]}
              headingLevel={3}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
