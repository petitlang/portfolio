import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { StatusLed } from "@/features/ops/StatusLed";
import { StatusLegend } from "@/features/ops/StatusLegend";
import { TopologyDiagram } from "@/features/ops/TopologyDiagram";
import { getContentSource } from "@/lib/content";
import type { Locale, NodeStatus } from "@/lib/content/types";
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
  const topology = await getContentSource().getOpsTopology(locale);
  const statusLabels = Object.fromEntries(
    STATUSES.map((s) => [s, ts(s)]),
  ) as Record<NodeStatus, string>;

  return (
    <>
      <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 lg:pt-14">
        <h1 className="text-[2.6rem] leading-[1.05] font-bold tracking-tight [font-stretch:118%]">
          {t("title")}
        </h1>
        <p className="mt-3 max-w-prose text-lg leading-relaxed text-muted">
          {t("intro")}
        </p>
      </div>

      {/* The diagram gets more width than the text column so its labels stay legible. */}
      <div className="mx-auto mt-8 max-w-[88rem] px-3 sm:px-5">
        <div className="rounded-lg bg-board p-3 sm:p-5">
          <TopologyDiagram
            topology={topology}
            labels={{ status: statusLabels, diagram: t("diagramLabel") }}
          />
          <StatusLegend locale={locale} />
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
                <StatusLed
                  status={node.status}
                  label={statusLabels[node.status]}
                />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
