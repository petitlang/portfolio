import { FileDown, FileText } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/layout/PageHeader";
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
      <PageHeader icon={FileText} title={t("title")}>
        {t("intro")}
      </PageHeader>

      <ul className="mt-6 flex flex-wrap gap-3">
        {order.map((language, index) => (
          <li key={language}>
            <a
              href={FILES[language]}
              hrefLang={language}
              className={
                index === 0
                  ? "inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2.5 font-semibold text-paper no-underline transition-colors hover:bg-accent-ink"
                  : "inline-flex items-center gap-2 rounded-md border border-rule px-4 py-2.5 font-medium no-underline transition-colors hover:border-accent hover:text-accent-ink"
              }
            >
              <FileDown aria-hidden className="size-4" />
              {t(language)}
            </a>
          </li>
        ))}
      </ul>

      <section
        aria-label={t("preview")}
        className="module mt-10 hidden p-2 md:block"
      >
        <object
          data={preview}
          type="application/pdf"
          className="h-[80vh] w-full rounded-lg border border-rule bg-white"
        >
          <p className="p-6">{t("previewFallback")}</p>
        </object>
      </section>
    </div>
  );
}
