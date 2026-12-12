import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/lib/content/types";

/**
 * The missing-page answer for one language, inside the site layout. The build
 * moves it to out/<locale>/404.html, the file Cloudflare serves for any
 * unknown address under that language (scripts/localize-404.mjs).
 */
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/404">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "notFound" });
  return { title: t("title"), robots: { index: false } };
}

export default async function LocalizedNotFound({
  params,
}: PageProps<"/[locale]/404">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "notFound" });

  return (
    <div className="mx-auto max-w-6xl px-5 pt-14 sm:px-8">
      <h1 className="text-[2.6rem] leading-[1.05] font-bold tracking-tight [font-stretch:118%]">
        {t("title")}
      </h1>
      <p className="mt-3 max-w-prose text-lg">{t("body")}</p>
      <p className="mt-8">
        <Link href="/" className="text-accent-ink hover:text-accent">
          {t("back")}
        </Link>
      </p>
    </div>
  );
}
