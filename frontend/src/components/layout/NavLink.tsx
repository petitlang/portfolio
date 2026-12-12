"use client";

import type { ReactNode } from "react";
import { Link, usePathname } from "@/i18n/navigation";

/** A header link that marks itself as the current section. */
export function NavLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const current =
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className="relative inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 sm:px-2.5 text-muted no-underline transition-colors hover:bg-raised hover:text-ink aria-[current=page]:text-ink after:absolute after:inset-x-2.5 after:-bottom-[0.95rem] after:h-0.5 after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 aria-[current=page]:after:scale-x-100 motion-reduce:after:transition-none"
    >
      {children}
    </Link>
  );
}
