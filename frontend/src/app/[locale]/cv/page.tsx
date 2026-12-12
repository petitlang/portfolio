import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/content/types";
import { pageMetadata } from "@/lib/seo";

const FILES = {
  fr: "/cv/CV_MouzhengLI_2027_FR.pdf",
  en: "/cv/CV_MouzhengLI_2027_EN.pdf",
} as const;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/cv">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "cv" });
  return pageMetadata({
    title: t("title"),
    description: t("intro"),
    path: "/cv/",
    locale,
  });
}

export default async function CvPage({ params }: PageProps<"/[locale]/cv">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "cv" });
  // French page leads with the French CV; English and Chinese pages with the English one.
  const order =
    locale === "fr" ? (["fr", "en"] as const) : (["en", "fr"] as const);
  const preview = FILES[order[0]];

  return (
    <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 lg:pt-14">
      <h1 className="text-[2.6rem] leading-[1.05] font-bold tracking-tight [font-stretch:118%]">
        {t("title")}
      </h1>
      <p className="mt-3 max-w-prose text-lg leading-relaxed text-muted">
        {t("intro")}
      </p>

      <ul className="mt-6 flex flex-wrap gap-3">
        {order.map((language, index) => (
          <li key={language}>
            <a
              href={FILES[language]}
              hrefLang={language}
              className={
                index === 0
                  ? "inline-block rounded-md bg-accent px-4 py-2.5 font-medium text-paper no-underline hover:bg-accent-ink"
                  : "inline-block rounded-md border border-ink/25 px-4 py-2.5 font-medium no-underline hover:border-ink"
              }
            >
              {t(language)}
            </a>
          </li>
        ))}
      </ul>

      <section aria-label={t("preview")} className="mt-10 hidden md:block">
        <object
          data={preview}
          type="application/pdf"
          className="h-[80vh] w-full rounded-md border border-rule bg-white"
        >
          <p className="p-6">{t("previewFallback")}</p>
        </object>
      </section>
    </div>
  );
}
