import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale, Profile } from "@/lib/content/types";

function initials(fullName: string) {
  return fullName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/** Identity rail: who, what, where, and how to get in touch. */
export async function Hero({
  profile,
  locale,
}: {
  profile: Profile;
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "home" });

  return (
    <div className="lg:sticky lg:top-10">
      {profile.photo ? (
        // biome-ignore lint/performance/noImgElement: static export serves images unoptimized
        <img
          src={profile.photo.src}
          alt={profile.photo.alt}
          width={96}
          height={96}
          className="size-24 rounded-md object-cover"
        />
      ) : (
        <div
          aria-hidden
          className="grid size-24 place-items-center rounded-md bg-ink text-3xl font-bold text-paper [font-stretch:125%]"
        >
          {initials(profile.fullName)}
        </div>
      )}

      <h1 className="mt-6 text-[2.25rem] leading-[1.05] font-bold tracking-tight [font-stretch:118%]">
        {profile.fullName}
      </h1>
      <p className="mt-3 text-lg leading-snug">{profile.headline}</p>
      <p className="mt-2 text-muted">{profile.location}</p>

      <div className="mt-6 border-l-2 border-accent pl-4">
        <h2 className="text-sm font-semibold">{t("openToLabel")}</h2>
        <p className="mt-1 text-[0.95rem] leading-relaxed">{profile.openTo}</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={`mailto:${profile.email}`}
          className="rounded-md bg-accent px-4 py-2.5 font-medium text-paper no-underline hover:bg-accent-ink"
        >
          {t("emailMe")}
        </a>
        <Link
          href="/cv"
          className="rounded-md border border-ink/25 px-4 py-2.5 font-medium no-underline hover:border-ink"
        >
          {t("viewCv")}
        </Link>
      </div>
      <ul className="mt-4 flex gap-5 text-[0.95rem]">
        <li>
          <a
            href={profile.linkedinUrl}
            className="text-accent-ink hover:text-accent"
          >
            LinkedIn
          </a>
        </li>
        <li>
          <a
            href={profile.githubUrl}
            className="text-accent-ink hover:text-accent"
          >
            GitHub
          </a>
        </li>
      </ul>

      <h2 className="mt-8 text-sm font-semibold">{t("languages")}</h2>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.95rem]">
        {profile.languages.map((language) => (
          <div key={language.name} className="contents">
            <dt>{language.name}</dt>
            <dd className="text-muted">{language.level}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
