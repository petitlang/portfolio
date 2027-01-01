import { FolderGit2 } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProjectGrid } from "@/features/projects/ProjectGrid";
import { getContentSource } from "@/lib/content";
import type { Locale } from "@/lib/content/types";
import { journalTeasers } from "@/lib/journal-pages";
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
  const content = getContentSource();
  const projects = await content.getProjects(locale);
  const journals = await journalTeasers(content, projects, locale);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 lg:pt-14">
      <PageHeader icon={FolderGit2} title={t("title")}>
        {t("intro")}
      </PageHeader>
      <ProjectGrid projects={projects} journals={journals} />
    </div>
  );
}
