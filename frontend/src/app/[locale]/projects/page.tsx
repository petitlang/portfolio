import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProjectGrid } from "@/features/projects/ProjectGrid";
import { getContentSource } from "@/lib/content";
import type { Locale } from "@/lib/content/types";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/projects">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "projects" });
  return pageMetadata({
    title: t("title"),
    description: t("intro"),
    path: "/projects/",
    locale,
  });
}

export default async function ProjectsPage({
  params,
}: PageProps<"/[locale]/projects">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "projects" });
  const projects = await getContentSource().getProjects(locale);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 lg:pt-14">
      <h1 className="text-[2.6rem] leading-[1.05] font-bold tracking-tight [font-stretch:118%]">
        {t("title")}
      </h1>
      <p className="mt-3 max-w-prose text-lg leading-relaxed text-muted">
        {t("intro")}
      </p>
      <ProjectGrid projects={projects} />
    </div>
  );
}
