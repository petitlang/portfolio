import { getTranslations } from "next-intl/server";
import type { Locale, NodeStatus } from "@/lib/content/types";
import { KIND_COLOR, KINDS } from "./kinds";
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
    <section aria-labelledby="legend-title" className="mt-6 text-silk">
      <h2 id="legend-title" className="sr-only">
        {t("legendTitle")}
      </h2>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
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
        </div>
        <div>
          <h3 className="text-sm font-semibold">{t("kindsTitle")}</h3>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {KINDS.map((kind) => (
              <li key={kind} className="inline-flex items-center gap-2">
                <span
                  aria-hidden
                  className="h-3 w-4 rounded-sm border-[1.5px]"
                  style={{
                    borderColor: KIND_COLOR[kind],
                    backgroundColor: `${KIND_COLOR[kind]}1f`,
                  }}
                />
                {t(`kinds.${kind}`)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
