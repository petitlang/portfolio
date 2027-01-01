import { GraduationCap } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { Education, Locale, Profile } from "@/lib/content/types";
import { SectionHeading } from "./SectionHeading";

export async function EducationList({
  education,
  languages,
  locale,
}: {
  education: Education[];
  /** Languages spoken, with the level or the certificate. */
  languages: Profile["languages"];
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "home" });
  return (
    <section aria-labelledby="education-title">
      <SectionHeading id="education-title" icon={GraduationCap}>
        {t("education")}
      </SectionHeading>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {education.map((item) => (
          <li key={item.id} className="module p-5">
            <p className="font-mono text-xs text-muted tabular-nums">
              {item.start.slice(0, 4)} – {item.end.slice(0, 4)}
            </p>
            <h3 className="mt-2 text-lg leading-snug font-semibold [font-stretch:108%]">
              {item.school}
            </h3>
            <p className="mt-1 text-[0.95rem] text-accent-ink">{item.degree}</p>
            <p className="mt-2 max-w-prose text-[0.95rem] leading-relaxed text-muted">
              {item.detail}
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h3 className="text-[0.95rem] font-semibold">{t("languages")}</h3>
        <dl className="flex flex-wrap gap-2 text-sm">
          {languages.map((language) => (
            <div key={language.name} className="chip gap-2">
              <dt className="font-medium">{language.name}</dt>
              <dd className="font-mono text-xs text-muted">{language.level}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
