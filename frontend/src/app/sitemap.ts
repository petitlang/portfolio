import type { MetadataRoute } from "next";
import { getContentSource } from "@/lib/content";
import { sitemapEntries } from "@/lib/seo";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return sitemapEntries(await getContentSource().getProjectSlugs());
}
