import { getTranslations } from "next-intl/server";
import { getContentSource } from "@/lib/content";
import type { Locale } from "@/lib/content/types";
import { urlHandle } from "@/lib/links";

export async function SiteFooter({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "footer" });
  const content = getContentSource();
  const profile = await content.getProfile(locale);
  const site = await content.getProject("petitlang-fyi", locale);

  const links = [
    { label: t("email"), href: `mailto:${profile.email}`, text: profile.email },
    {
      label: t("linkedin"),
      href: profile.linkedinUrl,
      text: urlHandle(profile.linkedinUrl),
    },
    {
      label: t("github"),
      href: profile.githubUrl,
      text: urlHandle(profile.githubUrl),
    },
  ];

  return (
    <footer className="mt-24 border-t border-rule">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 text-sm sm:grid-cols-[1fr_auto] sm:px-8">
        <div>
          <h2 className="font-semibold">{t("contact")}</h2>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            {links.map((link) => (
              <div key={link.href} className="contents">
                <dt className="text-muted">{link.label}</dt>
                <dd>
                  <a
                    href={link.href}
                    className="break-all text-accent-ink hover:text-accent"
                  >
                    {link.text}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="text-muted sm:text-right">
          {site?.repoUrl ? (
            <a
              href={site.repoUrl}
              className="text-accent-ink hover:text-accent"
            >
              {t("source")}
            </a>
          ) : null}
          <p className="mt-1">{t("note")}</p>
        </div>
      </div>
    </footer>
  );
}
