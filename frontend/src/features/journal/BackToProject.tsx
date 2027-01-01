"use client";

import { ArrowLeft } from "lucide-react";
import { useSelectedLayoutSegment } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { entryAnchor } from "./journal";

/** Back to the project, at the entry the visitor is leaving. */
export function BackToProject({
  projectSlug,
  projectTitle,
}: {
  projectSlug: string;
  projectTitle: string;
}) {
  const t = useTranslations("journal");
  const currentId = useSelectedLayoutSegment();
  const anchor = currentId ? `#${entryAnchor(currentId)}` : "";
  return (
    <Link
      href={`/projects/${projectSlug}/${anchor}`}
      transitionTypes={["journal-close"]}
      data-testid="journal-back"
      className="group inline-flex flex-wrap items-center gap-x-1.5 text-[0.95rem] text-accent-ink no-underline hover:text-accent"
    >
      <ArrowLeft
        aria-hidden
        className="size-4 transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none"
      />
      {t("back")}
      <span className="text-muted">{projectTitle}</span>
    </Link>
  );
}
