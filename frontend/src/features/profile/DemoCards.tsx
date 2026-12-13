import { ArrowUpRight, Radio } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { LiveStatusLed } from "@/features/ops/LiveStatusLed";
import { OfflineBanner } from "@/features/ops/OfflineBanner";
import { CategoryChips } from "@/features/projects/CategoryChips";
import { Link } from "@/i18n/navigation";
import type { Locale, NodeStatus, ProjectSummary } from "@/lib/content/types";

const STATUSES: NodeStatus[] = [
  "up",
  "degraded",
  "down",
  "unknown",
  "not-deployed",
];

import { SectionHeading } from "./SectionHeading";

/**
 * The live-systems board: projects visitors can try right now, each with the
 * live status of its ops node, polled from the API in the browser.
 */
export async function DemoCards({
  projects,
  locale,
}: {
  projects: ProjectSummary[];
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "home" });
  const ts = await getTranslations({ locale, namespace: "status" });
  const tops = await getTranslations({ locale, namespace: "ops" });
  const statusLabels = Object.fromEntries(
    STATUSES.map((s) => [s, ts(s)]),
  ) as Record<NodeStatus, string>;

  return (
    <section aria-labelledby="live-title">
      <SectionHeading id="live-title" icon={Radio}>
        {t("liveTitle")}
      </SectionHeading>
      <p className="mt-3 max-w-prose text-muted">{t("liveIntro")}</p>
      <OfflineBanner message={tops("offline")} />

      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {projects.map((project) => (
          <li
            key={project.slug}
            data-testid="demo-card"
            className="module flex flex-col p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <LiveStatusLed nodeId={project.opsNodeId} labels={statusLabels} />
              <span className="font-mono text-xs text-muted">
                {project.period}
              </span>
            </div>
            <h3 className="mt-4 text-lg leading-snug font-semibold [font-stretch:108%]">
              {project.title}
            </h3>
            <div className="mt-3">
              <CategoryChips categories={project.categories} />
            </div>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
              {project.tagline}
            </p>
            <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-5 text-sm">
              <DemoLink
                project={project}
                openLabel={t("open")}
                soonLabel={t("linkSoon")}
              />
              <Link
                href={`/projects/${project.slug}`}
                className="text-muted no-underline transition-colors hover:text-ink"
              >
                {t("details")}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DemoLink({
  project,
  openLabel,
  soonLabel,
}: {
  project: ProjectSummary;
  openLabel: string;
  soonLabel: string;
}) {
  const className =
    "group/open inline-flex items-center gap-1 rounded-md bg-led-up/10 px-2.5 py-1 font-semibold text-led-up no-underline ring-1 ring-led-up/30 transition-colors hover:bg-led-up/20";
  const label = (
    <>
      {openLabel}
      <span className="sr-only"> {project.title}</span>
      <ArrowUpRight
        aria-hidden
        className="size-4 transition-transform group-hover/open:translate-x-0.5 group-hover/open:-translate-y-0.5 motion-reduce:transition-none"
      />
    </>
  );
  if (project.demoUrl === null)
    return <span className="text-muted/80">{soonLabel}</span>;
  if (project.demoUrl.startsWith("/")) {
    return (
      <Link href={project.demoUrl} className={className}>
        {label}
      </Link>
    );
  }
  return (
    <a href={project.demoUrl} className={className}>
      {label}
    </a>
  );
}
