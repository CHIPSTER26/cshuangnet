import { siteConfig } from "@/config/site";
import { getAllEntries } from "@/lib/notion";

export const revalidate = 300;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Set to true to reactivate the /rss.xml feed
const RSS_ENABLED = false;

export async function GET() {
  if (!RSS_ENABLED) {
    return new Response("Not found", { status: 404 });
  }

  const { entries } = await getAllEntries();
  const baseUrl = siteConfig.url.replace(/\/$/, "");

  const itemsXml = entries
    .map((entry) => {
      const path = entry.type === "link" ? `/links/${entry.slug}` : `/blog/${entry.slug}`;
      const link = `${baseUrl}${path}`;
      const pubDate = new Date(entry.date).toUTCString();
      return `    <item>
      <title>${escapeXml(entry.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <description>${escapeXml(entry.summary || entry.title)}</description>
    </item>`;
    })
    .join("\n");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteConfig.name)}</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>${escapeXml(siteConfig.tagline)}</description>
    <language>en</language>
    <atom:link href="${escapeXml(`${baseUrl}/rss.xml`)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
