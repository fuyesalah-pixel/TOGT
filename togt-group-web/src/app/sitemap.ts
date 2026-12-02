import type { MetadataRoute } from "next";
import { getGroupContent } from "@/lib/content";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://togttrading.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getGroupContent();
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/business`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.8 },
  ];
  const ventureRoutes: MetadataRoute.Sitemap = content.ventures.map((venture) => ({
    url: `${SITE_URL}/business/${venture.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  return [...staticRoutes, ...ventureRoutes];
}
