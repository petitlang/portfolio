import {
  ArrowLeft,
  ExternalLink,
  Gauge,
  Lock,
  Users,
  Wrench,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { GitHubIcon } from "@/components/icons/BrandIcons";
import { Link } from "@/i18n/navigation";
import type { Locale, ProjectDetail as Project } from "@/lib/content/types";
import { CategoryChips } from "./CategoryChips";

function DemoButton({ href, label }: { href: string; label: string }) {
  const className =
    "inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2.5 font-semibold text-paper no-underline transition-colors hover:bg-accent-ink";
  const content = (
    <>
      <ExternalLink aria-hidden className="size-4" />
      {label}
    </>
  );
  return href.startsWith("/") ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <a href={href} className={className}>
      {content}
    </a>
  );
}

function SideTitle({
  icon: Icon,
  children,
}: {
  icon: typeof Gauge;
  children: string;
}) {
  return (
    <h2 className="inline-flex items-center gap-2 text-lg font-semibold [font-stretch:112%]">
      <Icon aria-hidden className="size-4 text-accent" />
      {children}
    </h2>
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

  return (
    <article className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 lg:pt-14">
      <Link
        href="/projects"
        className="group inline-flex items-center gap-1.5 text-[0.95rem] text-accent-ink no-underline hover:text-accent"
      >
        <ArrowLeft
          aria-hidden
          className="size-4 transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none"
        />
        {t("allProjects")}
      </Link>

      <header className="mt-6 max-w-3xl motion-safe:animate-fade-in">
        <p className="font-mono text-sm text-muted">{project.period}</p>
        <h1 className="mt-2 text-[2.2rem] leading-[1.08] font-bold tracking-tight [font-stretch:118%] sm:text-[2.8rem]">
          {project.title}
        </h1>
        <div className="mt-4">
          <CategoryChips categories={project.categories} />
        </div>
        <p className="mt-4 text-lg leading-relaxed text-ink/90">
          {project.tagline}
        </p>

        {project.demoUrl || project.repoUrl ? (
          <div className="mt-6 flex flex-wrap gap-3">
            {project.demoUrl ? (
              <DemoButton href={project.demoUrl} label={t("openDemo")} />
            ) : null}
            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                className="inline-flex items-center gap-2 rounded-md border border-rule px-4 py-2.5 font-medium no-underline transition-colors hover:border-accent hover:text-accent-ink"
              >
                <GitHubIcon className="size-4" />
                {t("sourceCode")}
              </a>
            ) : null}
          </div>
        ) : null}

        {project.confidential ? (
          <p className="module mt-6 flex items-start gap-3 p-4 text-[0.95rem]">
            <Lock aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
            {t("confidential")}
          </p>
        ) : null}
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
        <div className="max-w-prose space-y-10 text-[1.02rem] leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold [font-stretch:112%]">
              {t("role")}
            </h2>
            <p className="mt-3 text-ink/90">{project.role}</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold [font-stretch:112%]">
              {t("context")}
            </h2>
            <p className="mt-3 text-ink/90">{project.context}</p>
          </section>
          {project.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-semibold [font-stretch:112%]">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-3 text-ink/90">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>

        <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
          {project.metrics.length > 0 ? (
            <section className="module p-5">
              <SideTitle icon={Gauge}>{t("keyFigures")}</SideTitle>
              <dl className="mt-4 space-y-4">
                {project.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="flex flex-col border-t border-rule pt-3"
                  >
                    <dt className="order-2 text-sm text-muted">
                      {metric.label}
                    </dt>
                    <dd className="order-1 font-mono text-xl font-semibold text-accent-ink tabular-nums">
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
          <section className="module p-5">
            <SideTitle icon={Wrench}>{t("technologies")}</SideTitle>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {project.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded border border-rule/70 bg-paper/50 px-1.5 py-0.5 font-mono text-[0.75rem] text-ink/85"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </section>
          {project.team.length > 0 ? (
            <section className="module p-5">
              <SideTitle icon={Users}>{t("team")}</SideTitle>
              <ul className="mt-3 space-y-1.5 text-[0.95rem]">
                {project.team.map((member) => (
                  <li key={member.name}>
                    {member.githubHandle ? (
                      <a
                        href={`https://github.com/${member.githubHandle}`}
                        className="inline-flex items-center gap-2 text-accent-ink hover:text-accent"
                      >
                        <GitHubIcon className="size-3.5" />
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
