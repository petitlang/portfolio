/**
 * The piece of trace that leads to the next pad, with a 45° bend: the copper,
 * the light that fills it, and the spark that runs along it. The shape is a
 * CSS clip path, so it fits an entry of any height.
 */
export function Trace({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`journal-trace ${className}`}>
      <span className="journal-copper" />
      <span className="journal-glow">
        <span className="journal-light" />
      </span>
      <span className="journal-spark" />
    </span>
  );
}
