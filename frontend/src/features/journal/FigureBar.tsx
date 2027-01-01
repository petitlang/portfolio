import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { JournalHighlight } from "@/lib/content/types";

/**
 * An entry's key figure. With a before and an after, a bar shrinks (or grows)
 * once from one to the other and leaves the old length behind it.
 */
export function FigureBar({ highlight }: { highlight: JournalHighlight }) {
  const t = useTranslations("journal");
  if ("value" in highlight) {
    return (
      <figure className="module p-5">
        <p className="font-mono text-3xl font-semibold text-accent-ink tabular-nums">
          {highlight.value}
        </p>
        <figcaption className="mt-1 text-sm text-muted">
          {highlight.label}
        </figcaption>
      </figure>
    );
  }
  const { label, before, after } = highlight;
  const full = Math.max(before.amount, after.amount) || 1;
  const share = (amount: number) => `${(amount / full) * 100}%`;
  return (
    <figure className="module p-5 sm:p-6">
      <figcaption className="text-sm text-muted">{label}</figcaption>
      <p className="mt-2 flex flex-wrap items-center gap-x-4 font-mono font-semibold whitespace-nowrap tabular-nums">
        <span className="text-2xl text-muted">
          <span className="sr-only">{t("before")} </span>
          <span data-testid="figure-before">{before.text}</span>
        </span>
        <ArrowRight aria-hidden className="size-5 text-muted" />
        <span className="text-4xl text-accent-ink">
          <span className="sr-only">{t("after")} </span>
          <span data-testid="figure-after">{after.text}</span>
        </span>
      </p>
      <div aria-hidden className="figure-track">
        <span
          className="figure-before"
          style={{ width: share(before.amount) }}
        />
        <span
          className="figure-after"
          style={
            {
              "--before": share(before.amount),
              "--after": share(after.amount),
            } as React.CSSProperties
          }
        />
      </div>
    </figure>
  );
}
