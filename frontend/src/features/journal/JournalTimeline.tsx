"use client";

import { ArrowUpRight, Route } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, ViewTransition } from "react";
import { SectionHeading } from "@/features/profile/SectionHeading";
import { Link } from "@/i18n/navigation";
import type { JournalEntrySummary, JournalKind } from "@/lib/content/types";
import {
  entryAnchor,
  entryPath,
  isDimmed,
  kindsOf,
  titleName,
} from "./journal";
import { KIND_ICON } from "./kinds";
import { Trace } from "./Trace";

/** An entry with its date already written in the visitor's language. */
export type DatedEntry = JournalEntrySummary & { dateText: string | null };

/**
 * A project's journal on its page. A signal runs down the trace as the visitor
 * scrolls and lights each pad it reaches; pointing at an entry sends a spark to
 * it from the pad before. Styles and motion live in app/journal.css.
 */
export function JournalTimeline({
  projectSlug,
  entries,
  ongoing,
}: {
  projectSlug: string;
  entries: DatedEntry[];
  ongoing: boolean;
}) {
  const t = useTranslations("journal");
  const [kind, setKind] = useState<JournalKind | null>(null);

  return (
    <section aria-labelledby="journal-title" className="journal">
      <SectionHeading id="journal-title" icon={Route}>
        {t("title")}
      </SectionHeading>
      <div className="journal-lead">
        <Trace />
        <KindFilter kinds={kindsOf(entries)} kind={kind} onChange={setKind} />
      </div>
      <ol>
        {entries.map((entry, i) => (
          <Entry
            key={entry.id}
            projectSlug={projectSlug}
            entry={entry}
            dimmed={isDimmed(entry, kind)}
            leads={i < entries.length - 1 || ongoing}
          />
        ))}
        {ongoing ? (
          <li className="journal-end">
            <span aria-hidden className="journal-led motion-safe:animate-led" />
            <span className="font-medium text-led-up">{t("ongoing")}</span>
          </li>
        ) : null}
      </ol>
    </section>
  );
}

function Entry({
  projectSlug,
  entry,
  dimmed,
  leads,
}: {
  projectSlug: string;
  entry: DatedEntry;
  dimmed: boolean;
  /** Whether the trace goes on after this entry. */
  leads: boolean;
}) {
  const t = useTranslations("journal.kinds");
  const Icon = KIND_ICON[entry.kind];
  return (
    <li
      id={entryAnchor(entry.id)}
      data-testid="journal-entry"
      data-dimmed={dimmed || undefined}
      className="journal-entry"
    >
      {leads ? <Trace /> : null}
      <span aria-hidden className="journal-pad">
        <Icon className="size-[1.05rem]" strokeWidth={1.75} />
        <span data-testid="journal-signal" className="journal-pad-lit">
          <Icon className="size-[1.05rem]" strokeWidth={1.75} />
        </span>
      </span>
      <div data-testid="journal-card" className="journal-card module group">
        <ArrowUpRight
          aria-hidden
          className="absolute top-4 right-4 size-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent motion-reduce:transition-none"
        />
        <p className="flex flex-wrap items-baseline gap-x-3 pr-6 text-[0.8rem] text-muted">
          {entry.date ? (
            <time dateTime={entry.date} className="font-mono tabular-nums">
              {entry.dateText}
            </time>
          ) : null}
          <span className="font-medium text-accent-ink">{t(entry.kind)}</span>
        </p>
        <ViewTransition
          name={titleName(projectSlug, entry.id)}
          share="journal-title"
          default="none"
        >
          <h3 className="mt-1.5 w-fit text-lg leading-snug font-semibold [font-stretch:108%]">
            <Link
              href={entryPath(projectSlug, entry.id)}
              transitionTypes={["journal-open"]}
              className="no-underline after:absolute after:inset-0 after:rounded-lg after:content-['']"
            >
              {entry.title}
            </Link>
          </h3>
        </ViewTransition>
        <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">
          {entry.gist}
        </p>
      </div>
    </li>
  );
}

function KindFilter({
  kinds,
  kind,
  onChange,
}: {
  kinds: JournalKind[];
  kind: JournalKind | null;
  onChange: (kind: JournalKind | null) => void;
}) {
  const t = useTranslations("journal");
  if (kinds.length < 2) return null;
  const chip =
    "chip cursor-pointer bg-panel transition-colors hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent/15 aria-pressed:text-accent-ink";
  return (
    <fieldset className="journal-filter m-0 flex min-w-0 flex-wrap items-center gap-1.5 border-0 p-0">
      <legend className="sr-only">{t("filterLabel")}</legend>
      <button
        type="button"
        aria-pressed={kind === null}
        onClick={() => onChange(null)}
        className={chip}
      >
        {t("filterAll")}
      </button>
      {kinds.map((k) => {
        const Icon = KIND_ICON[k];
        return (
          <button
            key={k}
            type="button"
            aria-pressed={kind === k}
            onClick={() => onChange(kind === k ? null : k)}
            className={chip}
          >
            <Icon aria-hidden className="size-3.5" strokeWidth={2} />
            {t(`kinds.${k}`)}
          </button>
        );
      })}
    </fieldset>
  );
}
