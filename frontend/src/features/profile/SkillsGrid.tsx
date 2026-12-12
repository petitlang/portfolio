import {
  Bot,
  BrainCircuit,
  CircuitBoard,
  CodeXml,
  Cpu,
  FlaskConical,
  Layers,
  type LucideIcon,
  Server,
  Wrench,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { Locale, SkillGroup } from "@/lib/content/types";
import { SectionHeading } from "./SectionHeading";

/** Icons for the skill groups the content defines; others get a wrench. */
const GROUP_ICON: Record<string, LucideIcon> = {
  embedded: Cpu,
  electronics: CircuitBoard,
  "ai-data": BrainCircuit,
  "ai-agents": Bot,
  software: CodeXml,
  testing: FlaskConical,
  infra: Server,
};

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
      <SectionHeading id="skills-title" icon={Layers}>
        {t("skills")}
      </SectionHeading>
      <dl className="mt-6 grid grid-flow-row-dense gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((group) => {
          const Icon = GROUP_ICON[group.id] ?? Wrench;
          // Long groups take two columns so the grid closes evenly.
          const wide = group.items.length > 8 ? "lg:col-span-2" : "";
          return (
            <div key={group.id} className={`module p-4 ${wide}`}>
              <dt className="inline-flex items-center gap-2 font-semibold">
                <Icon aria-hidden className="size-4 text-accent" />
                {group.name}
              </dt>
              <dd className="mt-3">
                <ul className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="rounded border border-rule/70 bg-paper/50 px-1.5 py-0.5 font-mono text-[0.72rem] text-ink/85"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
