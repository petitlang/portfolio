"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LOCALE_NAMES, routing } from "@/i18n/routing";

/**
 * Switches language and stays on the same page. The missing-page answer is
 * served at whatever address was asked for, so from there each language leads
 * to its home page instead (the route segment says which page this is; the
 * address does not).
 */
export function LanguageSwitcher({ label }: { label: string }) {
  const onMissingPage = useSelectedLayoutSegment() === "404";
  const currentPath = usePathname();
  const pathname = onMissingPage ? "/" : currentPath;
  const current = useLocale();

  return (
    <nav aria-label={label}>
      <ul className="flex rounded-md border border-rule p-0.5 text-sm">
        {routing.locales.map((locale) => (
          <li key={locale}>
            <Link
              href={pathname}
              locale={locale}
              hrefLang={locale}
              lang={locale === "zh" ? "zh-Hans" : locale}
              aria-current={locale === current ? "true" : undefined}
              className="block rounded px-2 py-0.5 text-muted no-underline transition-colors hover:text-ink aria-[current=true]:bg-raised aria-[current=true]:font-semibold aria-[current=true]:text-accent-ink"
            >
              {LOCALE_NAMES[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
