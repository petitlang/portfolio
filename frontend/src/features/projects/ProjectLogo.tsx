import { PROJECT_LOGOS } from "./logos";

/** The project's logo, or nothing when it has none of its own. */
export function ProjectLogo({
  slug,
  size,
  className = "",
}: {
  slug: string;
  /** Side of the square, in CSS pixels. */
  size: number;
  className?: string;
}) {
  const src = PROJECT_LOGOS[slug];
  if (!src) return null;
  return (
    // biome-ignore lint/performance/noImgElement: static export serves images unoptimized
    <img
      data-testid="project-logo"
      src={src}
      // The project's name is always next to it.
      alt=""
      width={size}
      height={size}
      decoding="async"
      // One shape for all, and an edge that shows a dark logo on the dark page.
      className={`shrink-0 rounded-[22%] ring-1 ring-rule ${className}`}
    />
  );
}
