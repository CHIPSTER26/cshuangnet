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
    <article className="wrap pt-10 pb-24 sm:pt-14">
      <div className="mx-auto max-w-[42rem]">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[var(--ink-2)] transition-colors hover:text-[var(--ink)]"
        >
          ← Home
        </Link>

        <div className="mt-5">
          <span className="badge-link">link</span>
        </div>

        <h1 className="article-title mt-3 text-[var(--ink)]">{entry.title}</h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[var(--ink-2)]">
          {entry.domain && <span className="font-semibold text-[var(--ink)]">{entry.domain}</span>}
          <time dateTime={entry.date}>{formatFullDate(entry.date)}</time>
          {timeStr && <span>{timeStr}</span>}
          <CopyPermalink path={`/links/${entry.slug}`} />
        </div>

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
            className="group mt-10 block"
          >
            <SketchFrame>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 transition-colors group-hover:bg-[var(--t-teal)]">
                {entry.image && (
                  <img
                    src={entry.image}
                    alt={entry.imageCaption || entry.title}
                    className="mb-4 max-h-64 w-full rounded-lg border border-[var(--border)] object-cover"
                  />
                )}
                <p className="text-lg font-bold text-[var(--ink)]">{entry.title}</p>
                <p className="mt-1 font-mono text-xs font-medium text-[var(--ink-2)]">
                  Read it on {entry.domain || entry.url} ↗
                </p>
              </div>
            </SketchFrame>
          </a>
        )}

        <div className="mt-12 flex items-center gap-6 border-t border-[var(--border)] pt-6 text-sm font-semibold">
          <Link href="/" className="hover:underline">
            ← Back home
          </Link>
          <Link href="/blog" className="hover:underline">
            All writing →
          </Link>
        </div>
      </div>
    </article>
  );
}
