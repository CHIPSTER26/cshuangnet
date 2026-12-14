export type EntryType = "post" | "link";

export interface RichTextSegment {
  text: string;
  href?: string | null;
  bold?: boolean;
  italic?: boolean;
  strikethrough?: boolean;
  underline?: boolean;
  code?: boolean;
  highlight?: boolean;
  color?: string;
}

export type ContentBlock =
  | { id: string; type: "paragraph"; richText: RichTextSegment[] }
  | { id: string; type: "heading_1" | "heading_2" | "heading_3"; richText: RichTextSegment[]; anchor: string }
  | {
      id: string;
      type: "bulleted_list_item" | "numbered_list_item";
      richText: RichTextSegment[];
      children?: ContentBlock[];
    }
  | { id: string; type: "to_do"; richText: RichTextSegment[]; checked: boolean }
  | { id: string; type: "quote"; richText: RichTextSegment[] }
  | { id: string; type: "callout"; richText: RichTextSegment[]; icon?: string }
  | { id: string; type: "code"; code: string; language: string; caption?: RichTextSegment[] }
  | { id: string; type: "image"; url: string; caption?: string }
  | { id: string; type: "video"; url: string; caption?: string }
  | { id: string; type: "embed"; url: string; caption?: string }
  | { id: string; type: "divider" }
  | { id: string; type: "bookmark"; url: string; caption?: string };

export interface AboutData {
  avatarUrl?: string;
  heroHeadline?: RichTextSegment[];
  heroTagline?: string;
  blocks: ContentBlock[];
}

export interface Entry {
  id: string;
  slug: string;
  title: string;
  type: EntryType;
  date: string; // ISO date e.g. 2026-12-06 or 2026-12-06T22:20:00+11:00
  summary: string;
  tags: string[];
  url?: string; // external URL for "link" entries
  domain?: string; // hostname extracted from url
  image?: string; // cover or preview image
  imageCaption?: string;
  readTime: string;
  rating?: string; // optional rating e.g. for book reviews
  blocks?: ContentBlock[];
  highlightSnippet?: RichTextSegment[]; // optional short commentary for homepage link cards
}

export type AlbumCategory = "Subjects" | "Travels";

export interface PhotoItem {
  id: string;
  url: string;
  alt: string;
  caption?: string;
}

export interface PhotoAlbum {
  id: string;
  slug: string;
  title: string;
  category: AlbumCategory;
  location?: string;
  date?: string;
  cover: string;
  photos: PhotoItem[];
}

export interface DayGroup {
  dateKey: string; // YYYY-MM-DD
  dayNumber: string;
  weekday: string;
  month: string;
  entries: Entry[];
}
