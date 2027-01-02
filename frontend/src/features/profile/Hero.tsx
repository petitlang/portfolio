import { FileText, Mail, MapPin, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { GitHubIcon, LinkedInIcon } from "@/components/icons/BrandIcons";
import { Link } from "@/i18n/navigation";
import { languageDetails } from "@/lib/content/language-details";
import type { Locale, Profile } from "@/lib/content/types";
import { Chip } from "./Chip";
import { CopyableText } from "./CopyableText";
import { LanguageTags } from "./LanguageTags";
import { WireStems } from "./Wires";

export function initials(fullName: string) {
  return fullName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/**
 * A short introduction: who, where, which languages, looking for what, and how
 * to get in touch.
 * It stays short so that the main projects show on the first screen; the chip
 * is where their wires start.
 */
export async function Hero({
  profile,
  locale,
}: {
  profile: Profile;
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "home" });
  const contact = [
    {
      label: t("email"),
      text: profile.email,
      copyLabel: t("copyEmail"),
      Icon: Mail,
    },
    {
      label: t("phone"),
      text: profile.phone,
      copyLabel: t("copyPhone"),
      Icon: Phone,
    },
  ];

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-x-7 lg:gap-y-3">
      <div className="flex flex-col lg:row-span-3">
        {profile.photo ? (
          // biome-ignore lint/performance/noImgElement: static export serves images unoptimized
          <img
            src={profile.photo.src}
            alt={profile.photo.alt}
            width={88}
            height={88}
            className="size-16 rounded-lg border border-rule object-cover lg:size-22"
          />
        ) : (
          <Chip
            initials={initials(profile.fullName)}
            className="size-16 lg:size-22"
          />
        )}
        <WireStems />
      </div>

      <div className="self-center">
        <h1 className="text-[1.9rem] leading-[1.05] font-bold tracking-tight [font-stretch:125%] sm:text-[2.6rem] lg:text-[3rem]">
          {profile.fullName}
        </h1>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-0.5 leading-snug lg:text-lg">
          <span data-testid="headline" className="text-ink/90">
            {profile.headline}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[0.95rem] text-muted max-lg:hidden">
            <MapPin aria-hidden className="size-4 text-accent" />
            {profile.location}
          </span>
        </p>
      </div>

      <div className="max-lg:col-span-2 lg:col-start-2">
        <h2 className="sr-only">{t("languages")}</h2>
        <LanguageTags
          languages={profile.languages.map((language) => ({
            ...language,
            details: languageDetails(language.level, locale),
          }))}
        />
      </div>

      <div
        data-testid="open-to"
        className="max-w-xl text-[0.95rem] leading-relaxed max-lg:col-span-2 lg:col-start-2"
      >
        <h2 className="inline-flex items-center gap-2 font-semibold text-led-up">
          <span
            aria-hidden
            className="size-2 rounded-full bg-led-up shadow-[0_0_8px_var(--color-led-up)]"
          />
          {t("openToLabel")}
        </h2>
        <p>{profile.openTo}</p>
      </div>

      {/* On a computer: beside the text, the two buttons, the email and phone to copy, the two links. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 max-lg:col-span-2 lg:col-start-3 lg:row-span-3 lg:row-start-1 lg:grid lg:grid-cols-[auto_auto] lg:content-center lg:gap-x-3">
        <a
          href={`mailto:${profile.email}`}
          className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 font-semibold text-paper no-underline transition-colors hover:bg-accent-ink"
        >
          <Mail aria-hidden className="size-4" />
          {t("emailMe")}
        </a>
        <Link
          href="/cv"
          className="inline-flex items-center gap-2 rounded-md border border-rule px-4 py-2 font-medium no-underline transition-colors hover:border-accent hover:text-accent-ink"
        >
          <FileText aria-hidden className="size-4" />
          {t("viewCv")}
        </Link>
        <dl data-testid="contact-details" className="w-full lg:col-span-2">
          {contact.map(({ label, text, copyLabel, Icon }) => (
            <div key={text} className="flex items-center gap-2">
              <dt>
                <Icon aria-hidden className="size-4 text-accent" />
                <span className="sr-only">{label}</span>
              </dt>
              <dd className="inline-flex items-center gap-1">
                <CopyableText
                  text={text}
                  copyLabel={copyLabel}
                  copiedLabel={t("copied")}
                />
              </dd>
            </div>
          ))}
        </dl>
        <a
          href={profile.linkedinUrl}
          className="inline-flex items-center gap-2 text-[0.95rem] text-muted no-underline transition-colors hover:text-accent-ink"
        >
          <LinkedInIcon className="size-4" />
          LinkedIn
        </a>
        <a
          href={profile.githubUrl}
          className="inline-flex items-center gap-2 text-[0.95rem] text-muted no-underline transition-colors hover:text-accent-ink"
        >
          <GitHubIcon className="size-4" />
          GitHub
        </a>
      </div>
    </div>
  );
}
