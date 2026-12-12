/**
 * The hero picture: a chip on a circuit board. Traces draw themselves on load,
 * then signals run along some of them. Pure SVG and CSS, so it shows in the
 * static HTML; under reduced motion everything is drawn and still.
 */

const W = 600;
const H = 460;
const CX = 300;
const CY = 230;
const HALF = 66; // half the chip's side
const PIN = 8; // pin length
const PITCH = 16;
const PINS = [-3, -2, -1, 0, 1, 2, 3];

type Side = "left" | "right" | "top" | "bottom";
type Trace = {
  d: string;
  end: [number, number];
  delay: number;
  pulse: boolean;
};

/** Route one pin outward: straight, a 45° fan-out, then straight to a via. */
function route(side: Side, k: number, i: number): Trace {
  const spread = Math.abs(k) * 15 + (k === 0 ? 0 : 10);
  const sign = Math.sign(k);
  const out = 18 + Math.abs(k) * 7;
  const order = { left: 0, top: 1, right: 2, bottom: 3 }[side];
  const delay = 0.25 + order * 0.12 + Math.abs(k) * 0.07;
  const pulse = (i + order) % 3 === 0;

  if (side === "left" || side === "right") {
    const dir = side === "left" ? -1 : 1;
    const x0 = CX + dir * (HALF + PIN);
    const y0 = CY + k * PITCH;
    const x1 = x0 + dir * out;
    const x2 = x1 + dir * spread;
    const y2 = y0 + sign * spread;
    const xEnd = side === "left" ? 22 + (i % 2) * 30 : W - 22 - (i % 2) * 30;
    return {
      d: `M${x0} ${y0}H${x1}L${x2} ${y2}H${xEnd}`,
      end: [xEnd, y2],
      delay,
      pulse,
    };
  }
  const dir = side === "top" ? -1 : 1;
  const x0 = CX + k * PITCH;
  const y0 = CY + dir * (HALF + PIN);
  const y1 = y0 + dir * out;
  const x2 = x0 + sign * spread;
  const y2 = y1 + dir * spread;
  const yEnd = side === "top" ? 20 + (i % 2) * 26 : H - 20 - (i % 2) * 26;
  return {
    d: `M${x0} ${y0}V${y1}L${x2} ${y2}V${yEnd}`,
    end: [x2, yEnd],
    delay,
    pulse,
  };
}

const SIDES: Side[] = ["left", "top", "right", "bottom"];
const TRACES = SIDES.flatMap((side) =>
  PINS.map((k, i) => ({ side, k, ...route(side, k, i) })),
);

function pinPath(side: Side, k: number) {
  if (side === "left" || side === "right") {
    const dir = side === "left" ? -1 : 1;
    const x = CX + dir * HALF;
    const y = CY + k * PITCH;
    return `M${x} ${y}h${dir * PIN}`;
  }
  const dir = side === "top" ? -1 : 1;
  const x = CX + k * PITCH;
  const y = CY + dir * HALF;
  return `M${x} ${y}v${dir * PIN}`;
}

export function BoardArt({
  initials,
  host,
}: {
  initials: string;
  host: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="presentation"
      aria-hidden
      className="h-auto w-full"
    >
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="halo" cx="50%" cy="50%" r="50%">
          <stop
            offset="0%"
            stopColor="var(--color-accent)"
            stopOpacity="0.18"
          />
          <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx={CX} cy={CY} r="190" fill="url(#halo)" />

      {/* Copper traces, drawn in on load. */}
      <g
        fill="none"
        stroke="var(--color-trace)"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {TRACES.map((trace) => (
          <path
            key={`${trace.side}${trace.k}`}
            d={trace.d}
            pathLength={1}
            strokeDasharray="1"
            className="motion-safe:animate-trace-draw"
            style={{ animationDelay: `${trace.delay}s` }}
          />
        ))}
      </g>

      {/* Vias where the traces end. */}
      <g className="motion-safe:animate-fade-in [animation-delay:1.3s]">
        {TRACES.map((trace) => (
          <g key={`via${trace.side}${trace.k}`}>
            <circle
              cx={trace.end[0]}
              cy={trace.end[1]}
              r="5"
              fill="var(--color-paper)"
              stroke="var(--color-accent)"
              strokeOpacity="0.7"
              strokeWidth="2"
            />
            <circle
              cx={trace.end[0]}
              cy={trace.end[1]}
              r="1.6"
              fill="var(--color-accent)"
              fillOpacity="0.6"
            />
          </g>
        ))}
      </g>

      {/* Signals running out from the chip. */}
      <g
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="2.6"
        strokeLinecap="round"
        filter="url(#glow)"
        className="motion-reduce:hidden"
      >
        {TRACES.filter((trace) => trace.pulse).map((trace, n) => (
          <path
            key={`pulse${trace.side}${trace.k}`}
            d={trace.d}
            pathLength={1}
            strokeDasharray="0.08 1"
            strokeDashoffset="1.08"
            className="animate-pulse-run"
            style={{
              animationDelay: `${1.6 + n * 0.45}s`,
              animationDuration: `${2.8 + (n % 4) * 0.6}s`,
            }}
          />
        ))}
      </g>

      {/* The chip itself. */}
      <g className="motion-safe:animate-fade-in">
        <g stroke="var(--color-accent)" strokeWidth="3" strokeLinecap="round">
          {SIDES.flatMap((side) =>
            PINS.map((k) => (
              <path key={`pin${side}${k}`} d={pinPath(side, k)} />
            )),
          )}
        </g>
        <rect
          x={CX - HALF}
          y={CY - HALF}
          width={HALF * 2}
          height={HALF * 2}
          rx="8"
          fill="var(--color-panel)"
          stroke="var(--color-rule)"
          strokeWidth="2"
        />
        <rect
          x={CX - HALF + 10}
          y={CY - HALF + 10}
          width={HALF * 2 - 20}
          height={HALF * 2 - 20}
          rx="4"
          fill="none"
          stroke="var(--color-trace)"
          strokeDasharray="3 4"
        />
        <circle
          cx={CX - HALF + 18}
          cy={CY - HALF + 18}
          r="3.5"
          fill="var(--color-led-up)"
          className="motion-safe:animate-led"
        />
        <text
          x={CX}
          y={CY + 8}
          textAnchor="middle"
          fill="var(--color-ink)"
          fontSize="36"
          fontWeight="700"
          style={{ fontStretch: "125%" }}
        >
          {initials}
        </text>
        <text
          x={CX}
          y={CY + 34}
          textAnchor="middle"
          fill="var(--color-muted)"
          fontSize="10"
          className="font-mono"
        >
          {host}
        </text>
      </g>

      <text
        x={CX + HALF + 4}
        y={CY - HALF - 8}
        fill="var(--color-muted)"
        fontSize="11"
        className="font-mono"
      >
        U1
      </text>
    </svg>
  );
}
