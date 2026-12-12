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
  const jsonLd = JSON.stringify(personJsonLd(profile, locale)).replace(
    /</g,
    "\\u003c",
  );

  return (
    <div className="mx-auto grid max-w-6xl gap-14 px-5 pt-10 pb-6 sm:px-8 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-16 lg:pt-14">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD built from our own content, "<" escaped
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <div>
        <Hero profile={profile} locale={locale} />
      </div>
      <div className="min-w-0 space-y-16">
        <DemoCards
          projects={projects.filter((p) => p.kind === "live-demo")}
          locale={locale}
        />
        <ExperienceTimeline experiences={experiences} locale={locale} />
        <FeaturedProjects
          projects={projects.filter((p) => p.featured)}
          locale={locale}
        />
        <EducationList education={education} locale={locale} />
        <SkillsGrid groups={skills} locale={locale} />
      </div>
    </div>
  );
}
