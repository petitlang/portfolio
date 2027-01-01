import type { ProjectDetail } from "@/lib/content/types";

/** Screenshots are phone screens, all of this size: their place is kept while they load. */
const WIDTH = 780;
const HEIGHT = 1688;

/**
 * Screens of the application, each opening full size in its own tab. Side by
 * side on a computer; on a phone, a row to swipe with the next screen peeking in.
 */
export function Screenshots({
  title,
  screenshots,
}: {
  title: string;
  screenshots: ProjectDetail["screenshots"];
}) {
  if (screenshots.length === 0) return null;
  return (
    <section aria-labelledby="screenshots-title" className="mt-10">
      <h2
        id="screenshots-title"
        className="text-xl font-semibold [font-stretch:112%]"
      >
        {title}
      </h2>
      <ul className="-mx-5 mt-4 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-3 sm:mx-0 sm:grid sm:max-w-4xl sm:grid-cols-4 sm:gap-5 sm:overflow-visible sm:p-0">
        {screenshots.map(({ src, alt }) => (
          <li key={src} className="w-36 shrink-0 snap-start sm:w-auto">
            <a
              href={src}
              target="_blank"
              rel="noopener"
              className="block overflow-hidden rounded-lg border border-rule transition-colors hover:border-accent"
            >
              {/* biome-ignore lint/performance/noImgElement: static export serves images unoptimized */}
              <img
                data-testid="screenshot"
                src={src}
                alt={alt}
                width={WIDTH}
                height={HEIGHT}
                loading="lazy"
                decoding="async"
                className="h-auto w-full"
              />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
