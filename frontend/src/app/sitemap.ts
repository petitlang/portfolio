import type { MetadataRoute } from "next";
import { getContentSource } from "@/lib/content";
import { journalPages } from "@/lib/journal-pages";
import { sitemapEntries } from "@/lib/seo";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = getContentSource();
  return sitemapEntries(
    await content.getProjectSlugs(),
    await journalPages(content),
  );
}
