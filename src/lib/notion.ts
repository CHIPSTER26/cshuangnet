import { Client } from "@notionhq/client";
import type {
  BlockObjectResponse,
  PageObjectResponse,
  RichTextItemResponse,
} from "@notionhq/client/build/src/api-endpoints";
import { cache } from "react";
import { siteConfig } from "@/config/site";
import { SAMPLE_ALBUMS, SAMPLE_ENTRIES } from "./sample-data";
import type {
  AboutData,
  AlbumCategory,
  ContentBlock,
  DayGroup,
  Entry,
  EntryType,
  PhotoAlbum,
  PhotoItem,
  RichTextSegment,
} from "./types";

function getNotionClient(): Client | null {
  const token = process.env.NOTION_TOKEN?.trim();
  if (!token) return null;
  return new Client({ auth: token });
}

export function isNotionConfigured(): boolean {
  return Boolean(
    process.env.NOTION_TOKEN?.trim() &&
      (process.env.NOTION_DATABASE_ID?.trim() || process.env.NOTION_DATA_SOURCE_ID?.trim())
  );
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function extractDomain(rawUrl?: string): string | undefined {
  if (!rawUrl) return undefined;
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}

function mapRichText(items: RichTextItemResponse[] | undefined): RichTextSegment[] {
  if (!items) return [];
  return items.map((item) => {
    const color = item.annotations.color;
    const isHighlight = color.endsWith("_background") && color !== "default";
    return {
      text: item.plain_text,
      href: item.href,
      bold: item.annotations.bold,
      italic: item.annotations.italic,
      strikethrough: item.annotations.strikethrough,
      underline: item.annotations.underline,
      code: item.annotations.code,
      highlight: isHighlight,
      color,
    };
  });
}

function plainText(items: RichTextItemResponse[] | undefined): string {
  return (items ?? []).map((t) => t.plain_text).join("");
}

function getProp(page: PageObjectResponse, names: string[]) {
  for (const name of names) {
    if (name in page.properties) return page.properties[name];
  }
  const lowerEntries = Object.entries(page.properties).map(([k, v]) => [k.toLowerCase(), v] as const);
  for (const name of names) {
    const match = lowerEntries.find(([k]) => k === name.toLowerCase());
    if (match) return match[1];
  }
  return undefined;
}

function readTitle(page: PageObjectResponse): string {
  const prop = getProp(page, ["Title", "Name"]);
  if (prop?.type === "title") return plainText(prop.title) || "Untitled";
  for (const value of Object.values(page.properties)) {
    if (value.type === "title") return plainText(value.title) || "Untitled";
  }
  return "Untitled";
}

function readRichTextProp(page: PageObjectResponse, names: string[]): string {
  const prop = getProp(page, names);
  if (prop?.type === "rich_text") return plainText(prop.rich_text).trim();
  return "";
}

function readSelectProp(page: PageObjectResponse, names: string[]): string {
  const prop = getProp(page, names);
  if (prop?.type === "select") return prop.select?.name?.trim() ?? "";
  if (prop?.type === "status") return prop.status?.name?.trim() ?? "";
  return "";
}

function readMultiSelectProp(page: PageObjectResponse, names: string[]): string[] {
  const prop = getProp(page, names);
  if (prop?.type === "multi_select") return prop.multi_select.map((opt) => opt.name);
  return [];
}

function readUrlProp(page: PageObjectResponse, names: string[]): string | undefined {
  const prop = getProp(page, names);
  if (prop?.type === "url") return prop.url ?? undefined;
  return undefined;
}

function readDateProp(page: PageObjectResponse, names: string[]): string {
  const prop = getProp(page, names);
  if (prop?.type === "date" && prop.date?.start) return prop.date.start;
  return page.created_time;
}

function readFileUrl(page: PageObjectResponse, names: string[]): string | undefined {
  const prop = getProp(page, names);
  if (prop?.type === "files" && prop.files.length > 0) {
    const first = prop.files[0];
    if (first.type === "external") return first.external.url;
    if (first.type === "file") return first.file.url;
  }
  if (prop?.type === "url" && prop.url) return prop.url;
  if (page.cover?.type === "external") return page.cover.external.url;
  if (page.cover?.type === "file") return page.cover.file.url;
  return undefined;
}

function isPublishedPage(page: PageObjectResponse): boolean {
  const statusProp = getProp(page, ["Status", "State"]);
  if (statusProp?.type === "status") {
    return statusProp.status?.name.toLowerCase() === "published";
  }
  if (statusProp?.type === "select") {
    return statusProp.select?.name.toLowerCase() === "published";
  }
  const pubCheckbox = getProp(page, ["Published", "Publish"]);
  if (pubCheckbox?.type === "checkbox") {
    return pubCheckbox.checkbox;
  }
  // If no Status or Published property exists on the database, treat rows as published
  return true;
}

function estimateReadTime(summary: string, custom?: string): string {
  if (custom) return custom;
  const words = summary.split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 180));
  return `${mins} min read`;
}

function pageToEntry(page: PageObjectResponse): Entry {
  const title = readTitle(page);
  const rawSlug = readRichTextProp(page, ["Slug"]);
  const slug = rawSlug ? slugify(rawSlug) : slugify(title) || page.id.replace(/-/g, "");
  const rawType = readSelectProp(page, ["Type", "Kind", "Category"]).toLowerCase();
  const url = readUrlProp(page, ["URL", "Link", "Href"]);
  const type: EntryType = rawType === "link" || (!rawType && Boolean(url)) ? "link" : "post";
  const summary = readRichTextProp(page, ["Summary", "Description", "Dek", "Excerpt"]);
  const tags = readMultiSelectProp(page, ["Tags", "Topics", "Topic"]);
  const date = readDateProp(page, ["Date", "PublishedAt", "Published"]);
  const image = readFileUrl(page, ["Image", "Cover", "Thumbnail"]);
  const imageCaption = readRichTextProp(page, ["ImageCaption", "Caption"]) || undefined;
  const customReadTime = readRichTextProp(page, ["ReadTime", "Read Time"]);
  const rating = readRichTextProp(page, ["Rating", "Score"]) || undefined;

  return {
    id: page.id,
    slug,
    title,
    type,
    date,
    summary,
    tags,
    url,
    domain: extractDomain(url),
    image,
    imageCaption,
    rating,
    readTime: type === "link" ? customReadTime || "1 min" : estimateReadTime(summary, customReadTime),
  };
}

async function resolveDataSourceId(
  notion: Client,
  explicitDataSource?: string,
  databaseId?: string
): Promise<string | null> {
  if (explicitDataSource?.trim()) return explicitDataSource.trim();
  if (!databaseId?.trim()) return null;

  const db = await notion.databases.retrieve({ database_id: databaseId.trim() });
  if ("data_sources" in db && Array.isArray(db.data_sources) && db.data_sources.length > 0) {
    return db.data_sources[0].id;
  }
  return null;
}

async function queryDataSourcePages(
  notion: Client,
  dataSourceId: string
): Promise<PageObjectResponse[]> {
  const pages: PageObjectResponse[] = [];
  let cursor: string | undefined;

  do {
    const response = await notion.dataSources.query({
      data_source_id: dataSourceId,
      start_cursor: cursor,
      page_size: 100,
    });

    for (const item of response.results) {
      if ("properties" in item && item.object === "page") {
        pages.push(item as PageObjectResponse);
      }
    }

    cursor = response.has_more && response.next_cursor ? response.next_cursor : undefined;
  } while (cursor);

  return pages;
}

export const getAllEntries = cache(async (): Promise<{ entries: Entry[]; fromNotion: boolean }> => {
  const notion = getNotionClient();
  if (!notion || !isNotionConfigured()) {
    return { entries: SAMPLE_ENTRIES, fromNotion: false };
  }

  try {
    const dataSourceId = await resolveDataSourceId(
      notion,
      process.env.NOTION_DATA_SOURCE_ID,
      process.env.NOTION_DATABASE_ID
    );
    if (!dataSourceId) {
      return { entries: SAMPLE_ENTRIES, fromNotion: false };
    }

    const pages = await queryDataSourcePages(notion, dataSourceId);
    const entries = pages
      .filter(isPublishedPage)
      .map(pageToEntry)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return { entries, fromNotion: true };
  } catch (err) {
    console.error("[notion] Failed to query entries, falling back to sample data:", err);
    return { entries: SAMPLE_ENTRIES, fromNotion: false };
  }
});

async function fetchBlockChildren(notion: Client, blockId: string, depth = 0): Promise<ContentBlock[]> {
  if (depth > 3) return [];
  const rawBlocks: BlockObjectResponse[] = [];
  let cursor: string | undefined;

  do {
    const res = await notion.blocks.children.list({
      block_id: blockId,
      start_cursor: cursor,
      page_size: 100,
    });
    for (const block of res.results) {
      if ("type" in block) {
        rawBlocks.push(block as BlockObjectResponse);
      }
    }
    cursor = res.has_more && res.next_cursor ? res.next_cursor : undefined;
  } while (cursor);

  const normalized: ContentBlock[] = [];

  for (const block of rawBlocks) {
    switch (block.type) {
      case "paragraph":
        normalized.push({
          id: block.id,
          type: "paragraph",
          richText: mapRichText(block.paragraph.rich_text),
        });
        break;
      case "heading_1":
        normalized.push({
          id: block.id,
          type: "heading_1",
          richText: mapRichText(block.heading_1.rich_text),
          anchor: slugify(plainText(block.heading_1.rich_text)) || block.id,
        });
        break;
      case "heading_2":
        normalized.push({
          id: block.id,
          type: "heading_2",
          richText: mapRichText(block.heading_2.rich_text),
          anchor: slugify(plainText(block.heading_2.rich_text)) || block.id,
        });
        break;
      case "heading_3":
        normalized.push({
          id: block.id,
          type: "heading_3",
          richText: mapRichText(block.heading_3.rich_text),
          anchor: slugify(plainText(block.heading_3.rich_text)) || block.id,
        });
        break;
      case "bulleted_list_item":
        normalized.push({
          id: block.id,
          type: "bulleted_list_item",
          richText: mapRichText(block.bulleted_list_item.rich_text),
          children: block.has_children ? await fetchBlockChildren(notion, block.id, depth + 1) : undefined,
        });
        break;
      case "numbered_list_item":
        normalized.push({
          id: block.id,
          type: "numbered_list_item",
          richText: mapRichText(block.numbered_list_item.rich_text),
          children: block.has_children ? await fetchBlockChildren(notion, block.id, depth + 1) : undefined,
        });
        break;
      case "to_do":
        normalized.push({
          id: block.id,
          type: "to_do",
          richText: mapRichText(block.to_do.rich_text),
          checked: block.to_do.checked,
        });
        break;
      case "quote":
        normalized.push({
          id: block.id,
          type: "quote",
          richText: mapRichText(block.quote.rich_text),
        });
        break;
      case "callout":
        normalized.push({
          id: block.id,
          type: "callout",
          richText: mapRichText(block.callout.rich_text),
          icon: block.callout.icon?.type === "emoji" ? block.callout.icon.emoji : "💡",
        });
        break;
      case "code":
        normalized.push({
          id: block.id,
          type: "code",
          code: plainText(block.code.rich_text),
          language: block.code.language,
          caption: block.code.caption ? mapRichText(block.code.caption) : undefined,
        });
        break;
      case "image": {
        const url =
          block.image.type === "external" ? block.image.external.url : block.image.file.url;
        normalized.push({
          id: block.id,
          type: "image",
          url,
          caption: plainText(block.image.caption) || undefined,
        });
        break;
      }
      case "video": {
        const url =
          block.video.type === "external" ? block.video.external.url : block.video.file.url;
        normalized.push({
          id: block.id,
          type: "video",
          url,
          caption: plainText(block.video.caption) || undefined,
        });
        break;
      }
      case "embed":
        normalized.push({
          id: block.id,
          type: "embed",
          url: block.embed.url,
          caption: plainText(block.embed.caption) || undefined,
        });
        break;
      case "link_preview":
        normalized.push({
          id: block.id,
          type: "embed",
          url: block.link_preview.url,
        });
        break;
      case "divider":
        normalized.push({ id: block.id, type: "divider" });
        break;
      case "bookmark":
        normalized.push({
          id: block.id,
          type: "bookmark",
          url: block.bookmark.url,
          caption: plainText(block.bookmark.caption) || undefined,
        });
        break;
      default:
        break;
    }
  }

  return normalized;
}

function estimateReadTimeFromBlocks(blocks: ContentBlock[]): string {
  const textParts: string[] = [];
  for (const block of blocks) {
    if ("richText" in block) {
      textParts.push(block.richText.map((r) => r.text).join(""));
    } else if (block.type === "code") {
      textParts.push(block.code);
    }
  }
  const words = textParts.join(" ").split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 200));
  return `${mins} min read`;
}

export const getEntryBySlug = cache(
  async (slug: string, expectedType?: EntryType): Promise<Entry | null> => {
    const { entries, fromNotion } = await getAllEntries();
    const match = entries.find(
      (entry) => entry.slug === slug && (!expectedType || entry.type === expectedType)
    );
    if (!match) return null;

    if (!fromNotion) {
      return match;
    }

    const notion = getNotionClient();
    if (!notion) return match;

    try {
      const blocks = await fetchBlockChildren(notion, match.id);
      return {
        ...match,
        blocks,
        readTime:
          match.type === "post" && !match.readTime.includes("min")
            ? estimateReadTimeFromBlocks(blocks)
            : match.type === "post" && blocks.length > 0
              ? estimateReadTimeFromBlocks(blocks)
              : match.readTime,
      };
    } catch (err) {
      console.error(`[notion] Failed to load blocks for ${slug}:`, err);
      return match;
    }
  }
);

function segmentsToPlainText(segments: RichTextSegment[]): string {
  return segments.map((s) => s.text).join("");
}

function splitSegmentsOnFirstNewline(
  segments: RichTextSegment[]
): [RichTextSegment[], string] | null {
  if (!segments.some((s) => s.text.includes("\n"))) return null;

  const firstLine: RichTextSegment[] = [];
  const restTextParts: string[] = [];
  let foundNewline = false;

  for (const seg of segments) {
    if (foundNewline) {
      restTextParts.push(seg.text);
      continue;
    }
    const nlIdx = seg.text.indexOf("\n");
    if (nlIdx === -1) {
      firstLine.push(seg);
    } else {
      foundNewline = true;
      const before = seg.text.slice(0, nlIdx);
      const after = seg.text.slice(nlIdx + 1);
      if (before) firstLine.push({ ...seg, text: before });
      if (after) restTextParts.push(after);
    }
  }

  return [firstLine, restTextParts.join("").trim()];
}

function extractHeroFromBlocks(rawBlocks: ContentBlock[]): {
  heroHeadline?: RichTextSegment[];
  heroTagline?: string;
  blocks: ContentBlock[];
} {
  const heroHeadingIdx = rawBlocks.findIndex(
    (b) =>
      (b.type === "heading_1" || b.type === "heading_2" || b.type === "heading_3") &&
      /^(home\s*)?hero$/i.test(segmentsToPlainText(b.richText).trim())
  );

  if (heroHeadingIdx === -1) {
    return { blocks: rawBlocks };
  }

  let endIdx = rawBlocks.length;
  for (let i = heroHeadingIdx + 1; i < rawBlocks.length; i++) {
    const b = rawBlocks[i];
    if (b.type === "divider") {
      endIdx = i + 1;
      break;
    }
    if (b.type === "heading_1" || b.type === "heading_2" || b.type === "heading_3") {
      endIdx = i;
      break;
    }
  }

  const sectionTextBlocks = rawBlocks
    .slice(heroHeadingIdx + 1, endIdx)
    .filter(
      (b): b is Extract<ContentBlock, { type: "paragraph" | "quote" }> =>
        (b.type === "paragraph" || b.type === "quote") &&
        segmentsToPlainText(b.richText).trim().length > 0
    );

  let heroHeadline: RichTextSegment[] | undefined;
  let heroTagline: string | undefined;

  if (sectionTextBlocks.length >= 2) {
    heroHeadline = sectionTextBlocks[0].richText;
    heroTagline = sectionTextBlocks
      .slice(1)
      .map((b) => segmentsToPlainText(b.richText).trim())
      .filter(Boolean)
      .join(" ");
  } else if (sectionTextBlocks.length === 1) {
    const split = splitSegmentsOnFirstNewline(sectionTextBlocks[0].richText);
    if (split) {
      heroHeadline = split[0];
      heroTagline = split[1] || undefined;
    } else {
      heroHeadline = sectionTextBlocks[0].richText;
    }
  }

  const remainingBlocks = [
    ...rawBlocks.slice(0, heroHeadingIdx),
    ...rawBlocks.slice(endIdx),
  ];

  return { heroHeadline, heroTagline, blocks: remainingBlocks };
}

export const getAboutData = cache(async (): Promise<AboutData | null> => {
  const notion = getNotionClient();
  const pageId = process.env.NOTION_ABOUT_PAGE_ID?.trim();
  if (!notion || !pageId) return null;

  try {
    const [pageRes, rawBlocks] = await Promise.all([
      notion.pages.retrieve({ page_id: pageId }),
      fetchBlockChildren(notion, pageId),
    ]);

    let coverUrl: string | undefined;
    if ("cover" in pageRes && pageRes.cover) {
      coverUrl =
        pageRes.cover.type === "external"
          ? pageRes.cover.external.url
          : pageRes.cover.file.url;
    }

    // Prefer an image block tagged as avatar/portrait, or the first image before any heading, or the page cover
    let avatarBlockIndex = rawBlocks.findIndex(
      (b) => b.type === "image" && /avatar|portrait|profile/i.test(b.caption ?? "")
    );
    if (avatarBlockIndex === -1 && !coverUrl) {
      const firstHeadingIdx = rawBlocks.findIndex(
        (b) => b.type === "heading_1" || b.type === "heading_2"
      );
      const searchEnd = firstHeadingIdx === -1 ? rawBlocks.length : firstHeadingIdx;
      const idx = rawBlocks.slice(0, searchEnd).findIndex((b) => b.type === "image");
      if (idx !== -1) avatarBlockIndex = idx;
    }

    let avatarUrl = coverUrl;
    let contentBlocks = rawBlocks;
    if (avatarBlockIndex !== -1) {
      const imgBlock = rawBlocks[avatarBlockIndex];
      if (imgBlock.type === "image") {
        avatarUrl = imgBlock.url;
        contentBlocks = rawBlocks.filter((_, idx) => idx !== avatarBlockIndex);
      }
    }

    const { heroHeadline, heroTagline, blocks } = extractHeroFromBlocks(contentBlocks);
    return { avatarUrl, heroHeadline, heroTagline, blocks };
  } catch (err) {
    console.error("[notion] Failed to load NOTION_ABOUT_PAGE_ID:", err);
    return null;
  }
});

export function isPhotosNotionConfigured(): boolean {
  return Boolean(
    process.env.NOTION_TOKEN?.trim() &&
      (process.env.NOTION_PHOTOS_DATABASE_ID?.trim() ||
        process.env.NOTION_PHOTOS_DATA_SOURCE_ID?.trim())
  );
}

export const getAllAlbums = cache(
  async (): Promise<{ albums: PhotoAlbum[]; fromNotion: boolean }> => {
    const notion = getNotionClient();
    if (!notion || !isPhotosNotionConfigured()) {
      return { albums: SAMPLE_ALBUMS, fromNotion: false };
    }

    try {
      const dataSourceId = await resolveDataSourceId(
        notion,
        process.env.NOTION_PHOTOS_DATA_SOURCE_ID,
        process.env.NOTION_PHOTOS_DATABASE_ID
      );
      if (!dataSourceId) {
        return { albums: SAMPLE_ALBUMS, fromNotion: false };
      }

      const pages = await queryDataSourcePages(notion, dataSourceId);
      const published = pages.filter(isPublishedPage);

      const albums: PhotoAlbum[] = await Promise.all(
        published.map(async (page) => {
          const title = readTitle(page);
          const rawSlug = readRichTextProp(page, ["Slug"]);
          const slug = rawSlug ? slugify(rawSlug) : slugify(title) || page.id.replace(/-/g, "");
          const rawCat = readSelectProp(page, ["Category", "Section", "Type"]).toLowerCase();
          const category: AlbumCategory = rawCat === "subjects" ? "Subjects" : "Travels";
          const location = readRichTextProp(page, ["Location", "Places"]) || undefined;
          const date = readRichTextProp(page, ["DateLabel"]) || undefined;
          const cover = readFileUrl(page, ["Cover", "Image", "Thumbnail"]);

          const blocks = await fetchBlockChildren(notion, page.id);
          const photos: PhotoItem[] = blocks
            .filter((b): b is Extract<ContentBlock, { type: "image" }> => b.type === "image")
            .map((img, i) => ({
              id: img.id,
              url: img.url,
              alt: img.caption || `${title} photo ${i + 1}`,
              caption: img.caption,
            }));

          return {
            id: page.id,
            slug,
            title,
            category,
            location,
            date,
            cover: cover || photos[0]?.url || "/photos/tahoe.svg",
            photos,
          };
        })
      );

      return { albums, fromNotion: true };
    } catch (err) {
      console.error("[notion] Failed to query photo albums, falling back to sample albums:", err);
      return { albums: SAMPLE_ALBUMS, fromNotion: false };
    }
  }
);

export const getAlbumBySlug = cache(async (slug: string): Promise<PhotoAlbum | null> => {
  const { albums } = await getAllAlbums();
  return albums.find((a) => a.slug === slug) ?? null;
});

function toCalendarDateKey(rawDate: string): string {
  // Date-only strings ("YYYY-MM-DD") stay as-is; timestamps are converted to siteConfig.timeZone
  if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) return rawDate;
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return rawDate.slice(0, 10);
  if (rawDate.includes("T")) {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: siteConfig.timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
  }
  return rawDate.slice(0, 10);
}

export function groupEntriesByDay(entries: Entry[]): DayGroup[] {
  const map = new Map<string, Entry[]>();
  for (const entry of entries) {
    const key = toCalendarDateKey(entry.date);
    const list = map.get(key) ?? [];
    list.push(entry);
    map.set(key, list);
  }

  return Array.from(map.entries()).map(([dateKey, dayEntries]) => {
    const d = new Date(`${dateKey}T12:00:00Z`);
    return {
      dateKey,
      dayNumber: Number.isNaN(d.getTime()) ? dateKey.slice(-2) : String(d.getUTCDate()),
      weekday: Number.isNaN(d.getTime())
        ? ""
        : d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
      month: Number.isNaN(d.getTime())
        ? ""
        : d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
      entries: dayEntries,
    };
  });
}

export function formatTimeLabel(iso: string): string {
  if (!iso.includes("T")) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d
    .toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: siteConfig.timeZone,
    })
    .toLowerCase();
}

export function formatShortDate(iso: string): string {
  const key = toCalendarDateKey(iso);
  const d = new Date(`${key}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export function formatFullDate(iso: string): string {
  const key = toCalendarDateKey(iso);
  const d = new Date(`${key}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
