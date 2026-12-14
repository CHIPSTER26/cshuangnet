import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyPermalink } from "@/components/CopyPermalink";
import { NotionBlocks } from "@/components/NotionBlocks";
import { SketchFrame, TealHeadingUnderline } from "@/components/SketchDefs";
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
  const keepReading = entries
    .filter((e) => e.slug !== entry.slug && e.type === "post")
    .slice(0, 3);

  return (
    <>
      <article className="wrap pt-10 pb-20 sm:pt-14">
        <div className="mx-auto max-w-[42rem]">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[var(--ink-2)] transition-colors hover:text-[var(--ink)]"
          >
            ← Writing
          </Link>

          <h1 className="article-title mt-5 text-[var(--ink)]">{entry.title}</h1>
          <TealHeadingUnderline />

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[var(--ink-2)]">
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

          {entry.image && (
            <div className="mt-8">
              <SketchFrame>
                <img
                  src={entry.image}
                  alt={entry.imageCaption || entry.title}
                  className="h-auto w-full rounded-xl object-cover"
                />
              </SketchFrame>
            </div>
          )}

          {entry.summary && (
            <p className="mt-8 text-[1.18rem] font-semibold leading-snug text-[var(--ink)]">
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
          <div className="wrap">
            <div className="mx-auto max-w-[42rem]">
              <h2 className="font-serif-accent text-3xl font-semibold italic text-[var(--ink)]">
                Keep reading
              </h2>
              <div className="float-surface mt-5 overflow-hidden">
                <div className="divide-y divide-[var(--border)]">
                  {keepReading.map((item) => (
                    <Link
                      key={item.id}
                      href={`/blog/${item.slug}`}
                      className="group flex flex-col gap-1 px-6 py-4 transition-colors hover:bg-[var(--surface-2)] sm:flex-row sm:items-baseline sm:justify-between"
                    >
                      <span className="font-semibold text-[var(--ink)] transition-transform duration-200 group-hover:translate-x-1">
                        {item.title}
                      </span>
                      <span className="font-mono text-xs text-[var(--ink-3)]">
                        {formatFullDate(item.date)}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
