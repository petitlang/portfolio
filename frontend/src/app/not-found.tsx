import type { Metadata } from "next";
import { htmlLang, LOCALE_NAMES, routing } from "@/i18n/routing";
import en from "../../messages/en.json";
import fr from "../../messages/fr.json";
import zh from "../../messages/zh.json";
import { archivo } from "./fonts";
import "./globals.css";

const MESSAGES = { fr, en, zh } as const;

export const metadata: Metadata = {
  title: `${fr.notFound.title} · Mouzheng LI`,
  robots: { index: false },
};

/**
 * One static 404 page for every language (Cloudflare serves out/404.html), so
 * it says the same thing in French, English and Chinese.
 */
export default function NotFound() {
  const [first, ...others] = routing.locales;
  return (
    <html lang={htmlLang(first)} className={archivo.variable}>
      <body className="flex min-h-dvh flex-col antialiased">
        <header className="border-b border-rule">
          <div className="mx-auto max-w-6xl px-5 py-4 sm:px-8">
            <a
              href="/fr/"
              className="font-semibold tracking-tight no-underline [font-stretch:112%]"
            >
              Mouzheng LI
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
