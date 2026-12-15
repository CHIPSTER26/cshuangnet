import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyPermalink } from "@/components/CopyPermalink";
import { MediaEmbed } from "@/components/MediaEmbed";
import { NotionBlocks } from "@/components/NotionBlocks";
import { RichText } from "@/components/RichText";
import { SketchFrame } from "@/components/SketchDefs";
import { isRichEmbedUrl } from "@/lib/media";
import {
  formatFullDate,
  formatTimeLabel,
  getAllEntries,
  getEntryBySlug,
} from "@/lib/notion";

export const revalidate = 60;

export async function generateStaticParams() {
  const { entries } = await getAllEntries();
  return entries.filter((e) => e.type === "link").map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getEntryBySlug(slug, "link");
  if (!entry) return { title: "Link not found" };
  return {
    title: entry.title,
    description: entry.summary,
  };
}

export default async function LinkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = await getEntryBySlug(slug, "link");
  if (!entry) notFound();

  const timeStr = formatTimeLabel(entry.date);

  return (
    <article className="wrap pt-6 pb-20">
      <div className="mx-auto max-w-[40rem]">
        <Link
          href="/"
          className="font-hand inline-block text-lg font-bold text-[var(--ink-2)] hover:text-[var(--ink)] hover:underline"
        >
          ← Back to the stream
        </Link>

        <div className="mt-4">
          <span className="badge-link">link</span>
        </div>

        <h1 className="article-title mt-3 text-[var(--ink)]">{entry.title}</h1>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--ink-2)]">
          {entry.domain && <span className="font-bold text-[var(--ink)]">{entry.domain}</span>}
          <time dateTime={entry.date}>{formatFullDate(entry.date)}</time>
          {timeStr && <span>{timeStr}</span>}
          <CopyPermalink path={`/links/${entry.slug}`} />
        </div>

        {entry.image && (
          <div className="mt-8">
            <SketchFrame rotate="-0.5deg">
              <img
                src={entry.image}
                alt={entry.imageCaption || entry.title}
                className="h-auto w-full object-cover"
              />
            </SketchFrame>
          </div>
        )}

        <div className="mt-8">
          {entry.blocks && entry.blocks.length > 0 ? (
            <NotionBlocks blocks={entry.blocks} />
          ) : entry.highlightSnippet ? (
            <div className="prose">
              <p>
                <RichText segments={entry.highlightSnippet} />
              </p>
            </div>
          ) : (
            <div className="prose">
              <p>{entry.summary}</p>
            </div>
          )}
        </div>

        {entry.url && isRichEmbedUrl(entry.url) && (
          <div className="mt-8">
            <MediaEmbed url={entry.url} title={entry.title} />
          </div>
        )}

        {entry.url && (
          <a
            href={entry.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 block"
          >
            <SketchFrame rotate="-0.6deg">
              <div className="bg-[var(--t-yellow)] p-5 transition-colors hover:bg-[var(--t-teal)]">
                <p className="text-lg font-extrabold text-[var(--ink)]">{entry.title}</p>
                <p className="font-hand mt-1 text-lg font-bold text-[var(--ink-2)]">
                  Read it on {entry.domain || entry.url} ↗
                </p>
              </div>
            </SketchFrame>
          </a>
        )}

        <div className="mt-12 flex items-center gap-6 border-t border-dashed border-[var(--rule)] pt-6 font-hand text-xl font-bold">
          <Link href="/" className="hover:underline">
            ← Back to the stream
          </Link>
          <Link href="/blog" className="hover:underline">
            All writing →
          </Link>
        </div>
      </div>
    </article>
  );
}
