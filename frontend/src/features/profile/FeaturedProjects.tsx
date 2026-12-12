import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale, ProjectSummary } from "@/lib/content/types";
import { SectionHeading } from "./SectionHeading";

export async function FeaturedProjects({
  projects,
  locale,
}: {
  projects: ProjectSummary[];
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "home" });
  return (
    <section aria-labelledby="featured-title">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <SectionHeading id="featured-title">{t("featured")}</SectionHeading>
        <Link
          href="/projects"
          className="text-[0.95rem] text-accent-ink hover:text-accent"
        >
          {t("allProjects")}
        </Link>
      </div>
      <ul className="mt-6 divide-y divide-rule border-y border-rule">
        {projects.map((project) => (
          <li key={project.slug} className="py-5">
            <p className="text-sm text-muted">{project.period}</p>
            <h3 className="mt-1 text-lg leading-snug font-semibold">
              <Link
                href={`/projects/${project.slug}`}
                className="no-underline hover:text-accent-ink hover:underline"
              >
                {project.title}
              </Link>
            </h3>
            <p className="mt-1 max-w-prose text-[0.95rem] leading-relaxed">
              {project.tagline}
            </p>
            <p className="mt-2 text-sm text-muted">
              {project.tags.join(t("listSeparator"))}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
