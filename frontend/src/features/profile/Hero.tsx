import { FileText, Mail, MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { GitHubIcon, LinkedInIcon } from "@/components/icons/BrandIcons";
import { Link } from "@/i18n/navigation";
import type { Locale, Profile } from "@/lib/content/types";
import { SITE_URL } from "@/lib/seo";
import { BoardArt } from "./BoardArt";

export function initials(fullName: string) {
  return fullName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/** First screen: who, what, where, how to get in touch, and the board. */
export async function Hero({
  profile,
  locale,
}: {
  profile: Profile;
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "home" });

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-6">
      <div className="motion-safe:animate-fade-in">
        {profile.photo ? (
          // biome-ignore lint/performance/noImgElement: static export serves images unoptimized
          <img
            src={profile.photo.src}
            alt={profile.photo.alt}
            width={88}
            height={88}
            className="size-22 rounded-lg border border-rule object-cover"
          />
        ) : null}

        <h1 className="mt-5 text-[2.6rem] leading-[1.02] font-bold tracking-tight [font-stretch:125%] sm:text-[3.4rem]">
          {profile.fullName}
        </h1>
        <p
          data-testid="headline"
          className="mt-4 max-w-xl text-lg leading-snug text-ink/90 sm:text-xl"
        >
          {profile.headline}
        </p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-muted">
          <MapPin aria-hidden className="size-4 text-accent" />
          {profile.location}
        </p>

        <div data-testid="open-to" className="module mt-7 max-w-xl p-4">
          <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-led-up">
            <span
              aria-hidden
              className="size-2 rounded-full bg-led-up shadow-[0_0_8px_var(--color-led-up)] motion-safe:animate-led"
            />
            {t("openToLabel")}
          </h2>
          <p className="mt-1.5 text-[0.95rem] leading-relaxed">
            {profile.openTo}
          </p>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2.5 font-semibold text-paper no-underline transition-colors hover:bg-accent-ink"
          >
            <Mail aria-hidden className="size-4" />
            {t("emailMe")}
          </a>
          <Link
            href="/cv"
            className="inline-flex items-center gap-2 rounded-md border border-rule px-4 py-2.5 font-medium no-underline transition-colors hover:border-accent hover:text-accent-ink"
          >
            <FileText aria-hidden className="size-4" />
            {t("viewCv")}
          </Link>
        </div>

        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem]">
          <li>
            <a
              href={profile.linkedinUrl}
              className="inline-flex items-center gap-2 text-muted no-underline transition-colors hover:text-accent-ink"
            >
              <LinkedInIcon className="size-4" />
              LinkedIn
            </a>
          </li>
          <li>
            <a
              href={profile.githubUrl}
              className="inline-flex items-center gap-2 text-muted no-underline transition-colors hover:text-accent-ink"
            >
              <GitHubIcon className="size-4" />
              GitHub
            </a>
          </li>
        </ul>

        <h2 className="sr-only">{t("languages")}</h2>
        <dl className="mt-6 flex flex-wrap gap-2 text-sm">
          {profile.languages.map((language) => (
            <div key={language.name} className="chip gap-2">
              <dt className="font-medium">{language.name}</dt>
              <dd className="font-mono text-xs text-muted">{language.level}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mx-auto w-full max-w-[34rem] lg:max-w-none">
        <BoardArt
          initials={initials(profile.fullName)}
          host={new URL(SITE_URL).host}
        />
      </div>
    </div>
  );
}
