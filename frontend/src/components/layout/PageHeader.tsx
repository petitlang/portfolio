import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** A page's title block: its icon on a pad, the title, one line of intro. */
export function PageHeader({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="motion-safe:animate-fade-in">
      <div className="flex items-center gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-lg border border-rule bg-panel text-accent shadow-[0_0_24px_-8px_var(--color-accent)]">
          <Icon aria-hidden className="size-6" strokeWidth={1.6} />
        </span>
        <h1 className="text-[2.4rem] leading-[1.05] font-bold tracking-tight [font-stretch:122%] sm:text-[2.9rem]">
          {title}
        </h1>
      </div>
      {children ? (
        <p className="mt-4 max-w-prose text-lg leading-relaxed text-muted">
          {children}
        </p>
      ) : null}
    </header>
  );
}
