import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DemoCards } from "@/features/profile/DemoCards";
import { EducationList } from "@/features/profile/EducationList";
import { ExperienceTimeline } from "@/features/profile/ExperienceTimeline";
import { FeaturedProjects } from "@/features/profile/FeaturedProjects";
import { Hero } from "@/features/profile/Hero";
import { SkillsGrid } from "@/features/profile/SkillsGrid";
import { getContentSource } from "@/lib/content";
import type { Locale } from "@/lib/content/types";
import { journalTeasers } from "@/lib/journal-pages";
import { pageMetadata, personJsonLd } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "meta" });
  const profile = await getContentSource().getProfile(locale);
  return pageMetadata({
    title: `${profile.fullName} · ${profile.headline}`,
    absoluteTitle: true,
    description: t("description"),
    path: "/",
    locale,
  });
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const content = getContentSource();
  const [profile, experiences, education, skills, projects] = await Promise.all(
    [
      content.getProfile(locale),
      content.getExperiences(locale),
      content.getEducation(locale),
      content.getSkillGroups(locale),
      content.getProjects(locale),
    ],
  );
  const featured = projects.filter((p) => p.featured);
  const journals = await journalTeasers(content, featured, locale);
  const jsonLd = JSON.stringify(personJsonLd(profile, locale)).replace(
    /</g,
    "\\u003c",
  );

  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD built from our own content, "<" escaped
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <div className="wired mx-auto max-w-6xl px-5 pt-6 sm:px-8 lg:pt-9">
        <Hero profile={profile} locale={locale} />
        <FeaturedProjects
          projects={featured}
          journals={journals}
          locale={locale}
        />
      </div>
      <div className="mx-auto mt-16 max-w-6xl space-y-20 px-5 pb-6 sm:px-8 lg:mt-20">
        <ExperienceTimeline experiences={experiences} locale={locale} />
        <DemoCards
          projects={projects.filter((p) => p.kind === "live-demo")}
          locale={locale}
          contactEmail={profile.email}
        />
        <EducationList
          education={education}
          languages={profile.languages}
          locale={locale}
        />
        <SkillsGrid groups={skills} locale={locale} />
      </div>
    </>
  );
}
