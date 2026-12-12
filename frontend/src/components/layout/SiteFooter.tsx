import { Code, Mail } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { GitHubIcon, LinkedInIcon } from "@/components/icons/BrandIcons";
import { getContentSource } from "@/lib/content";
import type { Locale } from "@/lib/content/types";
import { urlHandle } from "@/lib/links";

export async function SiteFooter({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "footer" });
  const content = getContentSource();
  const profile = await content.getProfile(locale);
  const site = await content.getProject("petitlang-fyi", locale);

  const links = [
    {
      label: t("email"),
      href: `mailto:${profile.email}`,
      text: profile.email,
      Icon: Mail,
    },
    {
      label: t("linkedin"),
      href: profile.linkedinUrl,
      text: urlHandle(profile.linkedinUrl),
      Icon: LinkedInIcon,
    },
    {
      label: t("github"),
      href: profile.githubUrl,
      text: urlHandle(profile.githubUrl),
      Icon: GitHubIcon,
    },
  ];

  return (
    <footer className="mt-24 border-t border-rule bg-board/60">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 text-sm sm:grid-cols-[1fr_auto] sm:px-8">
        <div>
          <h2 className="font-semibold [font-stretch:112%]">{t("contact")}</h2>
          <dl className="mt-4 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2.5">
            {links.map(({ label, href, text, Icon }) => (
              <div key={href} className="contents">
                <dt className="inline-flex items-center gap-2 text-muted">
                  <Icon aria-hidden className="size-4" />
                  {label}
                </dt>
                <dd>
                  <a
                    href={href}
                    className="break-all font-mono text-[0.8rem] text-accent-ink hover:text-accent"
                  >
                    {text}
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
              className="inline-flex items-center gap-2 text-accent-ink hover:text-accent"
            >
              <Code aria-hidden className="size-4" />
              {t("source")}
            </a>
          ) : null}
          <p className="mt-2">{t("note")}</p>
        </div>
      </div>
    </footer>
  );
}
