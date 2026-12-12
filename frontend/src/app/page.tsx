import { LOCALE_NAMES, routing } from "@/i18n/routing";

const SITE = "https://petitlang.fyi";

/**
 * `/` has no language. Cloudflare redirects it to `/fr/`; this page is the
 * fallback when that rule is missing: an instant refresh plus plain links.
 */
export default function RootPage() {
  return (
    <html lang="fr">
      <head>
        <meta httpEquiv="refresh" content="0; url=/fr/" />
        <title>Mouzheng LI</title>
        <link rel="canonical" href={`${SITE}/fr/`} />
        <meta name="robots" content="noindex" />
      </head>
      <body>
        <ul>
          {routing.locales.map((locale) => (
            <li key={locale}>
              <a href={`/${locale}/`} hrefLang={locale}>
                {LOCALE_NAMES[locale]}
              </a>
            </li>
          ))}
        </ul>
      </body>
    </html>
  );
}
