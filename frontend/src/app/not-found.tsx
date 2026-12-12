import type { Metadata } from "next";
import { htmlLang, LOCALE_NAMES, routing } from "@/i18n/routing";
import { siteName } from "@/lib/seo";
import en from "../../messages/en.json";
import fr from "../../messages/fr.json";
import zh from "../../messages/zh.json";
import { archivo, jetbrainsMono } from "./fonts";
import "./globals.css";

const MESSAGES = { fr, en, zh } as const;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `${fr.notFound.title} · ${await siteName()}`,
    robots: { index: false },
  };
}

/**
 * The fallback 404 (out/404.html) for addresses outside any language folder,
 * so it says the same thing in French, English and Chinese. Addresses under
 * /fr/, /en/ or /zh/ get their own language's page: see [locale]/404.
 */
export default async function NotFound() {
  const name = await siteName();
  const [first, ...others] = routing.locales;
  return (
    <html
      lang={htmlLang(first)}
      className={`${archivo.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-dvh flex-col antialiased">
        <header className="border-b border-rule">
          <div className="mx-auto max-w-6xl px-5 py-4 sm:px-8">
            <a
              href="/fr/"
              className="font-semibold tracking-tight no-underline [font-stretch:112%]"
            >
              {name}
            </a>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 pt-14 sm:px-8">
          <h1 className="text-[2.6rem] leading-[1.05] font-bold tracking-tight [font-stretch:118%]">
            {MESSAGES[first].notFound.title}
          </h1>
          <p className="mt-3 max-w-prose text-lg">
            {MESSAGES[first].notFound.body}
          </p>
          {others.map((locale) => (
            <p
              key={locale}
              lang={htmlLang(locale)}
              className="mt-4 max-w-prose text-muted"
            >
              {MESSAGES[locale].notFound.title}.{" "}
              {MESSAGES[locale].notFound.body}
            </p>
          ))}
          <ul className="mt-8 flex flex-wrap gap-6">
            {routing.locales.map((locale) => (
              <li key={locale}>
                <a
                  href={`/${locale}/`}
                  hrefLang={locale}
                  lang={htmlLang(locale)}
                  className="text-accent-ink hover:text-accent"
                >
                  {LOCALE_NAMES[locale]}
                </a>
              </li>
            ))}
          </ul>
        </main>
      </body>
    </html>
  );
}
