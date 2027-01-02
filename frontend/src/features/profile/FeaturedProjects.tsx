import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { JournalTeaser } from "@/features/journal/journal";
import { MainProjectCard } from "@/features/projects/MainProjectCard";
import { Link } from "@/i18n/navigation";
import type { Locale, ProjectSummary } from "@/lib/content/types";
import { Wires } from "./Wires";

/** The main projects, wired to the introduction right above them. */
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
      <h2 id="featured-title" className="sr-only">
        {t("featured")}
      </h2>
      <Wires />
      <ul className="grid gap-4 max-lg:mt-7 lg:grid-cols-3 lg:gap-5">
        {projects.map((project) => (
          <li key={project.slug} className="main-project">
            <MainProjectCard
              project={project}
              liveDemoLabel={tp("liveDemo")}
              journal={journals[project.slug]}
            />
          </li>
        ))}
      </ul>
      <p className="mt-4 text-right">
        <Link
          href="/projects"
          className="group inline-flex items-center gap-1.5 text-[0.95rem] text-accent-ink no-underline hover:text-accent"
        >
          {t("allProjects")}
          <ArrowRight
            aria-hidden
            className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
          />
        </Link>
      </p>
    </section>
  );
}
