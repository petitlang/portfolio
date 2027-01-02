import { Activity } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/layout/PageHeader";
import { KINDS } from "@/features/ops/kinds";
import { LiveStatusLed } from "@/features/ops/LiveStatusLed";
import { withVisitorLinks } from "@/features/ops/links";
import { OfflineBanner } from "@/features/ops/OfflineBanner";
import { OpsBoard } from "@/features/ops/OpsBoard";
import { StatusLegend } from "@/features/ops/StatusLegend";
import { getContentSource } from "@/lib/content";
import type { Locale, NodeKind, NodeStatus } from "@/lib/content/types";
import { pageMetadata } from "@/lib/seo";

const STATUSES: NodeStatus[] = [
  "up",
  "degraded",
  "down",
  "unknown",
  "not-deployed",
];

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/ops">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "ops" });
  return pageMetadata({
    title: t("title"),
    description: t("intro"),
    path: "/ops/",
    locale,
  });
}

export default async function OpsPage({ params }: PageProps<"/[locale]/ops">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "ops" });
  const ts = await getTranslations({ locale, namespace: "status" });
  const taccess = await getTranslations({ locale, namespace: "demoAccess" });
  const content = getContentSource();
  const [services, projects] = await Promise.all([
    content.getOpsTopology(locale),
    content.getProjects(locale),
  ]);
  const topology = withVisitorLinks(services, projects);
  // A service whose demo sits behind a sign-in says so on its link, as its project does.
  const onRequest = projects.flatMap((p) =>
    p.demoAccess === "on-request" && p.opsNodeId ? [p.opsNodeId] : [],
  );
  const statusLabels = Object.fromEntries(
    STATUSES.map((s) => [s, ts(s)]),
  ) as Record<NodeStatus, string>;
  const kindLabels = Object.fromEntries(
    KINDS.map((k) => [k, t(`kinds.${k}`)]),
  ) as Record<NodeKind, string>;

  return (
    <>
      <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 lg:pt-14">
        <PageHeader icon={Activity} title={t("title")}>
          {t("intro")}
        </PageHeader>
        <OfflineBanner message={t("offline")} />
      </div>

      {/* The diagram gets more width than the text column so its labels stay legible. */}
      <div className="mx-auto mt-8 max-w-[88rem] px-3 sm:px-5">
        <div className="rounded-xl border border-rule bg-board p-3 shadow-[0_0_70px_-40px_var(--color-accent)] sm:p-5">
          <OpsBoard
            topology={topology}
            onRequest={onRequest}
            labels={{
              status: statusLabels,
              diagram: t("diagramLabel"),
              keyboard: t("keyboard"),
              zoomIn: t("zoomIn"),
              zoomOut: t("zoomOut"),
              fitView: t("fitView"),
              controls: t("controls"),
              filter: t("filterLabel"),
              all: t("filterAll"),
              reset: t("resetLayout"),
              hintMouse: t("hintMouse"),
              hintTouch: t("hintTouch"),
              details: {
                label: t("details.label"),
                empty: t("details.empty"),
                connections: t("details.connections"),
                from: t("details.from"),
                to: t("details.to"),
                open: t.raw("details.open") as string,
                onRequest: taccess("onRequest"),
                close: t("details.close"),
                kinds: kindLabels,
                status: statusLabels,
              },
            }}
          >
            <StatusLegend locale={locale} />
          </OpsBoard>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <section aria-labelledby="services-title" className="mt-10 md:sr-only">
          <h2
            id="services-title"
            className="text-xl font-semibold [font-stretch:112%]"
          >
            {t("listTitle")}
          </h2>
          <ul className="mt-4 divide-y divide-rule border-y border-rule">
            {topology.nodes.map((node) => (
              <li
                key={node.id}
                className="flex items-start justify-between gap-4 py-3"
              >
                <div>
                  <p className="font-semibold">{node.label}</p>
                  <p className="text-sm text-muted">{node.sublabel}</p>
                </div>
                <LiveStatusLed nodeId={node.id} labels={statusLabels} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
