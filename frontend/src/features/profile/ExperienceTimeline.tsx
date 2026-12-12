import { getTranslations } from "next-intl/server";
import type { Experience, Locale } from "@/lib/content/types";
import { formatMonth } from "@/lib/dates";
import { SectionHeading } from "./SectionHeading";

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
      <SectionHeading id="experience-title">{t("experience")}</SectionHeading>
      <ol className="mt-6 border-l border-rule">
        {rows.map(({ item, start, end }) => (
          <li key={item.id} className="relative pb-10 pl-6 last:pb-0">
            <span
              aria-hidden
              className={`absolute top-1 -left-[7px] size-[13px] rounded-full border-[3px] border-paper ${
                item.end === null ? "bg-accent" : "bg-muted"
              }`}
            />
            <p className="text-sm text-muted tabular-nums">
              {start} – {end}
              <span className="mx-2 text-rule">|</span>
              {item.location}
            </p>
            <h3 className="mt-1 text-lg leading-snug font-semibold">
              {item.role}
            </h3>
            <p className="text-[0.95rem]">
              {item.organization}
              <span className="text-muted">, {item.organizationNote}</span>
            </p>
            <ul className="mt-3 max-w-prose list-disc space-y-1.5 pl-5 text-[0.95rem] leading-relaxed marker:text-muted">
              {item.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
