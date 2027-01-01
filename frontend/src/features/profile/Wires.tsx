import { WIRED_PINS } from "./Chip";

/** Height of the band the wires cross between the introduction and the cards. */
const BAND = 52;
const BEND = 10;

/** The wires leaving the chip, beside the introduction. */
export function WireStems() {
  return (
    <div aria-hidden className="relative flex-1 max-lg:hidden">
      {WIRED_PINS.map((pin) => (
        <span key={pin} className="wire-stem" style={{ left: pin }} />
      ))}
    </div>
  );
}

/**
 * One wire from the chip to each main project, ending above its logo. Each
 * turns with the 45° bends of a circuit board; pointing at a project lights
 * its wire (home.css). Only where the three cards stand side by side.
 */
export function Wires() {
  return (
    <div
      aria-hidden
      className="relative z-10 max-lg:hidden"
      style={{ height: BAND }}
    >
      {WIRED_PINS.map((pin, i) => {
        // The farthest card's wire turns first, so no wire crosses another.
        const y = BAND - 16 - i * 12;
        return (
          <svg
            key={pin}
            role="presentation"
            className="wire"
            height={BAND}
            style={{
              left: pin,
              // Card i starts after i columns and gaps; its logo's middle is 53px in.
              width: `calc(${i} * (100% + 1.25rem) / 3 + ${53 - pin - BEND}px)`,
              animationDelay: `${0.15 + i * 0.12}s`,
            }}
          >
            <path d={`M0 0V${y - BEND}L${BEND} ${y}`} />
            <line x1={BEND} x2="100%" y1={y} y2={y} />
            <svg role="presentation" x="100%" overflow="visible">
              <path d={`M0 ${y}L${BEND} ${y + BEND}V${BAND}`} />
              <circle cx={BEND} cy={BAND} r="4" />
            </svg>
          </svg>
        );
      })}
    </div>
  );
}
