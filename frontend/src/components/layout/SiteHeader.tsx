import { Activity, FileText, FolderGit2, House } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getContentSource } from "@/lib/content";
import type { Locale } from "@/lib/content/types";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { NavLink } from "./NavLink";

const SECTIONS = [
  { key: "home", href: "/", icon: House },
  { key: "projects", href: "/projects", icon: FolderGit2 },
  { key: "ops", href: "/ops", icon: Activity },
  { key: "cv", href: "/cv", icon: FileText },
] as const;

export async function SiteHeader({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "nav" });
  const tl = await getTranslations({ locale, namespace: "language" });
  const profile = await getContentSource().getProfile(locale);

  return (
    <header
      className="sticky top-0 z-40 border-b border-rule bg-paper/80 backdrop-blur-md"
      style={{ viewTransitionName: "site-header" }}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          className="group mr-auto inline-flex items-center gap-2.5 font-semibold tracking-tight no-underline [font-stretch:115%]"
        >
          <ChipMark />
          {profile.fullName}
        </Link>
        <nav
          aria-label={t("label")}
          className="order-3 w-full sm:order-none sm:w-auto"
        >
          <ul className="flex gap-1 text-[0.95rem]">
            {SECTIONS.map(({ key, href, icon: Icon }) => (
              <li key={key}>
                <NavLink href={href}>
                  <Icon
                    aria-hidden
                    className="size-4 max-sm:hidden"
                    strokeWidth={1.75}
                  />
                  {t(key)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <LanguageSwitcher label={tl("label")} />
      </div>
    </header>
  );
}

/** A tiny IC package: the site's mark. Its pins light up on hover. */
function ChipMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="size-6 text-accent transition-transform duration-300 group-hover:rotate-90 motion-reduce:transition-none"
    >
      <rect
        x="6"
        y="6"
        width="12"
        height="12"
        rx="2"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="9" cy="9" r="1" fill="currentColor" />
      <path
        d="M9 2v3M12 2v3M15 2v3M9 19v3M12 19v3M15 19v3M2 9h3M2 12h3M2 15h3M19 9h3M19 12h3M19 15h3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
