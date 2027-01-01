import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ViewTransition } from "react";
import { Link } from "@/i18n/navigation";
import type {
  JournalEntrySummary,
  JournalEntry as JournalEntryType,
  Locale,
} from "@/lib/content/types";
import { formatDay } from "@/lib/dates";
import { FigureBar } from "./FigureBar";
import { type Direction, entryPath, neighbours, titleName } from "./journal";
import { KIND_ICON } from "./kinds";

/** The parts of the story, in order; the ones with no text are not shown. */
const STORY = ["situation", "reasoning", "action", "result", "lesson"] as const;

/** One step of a project in full, next to the timeline that leads to it. */
export async function JournalEntryView({
  projectSlug,
  entry,
  journal,
  locale,
}: {
  projectSlug: string;
  entry: JournalEntryType;
  journal: JournalEntrySummary[];
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "journal" });
  const tp = await getTranslations({ locale, namespace: "projects" });
  const Icon = KIND_ICON[entry.kind];
  const { previous, next } = neighbours(journal, entry.id);

  return (
    <ViewTransition
      key={entry.id}
      enter={{
        "journal-next": "journal-in-next",
        "journal-prev": "journal-in-prev",
        default: "journal-in",
      }}
      exit={{
        "journal-next": "journal-out-next",
        "journal-prev": "journal-out-prev",
        default: "none",
      }}
      default="none"
    >
      <article className="min-w-0">
        <header>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <span className="chip gap-2 border-accent/40 bg-accent/10 font-medium text-accent-ink">
              <Icon aria-hidden className="size-3.5" strokeWidth={2} />
              {t(`kinds.${entry.kind}`)}
            </span>
            {entry.date ? (
              <time
                dateTime={entry.date}
                className="font-mono text-muted tabular-nums"
              >
                {await formatDay(entry.date, locale)}
              </time>
            ) : null}
          </p>
          <ViewTransition
            name={titleName(projectSlug, entry.id)}
            share="journal-title"
            default="none"
          >
            <h1 className="mt-4 w-fit text-[2rem] leading-[1.12] font-bold tracking-tight text-balance [font-stretch:116%] sm:text-[2.6rem]">
              {entry.title}
            </h1>
          </ViewTransition>
          <p className="mt-4 max-w-prose text-lg leading-relaxed text-ink/90">
            {entry.gist}
          </p>
        </header>

        {entry.highlight ? (
          <div className="mt-8">
            <FigureBar highlight={entry.highlight} />
          </div>
        ) : null}

        <div data-testid="journal-story" className="mt-10">
          {STORY.map((part) =>
            entry[part] ? (
              <section key={part} className="story-part">
                <h2 className="font-semibold [font-stretch:108%]">{t(part)}</h2>
                <p className="max-w-prose text-[1.02rem] leading-relaxed text-ink/85">
                  {entry[part]}
                </p>
              </section>
            ) : null,
          )}
        </div>

        {entry.images.length > 0 ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {entry.images.map((image) => (
              <figure key={image.src}>
                {/* biome-ignore lint/performance/noImgElement: a static export has no image optimizer */}
                <img
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  loading="lazy"
                  className="h-auto w-full rounded-lg border border-rule"
                />
                <figcaption className="mt-2 text-sm text-muted">
                  {image.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : null}

        {entry.links.length > 0 || entry.tags.length > 0 ? (
          <footer className="mt-10 space-y-4 border-t border-rule pt-6 text-[0.95rem]">
            {entry.links.length > 0 ? (
              <ul className="space-y-2">
                {entry.links.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      className="inline-flex items-start gap-2 text-accent-ink hover:text-accent"
                    >
                      <ExternalLink
                        aria-hidden
                        className="mt-[0.3em] size-3.5 shrink-0"
                      />
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            {entry.tags.length > 0 ? (
              <ul
                aria-label={tp("technologies")}
                className="flex flex-wrap gap-1.5"
              >
                {entry.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded border border-rule/70 bg-paper/50 px-1.5 py-0.5 font-mono text-[0.75rem] text-ink/85"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}
          </footer>
        ) : null}

        <nav aria-label={t("pager")} className="mt-12">
          <div className="grid gap-4 sm:grid-cols-2">
            {previous ? (
              <PagerLink
                projectSlug={projectSlug}
                entry={previous}
                label={t("previous")}
                direction="journal-prev"
              />
            ) : null}
            {next ? (
              <PagerLink
                projectSlug={projectSlug}
                entry={next}
                label={t("next")}
                direction="journal-next"
              />
            ) : null}
          </div>
          <p className="mt-4 text-sm text-muted [@media(hover:none)]:hidden">
            {t("keys")}
          </p>
        </nav>
      </article>
    </ViewTransition>
  );
}

function PagerLink({
  projectSlug,
  entry,
  label,
  direction,
}: {
  projectSlug: string;
  entry: JournalEntrySummary;
  label: string;
  direction: Direction;
}) {
  const next = direction === "journal-next";
  const Arrow = next ? ArrowRight : ArrowLeft;
  return (
    <Link
      href={entryPath(projectSlug, entry.id)}
      rel={next ? "next" : "prev"}
      transitionTypes={[direction]}
      className={`module group block p-4 no-underline ${next ? "sm:col-start-2 sm:text-right" : ""}`}
    >
      <span
        className={`flex items-center gap-2 text-sm text-muted ${next ? "sm:flex-row-reverse" : ""}`}
      >
        <Arrow
          aria-hidden
          className={`size-4 transition-transform group-hover:text-accent motion-reduce:transition-none ${next ? "group-hover:translate-x-0.5" : "group-hover:-translate-x-0.5"}`}
        />
        {label}
      </span>
      <span className="mt-1 block leading-snug font-semibold">
        {entry.title}
      </span>
    </Link>
  );
}
