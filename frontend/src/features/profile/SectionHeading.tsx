import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** A section title with its icon, and a trace running off to the right. */
export function SectionHeading({
  id,
  icon: Icon,
  children,
  aside,
}: {
  id: string;
  icon: LucideIcon;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-md border border-rule bg-panel text-accent">
        <Icon aria-hidden className="size-[1.1rem]" strokeWidth={1.75} />
      </span>
      <h2
        id={id}
        className="text-2xl font-semibold tracking-tight [font-stretch:115%]"
      >
        {children}
      </h2>
      <span
        aria-hidden
        className="relative h-px flex-1 bg-gradient-to-r from-rule to-transparent after:absolute after:top-1/2 after:left-0 after:size-1.5 after:-translate-y-1/2 after:rounded-full after:bg-rule"
      />
      {aside}
    </div>
  );
}
