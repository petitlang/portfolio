"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { useTranslations } from "next-intl";
import { useLayoutEffect, useRef, useTransition, ViewTransition } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import type { DatedEntry } from "./JournalTimeline";
import { directionTo, entryPath, neighbours, stepForKey } from "./journal";

/**
 * The timeline that stays beside the entries: a rail on a wide screen, a
 * progress bar across the top on a phone. It lives in the layout, so it is the
 * same element from one entry to the next and its cursor can slide.
 */
export function JournalRail({
  projectSlug,
  entries,
}: {
  projectSlug: string;
  entries: DatedEntry[];
}) {
  const t = useTranslations("journal");
  const currentId = useSelectedLayoutSegment();
  const current = entries.findIndex((e) => e.id === currentId);
  useArrowKeys(projectSlug, entries, currentId);

  return (
    <nav aria-label={t("title")} data-testid="journal-rail" className="rail">
      <p className="flex items-baseline justify-between gap-4 text-sm">
        <span className="font-semibold [font-stretch:112%]">{t("title")}</span>
        <span className="font-mono text-xs text-muted tabular-nums">
          <span className="sr-only">
            {t("position", { index: current + 1, total: entries.length })}
          </span>
          <span aria-hidden>
            {current + 1} / {entries.length}
          </span>
        </span>
      </p>
      <ol>
        {entries.map((entry, i) => (
          <li
            key={entry.id}
            data-passed={i < current || undefined}
            className="rail-entry"
          >
            {i < entries.length - 1 ? (
              <span aria-hidden className="rail-trace">
                <span className="rail-copper" />
                <span className="rail-light" />
              </span>
            ) : null}
            <span aria-hidden className="rail-pad" />
            {i === current ? <Cursor /> : null}
            <Link
              href={entryPath(projectSlug, entry.id)}
              aria-current={i === current ? "page" : undefined}
              transitionTypes={[directionTo(entries, currentId, entry.id)]}
              className="rail-link"
            >
              {entry.dateText ? (
                <span className="block font-mono text-[0.72rem] leading-5 tabular-nums max-lg:sr-only">
                  {entry.dateText}
                </span>
              ) : null}
              <span className="block max-lg:sr-only">{entry.title}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Where the visitor is: it slides along the trace from entry to entry. */
function Cursor() {
  return (
    <>
      <ViewTransition name="journal-plate" share="journal-slide" default="none">
        <span aria-hidden className="rail-plate" />
      </ViewTransition>
      <ViewTransition
        name="journal-cursor"
        share="journal-slide"
        default="none"
      >
        <span aria-hidden className="rail-cursor" />
      </ViewTransition>
    </>
  );
}

/**
 * ← and → move between entries. Presses faster than the pages change add up:
 * each one counts from where the last one was heading. Layout effects, because
 * React holds ordinary ones back until the page has finished sliding in.
 */
function useArrowKeys(
  projectSlug: string,
  entries: DatedEntry[],
  currentId: string | null,
) {
  const router = useRouter();
  const [moving, startMove] = useTransition();
  const heading = useRef(currentId);

  useLayoutEffect(() => {
    if (!moving) heading.current = currentId;
  }, [moving, currentId]);

  useLayoutEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const step = stepForKey(event);
      if (!step || !heading.current) return;
      const target = neighbours(entries, heading.current)[step];
      if (!target) return;
      event.preventDefault();
      const direction = directionTo(entries, heading.current, target.id);
      heading.current = target.id;
      startMove(() => {
        router.push(entryPath(projectSlug, target.id), {
          transitionTypes: [direction],
        });
      });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router, projectSlug, entries]);
}
