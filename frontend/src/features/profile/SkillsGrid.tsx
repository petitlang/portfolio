import { getTranslations } from "next-intl/server";
import type { Locale, SkillGroup } from "@/lib/content/types";
import { SectionHeading } from "./SectionHeading";

export async function SkillsGrid({
  groups,
  locale,
}: {
  groups: SkillGroup[];
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "home" });
  return (
    <section aria-labelledby="skills-title">
      <SectionHeading id="skills-title">{t("skills")}</SectionHeading>
      <dl className="mt-6 divide-y divide-rule border-y border-rule">
        {groups.map((group) => (
          <div
            key={group.id}
            className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-6"
          >
            <dt className="font-semibold">{group.name}</dt>
            <dd className="text-[0.95rem] leading-relaxed">
              {group.items.join(t("listSeparator"))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
