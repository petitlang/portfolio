import { useTranslations } from "next-intl";
import type { JournalTeaser } from "./journal";

const WIDTH = 280;
const EDGE = 7;
const HIGH = 6;
const LOW = 16;

/** Pads along the strip, alternating between two heights. */
function pads(count: number) {
  const step = (WIDTH - 2 * EDGE) / (count - 1);
  return Array.from({ length: count }, (_, i) => ({
    x: EDGE + i * step,
    y: i % 2 === 0 ? LOW : HIGH,
  }));
}

/** From pad to pad with a 45° bend half way, like a trace on a board. */
function route(points: { x: number; y: number }[]) {
  const [start, ...rest] = points;
  let from = start;
  let d = `M${start.x} ${start.y}`;
  for (const to of rest) {
    const bend = Math.abs(to.y - from.y) / 2;
    const middle = (from.x + to.x) / 2;
    d += `H${middle - bend}L${middle + bend} ${to.y}H${to.x}`;
    from = to;
  }
  return d;
}

/**
 * A project's timeline in small, on its card: a trace with one pad per entry.
 * Pointing at the card sends a signal along it. It is a picture, not a link:
 * the whole card already opens the project.
 */
export function JournalStrip({ journal }: { journal: JournalTeaser }) {
  const t = useTranslations("journal");
  const points = pads(journal.count);
  const d = route(points);
  return (
    <div data-testid="journal-strip" className="mt-auto pt-5">
      <svg
        viewBox={`0 0 ${WIDTH} 22`}
        aria-hidden
        className="journal-strip h-auto w-full max-w-[20rem]"
      >
        <path d={d} className="journal-strip-trace" />
        <path d={d} pathLength={1} className="journal-strip-signal" />
        {points.map(({ x, y }, i) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r="4"
            className="journal-strip-pad"
            style={{ animationDelay: `${(i / (journal.count - 1)) * 0.8}s` }}
          />
        ))}
      </svg>
      <p className="mt-2.5 text-[0.8rem] font-medium text-ink/90">
        {t("cardLabel", { count: journal.count })}
      </p>
      <p className="mt-0.5 text-[0.8rem] leading-snug text-muted">
        {t("latest", { title: journal.latest })}
      </p>
    </div>
  );
}
