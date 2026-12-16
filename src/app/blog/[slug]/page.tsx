import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyPermalink } from "@/components/CopyPermalink";
import { MediaEmbed } from "@/components/MediaEmbed";
import { NotionBlocks } from "@/components/NotionBlocks";
import { SketchFrame, TealHeadingUnderline, TearEdge } from "@/components/SketchDefs";
import { getHeroEmbedUrl } from "@/lib/media";
import { formatFullDate, getAllEntries, getEntryBySlug } from "@/lib/notion";

export const revalidate = 60;

export async function generateStaticParams() {
  const { entries } = await getAllEntries();
  return entries.filter((e) => e.type === "post").map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getEntryBySlug(slug, "post");
  if (!entry) return { title: "Post not found" };
  return {
    title: entry.title,
    description: entry.summary,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = await getEntryBySlug(slug, "post");
  if (!entry) notFound();

  const { entries } = await getAllEntries();
  const heroEmbedUrl = getHeroEmbedUrl(entry);
  const keepReading = entries
    .filter((e) => e.slug !== entry.slug && e.type === "post")
    .slice(0, 3);

  return (
    <>
      <article className="wrap pt-6 pb-16">
        <div className="mx-auto max-w-[40rem]">
          <Link
            href="/blog"
            className="font-hand inline-block text-lg font-bold text-[var(--ink-2)] hover:text-[var(--ink)] hover:underline"
          >
            ← Writing
          </Link>

          <h1 className="article-title mt-4 text-[var(--ink)]">{entry.title}</h1>
          <TealHeadingUnderline />

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--ink-2)]">
            <time dateTime={entry.date}>{formatFullDate(entry.date)}</time>
            <span>·</span>
            <span>{entry.readTime}</span>
            {entry.tags.length > 0 && (
              <>
                <span>·</span>
                <span>{entry.tags.join(", ")}</span>
              </>
            )}
            {entry.rating && (
              <>
                <span>·</span>
                <span className="font-semibold text-[var(--ink)]">{entry.rating}</span>
              </>
            )}
            <CopyPermalink path={`/blog/${entry.slug}`} />
          </div>

          {heroEmbedUrl ? (
            <div className="mt-7">
              <MediaEmbed
                url={heroEmbedUrl}
                title={entry.title}
                caption={entry.imageCaption}
              />
            </div>
          ) : entry.image ? (
            <div className="mt-7">
              <SketchFrame rotate="-0.5deg">
                <img
                  src={entry.image}
                  alt={entry.imageCaption || entry.title}
                  className="h-auto w-full object-cover"
                />
              </SketchFrame>
            </div>
          ) : null}

          {entry.summary && (
            <p className="mt-6 text-[1.18rem] font-bold leading-snug text-[var(--ink)]">
              {entry.summary}
            </p>
          )}

          <div className="mt-10">
            {entry.blocks && entry.blocks.length > 0 ? (
              <NotionBlocks blocks={entry.blocks} />
            ) : (
              <p className="text-[var(--ink-2)]">
                Add blocks inside this Notion page to render full essay content here.
              </p>
            )}
          </div>
        </div>
      </article>

      {keepReading.length > 0 && (
        <section className="sheet sheet-y">
          <TearEdge fill="var(--t-yellow)" />
          <div className="wrap">
            <div className="mx-auto max-w-[40rem]">
              <h2 className="font-hand text-3xl font-bold text-[var(--ink)]">
                Keep reading
              </h2>
              <div className="mt-4 divide-y divide-dashed divide-[var(--rule)] border-t border-b border-dashed border-[var(--rule)]">
                {keepReading.map((item) => (
                  <Link
                    key={item.id}
                    href={`/blog/${item.slug}`}
                    className="flex flex-col gap-1 py-4 hover:opacity-80 sm:flex-row sm:items-baseline sm:justify-between"
                  >
                    <span className="font-bold text-[var(--ink)]">{item.title}</span>
                    <span className="font-hand text-base text-[var(--ink-2)]">
                      {formatFullDate(item.date)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
