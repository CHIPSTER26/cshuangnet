import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getAllEntries } from "@/lib/notion";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const { entries } = await getAllEntries();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/blog`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/subscribe`, changeFrequency: "monthly", priority: 0.7 },
  ];

  const entryRoutes: MetadataRoute.Sitemap = entries.map((entry) => ({
    url: `${baseUrl}${entry.type === "link" ? `/links/${entry.slug}` : `/blog/${entry.slug}`}`,
    lastModified: new Date(entry.date),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...entryRoutes];
}
