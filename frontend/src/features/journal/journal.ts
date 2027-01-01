import {
  JOURNAL_KINDS,
  type JournalEntrySummary,
  type JournalKind,
} from "@/lib/content/types";

/** Below this a project has no story to follow, so it shows no timeline. */
const MIN_ENTRIES = 3;

export function hasTimeline(entries: unknown[]): boolean {
  return entries.length >= MIN_ENTRIES;
}

/** The last dated entry: one without a date cannot be called the latest. */
export function latestEntry(
  entries: JournalEntrySummary[],
): JournalEntrySummary | null {
  return entries.findLast((e) => e.date !== null) ?? entries.at(-1) ?? null;
}

/** What a project card says about the project's journal. */
export interface JournalTeaser {
  count: number;
  latest: string;
}

/** Null when the journal is too short to show a timeline. */
export function teaser(entries: JournalEntrySummary[]): JournalTeaser | null {
  const latest = latestEntry(entries);
  if (!hasTimeline(entries) || !latest) return null;
  return { count: entries.length, latest: latest.title };
}

/** The kinds a journal uses, for its filter. */
export function kindsOf(entries: JournalEntrySummary[]): JournalKind[] {
  return JOURNAL_KINDS.filter((kind) => entries.some((e) => e.kind === kind));
}

/** Filtered-out entries step back but stay on the trace. */
export function isDimmed(
  entry: { kind: JournalKind },
  kind: JournalKind | null,
): boolean {
  return kind !== null && entry.kind !== kind;
}

export function neighbours<T extends { id: string }>(entries: T[], id: string) {
  const index = entries.findIndex((e) => e.id === id);
  return {
    index,
    previous: index > 0 ? entries[index - 1] : null,
    next: index >= 0 ? (entries[index + 1] ?? null) : null,
  };
}

/** The transition type of a move along the trace: which way the page slides. */
export type Direction = "journal-next" | "journal-prev";

export function directionTo(
  entries: { id: string }[],
  fromId: string | null,
  toId: string,
): Direction {
  const at = (id: string | null) => entries.findIndex((e) => e.id === id);
  return at(toId) < at(fromId) ? "journal-prev" : "journal-next";
}

type KeyPress = Pick<
  KeyboardEvent,
  | "key"
  | "altKey"
  | "ctrlKey"
  | "metaKey"
  | "shiftKey"
  | "defaultPrevented"
  | "target"
>;

const USES_ARROWS = new Set(["INPUT", "SELECT", "TEXTAREA"]);

/** What a key press asks for on an entry page, or null when it is not for us. */
export function stepForKey(event: KeyPress): "previous" | "next" | null {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
    return null;
  }
  if (event.defaultPrevented) return null;
  const target = event.target as HTMLElement | null;
  if (target?.isContentEditable || USES_ARROWS.has(target?.tagName ?? "")) {
    return null;
  }
  if (event.key === "ArrowLeft") return "previous";
  if (event.key === "ArrowRight") return "next";
  return null;
}

/**
 * Whether a project is still going. Projects carry no end date, only the
 * period as text, which ends with the site's word for "present" until then.
 */
export function isOngoing(period: string, presentWord: string): boolean {
  return period.endsWith(presentWord);
}

/** An entry's address, without its language. */
export function entryPath(projectSlug: string, id: string): string {
  return `/projects/${projectSlug}/journal/${id}/`;
}

/** Where an entry sits on its project page, to come back to it. */
export function entryAnchor(id: string): string {
  return `journal-${id}`;
}

/** Shared by an entry's title on the timeline and on its own page, so that one becomes the other. */
export function titleName(projectSlug: string, id: string): string {
  return `journal-title-${projectSlug}-${id}`;
}
