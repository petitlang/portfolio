"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId, useState } from "react";
import type { ProjectSummary } from "@/lib/content/types";
import { filterByTag, tagOptions } from "./filter";
import { ProjectCard } from "./ProjectCard";

/** Project cards with a technology filter; filtering happens in the browser. */
export function ProjectGrid({ projects }: { projects: ProjectSummary[] }) {
  const t = useTranslations("projects");
  const th = useTranslations("home");
  const locale = useLocale();
  const selectId = useId();
  const [tag, setTag] = useState<string | null>(null);
  const shown = filterByTag(projects, tag);

  return (
    <>
      <div className="mt-8 flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={selectId} className="text-sm font-semibold">
            {t("filterLabel")}
          </label>
          <select
            id={selectId}
            value={tag ?? ""}
            onChange={(event) => setTag(event.target.value || null)}
            className="min-w-64 rounded-md border border-ink/25 bg-paper px-3 py-2 hover:border-ink"
          >
            <option value="">{t("allTechnologies")}</option>
            {tagOptions(projects, locale).map((option) => (
              <option key={option.tag} value={option.tag}>
                {option.tag} ({option.count})
              </option>
            ))}
          </select>
        </div>
        <p aria-live="polite" className="pb-2 text-sm text-muted">
          {t("count", { count: shown.length })}
        </p>
      </div>

      <ul className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((project) => (
          <li key={project.slug}>
            <ProjectCard
              project={project}
              liveDemoLabel={t("liveDemo")}
              separator={th("listSeparator")}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
