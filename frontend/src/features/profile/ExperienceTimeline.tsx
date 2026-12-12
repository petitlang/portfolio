import { Briefcase, Building2, MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { Experience, Locale } from "@/lib/content/types";
import { formatMonth } from "@/lib/dates";
import { SectionHeading } from "./SectionHeading";

/** Jobs along a copper trace that fills in as the visitor scrolls. */
export async function ExperienceTimeline({
  experiences,
  locale,
}: {
  experiences: Experience[];
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "home" });
  const rows = await Promise.all(
    experiences.map(async (item) => ({
      item,
      start: await formatMonth(item.start, locale),
      end: item.end ? await formatMonth(item.end, locale) : t("present"),
    })),
  );

  return (
    <section aria-labelledby="experience-title">
      <SectionHeading id="experience-title" icon={Briefcase}>
        {t("experience")}
      </SectionHeading>
      <ol className="relative mt-8 ml-2">
        <span
          aria-hidden
          className="absolute top-2 bottom-2 left-0 w-px bg-rule"
        />
        <span
          aria-hidden
          className="timeline-fill absolute top-2 bottom-2 left-0 w-0.5 -translate-x-[0.5px] bg-gradient-to-b from-accent to-accent/30"
        />
        {rows.map(({ item, start, end }) => (
          <li key={item.id} className="relative pb-12 pl-8 last:pb-0">
            <span
              aria-hidden
              className={`absolute top-1.5 -left-[7px] grid size-[15px] place-items-center rounded-full border-2 bg-paper ${
                item.end === null ? "border-led-up" : "border-accent"
              }`}
            >
              <span
                className={`size-1.5 rounded-full ${
                  item.end === null
                    ? "bg-led-up motion-safe:animate-led"
                    : "bg-accent"
                }`}
              />
            </span>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span className="chip font-mono tabular-nums text-ink/85">
                {start} – {end}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin aria-hidden className="size-3.5" />
                {item.location}
              </span>
            </p>
            <h3 className="mt-3 text-xl leading-snug font-semibold [font-stretch:108%]">
              {item.role}
            </h3>
            <p className="mt-1 flex items-start gap-2 text-[0.95rem]">
              <Building2
                aria-hidden
                className="mt-[0.2em] size-4 shrink-0 text-accent"
              />
              <span>
                <span className="font-medium">{item.organization}</span>
                <span className="text-muted">, {item.organizationNote}</span>
              </span>
            </p>
            <ul className="mt-4 max-w-prose space-y-2 text-[0.95rem] leading-relaxed text-ink/85">
              {item.bullets.map((bullet) => (
                <li key={bullet} className="relative pl-5">
                  <span
                    aria-hidden
                    className="absolute top-[0.6em] left-0 size-1.5 rotate-45 bg-accent/80"
                  />
                  {bullet}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
