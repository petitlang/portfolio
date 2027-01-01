/** Where the chip's pins are, in pixels at full size; the middle three carry the wires. */
const PINS = [20, 32, 44, 56, 68];
export const WIRED_PINS = PINS.slice(1, 4);

const SIZE = 88;
const EDGE = 9; // from the picture's edge to the chip's body

/** The owner's initials as a chip, pins on all four sides. */
export function Chip({
  initials,
  className = "",
}: {
  initials: string;
  className?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      role="presentation"
      aria-hidden
      className={className}
    >
      <path
        d={PINS.map(
          (p) =>
            `M${p} 1V${EDGE}M${p} ${SIZE - EDGE}V${SIZE}M1 ${p}H${EDGE}M${SIZE - EDGE} ${p}H${SIZE - 1}`,
        ).join("")}
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="2"
      />
      <rect
        x={EDGE}
        y={EDGE}
        width={SIZE - 2 * EDGE}
        height={SIZE - 2 * EDGE}
        rx="6"
        fill="var(--color-panel)"
        stroke="var(--color-trace)"
        strokeWidth="1.5"
      />
      <circle cx="18" cy="18" r="2.2" fill="var(--color-led-up)" />
      <text
        x={SIZE / 2}
        y={SIZE / 2 + 9}
        textAnchor="middle"
        fill="var(--color-silk)"
        className="text-[25px] font-bold [font-stretch:125%]"
      >
        {initials}
      </text>
    </svg>
  );
}
