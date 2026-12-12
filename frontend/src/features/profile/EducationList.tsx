import { GraduationCap } from "lucide-react";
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
    </section>
  );
}
