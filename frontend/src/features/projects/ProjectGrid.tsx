"use client";

import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useState } from "react";
import type { JournalTeaser } from "@/features/journal/journal";
import type { ProjectSummary } from "@/lib/content/types";
import { filterByTag, tagOptions } from "./filter";
import { ProjectCard } from "./ProjectCard";

/** Project cards with a technology filter; filtering happens in the browser. */
export function ProjectGrid({
  projects,
  journals,
}: {
  projects: ProjectSummary[];
  /** What each card says about its project's journal, by slug. */
  journals: Record<string, JournalTeaser | null>;
}) {
  const t = useTranslations("projects");
  const locale = useLocale();
  const selectId = useId();
  const [tag, setTag] = useState<string | null>(null);
  const shown = filterByTag(projects, tag);

  return (
    <>
      <div className="mt-8 flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={selectId}
            className="inline-flex items-center gap-2 text-sm font-semibold"
          >
            <SlidersHorizontal aria-hidden className="size-4 text-accent" />
            {t("filterLabel")}
          </label>
          <div className="relative">
            <select
              id={selectId}
              value={tag ?? ""}
              onChange={(event) => setTag(event.target.value || null)}
              className="min-w-64 appearance-none rounded-md border border-rule bg-panel py-2 pr-10 pl-3 transition-colors hover:border-accent"
            >
              <option value="">{t("allTechnologies")}</option>
              {tagOptions(projects, locale).map((option) => (
                <option key={option.tag} value={option.tag}>
                  {option.tag} ({option.count})
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
            />
          </div>
        </div>
        <p aria-live="polite" className="pb-2 font-mono text-sm text-muted">
          {t("count", { count: shown.length })}
        </p>
      </div>

      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((project) => (
          <li key={project.slug}>
            <ProjectCard
              project={project}
              liveDemoLabel={t("liveDemo")}
              journal={journals[project.slug]}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
