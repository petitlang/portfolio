import { getTranslations } from "next-intl/server";
import type { Education, Locale } from "@/lib/content/types";
import { SectionHeading } from "./SectionHeading";

export async function EducationList({
  education,
  locale,
}: {
  education: Education[];
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "home" });
  return (
    <section aria-labelledby="education-title">
      <SectionHeading id="education-title">{t("education")}</SectionHeading>
      <ul className="mt-6 space-y-6">
        {education.map((item) => (
          <li
            key={item.id}
            className="grid gap-1 sm:grid-cols-[7rem_1fr] sm:gap-6"
          >
            <p className="text-sm text-muted tabular-nums sm:pt-0.5">
              {item.start.slice(0, 4)} – {item.end.slice(0, 4)}
            </p>
            <div>
              <h3 className="font-semibold leading-snug">{item.school}</h3>
              <p className="text-[0.95rem]">{item.degree}</p>
              <p className="mt-1 max-w-prose text-[0.95rem] text-muted">
                {item.detail}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
