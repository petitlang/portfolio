import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ViewTransition } from "react";
import { ProjectDetail } from "@/features/projects/ProjectDetail";
import { getContentSource } from "@/lib/content";
import type { Locale } from "@/lib/content/types";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = await getContentSource().getProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/projects/[slug]">): Promise<Metadata> {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const project = await getContentSource().getProject(slug, locale);
  if (!project) return {};
  return pageMetadata({
    title: project.title,
    description: project.tagline,
    path: `/projects/${slug}/`,
    locale,
  });
}

export default async function ProjectPage({
  params,
}: PageProps<"/[locale]/projects/[slug]">) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  setRequestLocale(locale);
  const content = getContentSource();
  const [project, journal, profile] = await Promise.all([
    content.getProject(slug, locale),
    content.getJournal(slug, locale),
    content.getProfile(locale),
  ]);
  if (!project) notFound();
  return (
    <ViewTransition
      exit={{ "journal-open": "journal-fade", default: "none" }}
      default="none"
    >
      <ProjectDetail
        project={project}
        journal={journal}
        locale={locale}
        contactEmail={profile.email}
      />
    </ViewTransition>
  );
}
