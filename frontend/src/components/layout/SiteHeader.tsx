import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getContentSource } from "@/lib/content";
import type { Locale } from "@/lib/content/types";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { NavLink } from "./NavLink";

const SECTIONS = [
  { key: "home", href: "/" },
  { key: "projects", href: "/projects" },
  { key: "ops", href: "/ops" },
  { key: "cv", href: "/cv" },
] as const;

export async function SiteHeader({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "nav" });
  const tl = await getTranslations({ locale, namespace: "language" });
  const profile = await getContentSource().getProfile(locale);

  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 sm:px-8">
        <Link
          href="/"
          className="mr-auto font-semibold tracking-tight [font-stretch:112%] no-underline"
        >
          {profile.fullName}
        </Link>
        <nav
          aria-label={t("label")}
          className="order-3 w-full sm:order-none sm:w-auto"
        >
          <ul className="flex gap-5 text-[0.95rem]">
            {SECTIONS.map((section) => (
              <li key={section.key}>
                <NavLink href={section.href}>{t(section.key)}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <LanguageSwitcher label={tl("label")} />
      </div>
    </header>
  );
}
