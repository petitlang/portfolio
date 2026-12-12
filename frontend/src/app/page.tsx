import { LOCALE_NAMES, routing } from "@/i18n/routing";
import { SITE_URL, siteName } from "@/lib/seo";

/**
 * `/` has no language. Cloudflare redirects it to `/fr/`; this page is the
 * fallback when that rule is missing: an instant refresh plus plain links.
 */
export default async function RootPage() {
  const name = await siteName();
  return (
    <html lang="fr">
      <head>
        <meta httpEquiv="refresh" content="0; url=/fr/" />
        <title>{name}</title>
        <link rel="canonical" href={`${SITE_URL}/fr/`} />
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
