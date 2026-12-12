import { getTranslations } from "next-intl/server";
import { StatusLed } from "@/features/ops/StatusLed";
import { CategoryChips } from "@/features/projects/CategoryChips";
import { Link } from "@/i18n/navigation";
import type { Locale, NodeStatus, ProjectSummary } from "@/lib/content/types";

const BOARD_DOTS =
  "bg-[radial-gradient(circle_at_1px_1px,rgb(232_239_233/0.09)_1px,transparent_0)] bg-[length:14px_14px]";

/**
 * The live-systems board: projects visitors can try right now. Statuses stay
 * "unknown" until the API reports them.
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
  const status: NodeStatus = "unknown";

  return (
    <section
      aria-labelledby="live-title"
      className={`rounded-lg bg-board p-6 text-silk sm:p-8 ${BOARD_DOTS}`}
    >
      <h2
        id="live-title"
        className="text-2xl font-semibold tracking-tight [font-stretch:112%]"
      >
        {t("liveTitle")}
      </h2>
      <p className="mt-2 max-w-prose text-silk/75">{t("liveIntro")}</p>

      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {projects.map((project) => (
          <li
            key={project.slug}
            data-testid="demo-card"
            className="flex flex-col rounded-md border border-trace bg-board/80 p-4"
          >
            <StatusLed status={status} label={ts(status)} />
            <div className="mt-3">
              <CategoryChips categories={project.categories} />
            </div>
            <h3 className="mt-3 font-semibold leading-snug">{project.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-silk/75">
              {project.tagline}
            </p>
            <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-sm">
              <DemoLink
                project={project}
                openLabel={t("open")}
                soonLabel={t("linkSoon")}
              />
              <Link
                href={`/projects/${project.slug}`}
                className="text-silk/75 hover:text-silk"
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
  const className = "font-medium text-led-up hover:text-silk";
  const label = (
    <>
      {openLabel}
      <span className="sr-only"> {project.title}</span>
    </>
  );
  if (project.demoUrl === null)
    return <span className="text-silk/60">{soonLabel}</span>;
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
