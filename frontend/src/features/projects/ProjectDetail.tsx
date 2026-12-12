import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale, ProjectDetail as Project } from "@/lib/content/types";

function DemoButton({ href, label }: { href: string; label: string }) {
  const className =
    "rounded-md bg-accent px-4 py-2.5 font-medium text-paper no-underline hover:bg-accent-ink";
  return href.startsWith("/") ? (
    <Link href={href} className={className}>
      {label}
    </Link>
  ) : (
    <a href={href} className={className}>
      {label}
    </a>
  );
}

export async function ProjectDetail({
  project,
  locale,
}: {
  project: Project;
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "projects" });
  const th = await getTranslations({ locale, namespace: "home" });

  return (
    <article className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 lg:pt-14">
      <Link
        href="/projects"
        className="text-[0.95rem] text-accent-ink hover:text-accent"
      >
        {t("allProjects")}
      </Link>

      <header className="mt-6 max-w-3xl">
        <p className="text-sm text-muted">{project.period}</p>
        <h1 className="mt-2 text-[2.1rem] leading-[1.1] font-bold tracking-tight [font-stretch:112%] sm:text-[2.6rem]">
          {project.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed">{project.tagline}</p>

        {project.demoUrl || project.repoUrl ? (
          <div className="mt-6 flex flex-wrap gap-3">
            {project.demoUrl ? (
              <DemoButton href={project.demoUrl} label={t("openDemo")} />
            ) : null}
            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                className="rounded-md border border-ink/25 px-4 py-2.5 font-medium no-underline hover:border-ink"
              >
                {t("sourceCode")}
              </a>
            ) : null}
          </div>
        ) : null}

        {project.confidential ? (
          <p className="mt-6 border-l-2 border-accent pl-4 text-[0.95rem]">
            {t("confidential")}
          </p>
        ) : null}
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
        <div className="max-w-prose space-y-10 text-[1.02rem] leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold [font-stretch:112%]">
              {t("role")}
            </h2>
            <p className="mt-3">{project.role}</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold [font-stretch:112%]">
              {t("context")}
            </h2>
            <p className="mt-3">{project.context}</p>
          </section>
          {project.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-semibold [font-stretch:112%]">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-3">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>

        <aside className="space-y-10">
          {project.metrics.length > 0 ? (
            <section>
              <h2 className="text-xl font-semibold [font-stretch:112%]">
                {t("keyFigures")}
              </h2>
              <dl className="mt-4 space-y-4">
                {project.metrics.map((metric) => (
                  <div key={metric.label} className="border-t border-rule pt-3">
                    <dd className="text-2xl font-bold tabular-nums [font-stretch:112%]">
                      {metric.value}
                    </dd>
                    <dt className="text-sm text-muted">{metric.label}</dt>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
          <section>
            <h2 className="text-xl font-semibold [font-stretch:112%]">
              {t("technologies")}
            </h2>
            <p className="mt-3 text-[0.95rem] leading-relaxed">
              {project.tags.join(th("listSeparator"))}
            </p>
          </section>
          {project.team.length > 0 ? (
            <section>
              <h2 className="text-xl font-semibold [font-stretch:112%]">
                {t("team")}
              </h2>
              <ul className="mt-3 space-y-1 text-[0.95rem]">
                {project.team.map((member) => (
                  <li key={member.name}>
                    {member.githubHandle ? (
                      <a
                        href={`https://github.com/${member.githubHandle}`}
                        className="text-accent-ink hover:text-accent"
                      >
                        {member.name}
                      </a>
                    ) : (
                      member.name
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </article>
  );
}
