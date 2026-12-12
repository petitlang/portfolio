import { getTranslations } from "next-intl/server";
import type { Locale, NodeStatus } from "@/lib/content/types";
import { StatusLed } from "./StatusLed";

const STATUSES: NodeStatus[] = [
  "up",
  "degraded",
  "down",
  "unknown",
  "not-deployed",
];

export async function StatusLegend({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "ops" });
  const ts = await getTranslations({ locale, namespace: "status" });

  return (
    <section
      aria-labelledby="legend-title"
      className="mt-5 border-t border-rule pt-4 text-silk"
    >
      <h2 id="legend-title" className="sr-only">
        {t("legendTitle")}
      </h2>
      <h3 className="text-sm font-semibold">{t("statusesTitle")}</h3>
      <ul
        data-testid="legend-statuses"
        className="mt-2 flex flex-wrap gap-x-5 gap-y-2"
      >
        {STATUSES.map((status) => (
          <li key={status}>
            <StatusLed status={status} label={ts(status)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
