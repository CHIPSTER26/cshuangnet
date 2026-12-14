import Link from "next/link";
import { CopyPermalink } from "@/components/CopyPermalink";
import { MediaEmbed } from "@/components/MediaEmbed";
import { RichText } from "@/components/RichText";
import { siteConfig } from "@/config/site";
import { isRichEmbedUrl } from "@/lib/media";
import { formatShortDate, getAboutData, getAllEntries } from "@/lib/notion";

export const revalidate = 60;

export default async function HomePage() {
  const [{ entries }, aboutData] = await Promise.all([getAllEntries(), getAboutData()]);
  const avatarSrc = aboutData?.avatarUrl || siteConfig.avatar;
  const featured = entries.slice(0, 4);
  const earlier = entries.slice(4, 10);

  return (
    <>
      {/* Editorial Hero Split */}
      <section className="wrap pt-12 pb-16 sm:pt-20 sm:pb-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="fade-up lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 font-mono text-xs text-[var(--ink-2)] shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent)]" />
              </span>
              <span>Melbourne · AI, Software &amp; Writing</span>
            </div>

            <h1 className="hero-headline mt-6 text-[var(--ink)]">
              Building{" "}
              <span className="font-serif-accent font-semibold italic text-[var(--accent)]">
                thoughtful
              </span>{" "}
              AI tools &amp; writing on the open web.
            </h1>

            <p className="mt-6 max-w-[38rem] text-lg leading-relaxed text-[var(--ink-2)] sm:text-xl">
              {siteConfig.tagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/blog"
                className="group inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-semibold text-[var(--paper)] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90"
              >
                <span>Explore writing</span>
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>

              <a
                href={`mailto:${siteConfig.email}`}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-6 py-3 text-sm font-semibold text-[var(--ink)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--ink)]"
              >
                <span>Say hello</span>
              </a>

              <Link
                href="/about"
                className="px-2 py-2 text-sm font-medium text-[var(--ink-2)] underline underline-offset-4 transition-colors hover:text-[var(--ink)]"
              >
                About me
              </Link>
            </div>
          </div>

          {/* Floating Gallery Portrait Card */}
          <div className="fade-up stagger-2 lg:col-span-5">
            <div className="group gentle-levitate relative mx-auto max-w-[21rem]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 -bottom-7 top-10 -z-10 rounded-full bg-black/15 blur-2xl transition-all duration-500 group-hover:-bottom-9 group-hover:bg-black/22 dark:bg-black/65"
              />
              <div className="float-surface p-3">
                <div className="overflow-hidden rounded-[0.9rem] border border-[var(--border)] bg-[var(--surface-2)]">
                  <img
                    src={avatarSrc}
                    alt={`${siteConfig.name} portrait`}
                    className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between px-1.5 pb-0.5">
                  <span className="text-sm font-semibold text-[var(--ink)]">
                    {siteConfig.name}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)]">
                    AU · Studio
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 01 · Latest Notes & Essays */}
      <section className="sheet sheet-y">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-10">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--ink-3)]">
                01 / Latest
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
                Recent{" "}
                <span className="font-serif-accent font-semibold italic">
                  essays &amp; links
                </span>
              </h2>
            </div>

            <Link
              href="/blog"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink)] underline-offset-4 hover:underline"
            >
              <span>All writing ({entries.length})</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
            {featured.map((entry, idx) => {
              const href =
                entry.type === "link" ? `/links/${entry.slug}` : `/blog/${entry.slug}`;

              return (
                <article
                  key={entry.id}
                  className={`float-surface group fade-up flex flex-col justify-between p-6 sm:p-7 ${
                    idx === 1 ? "stagger-1" : idx === 2 ? "stagger-2" : idx === 3 ? "stagger-3" : ""
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={
                            entry.type === "link" ? "badge-link" : "badge-post"
                          }
                        >
                          {entry.type}
                        </span>
                        <span className="font-mono text-xs text-[var(--ink-3)]">
                          {formatShortDate(entry.date)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 font-mono text-xs text-[var(--ink-3)]">
                        <span>
                          {entry.type === "link" && entry.domain
                            ? entry.domain
                            : entry.readTime}
                        </span>
                        <CopyPermalink path={href} />
                      </div>
                    </div>

                    <h3 className="mt-4 text-xl font-bold leading-snug tracking-tight text-[var(--ink)] transition-colors group-hover:text-[var(--accent)] sm:text-2xl">
                      <Link href={href}>{entry.title}</Link>
                    </h3>

                    <div className="prose mt-3 text-sm leading-relaxed text-[var(--ink-2)] sm:text-[0.98rem]">
                      {entry.highlightSnippet ? (
                        <p>
                          <RichText segments={entry.highlightSnippet} />
                        </p>
                      ) : entry.summary ? (
                        <p>{entry.summary}</p>
                      ) : null}
                    </div>

                    {entry.image ? (
                      <Link
                        href={href}
                        className="mt-5 block overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-2)] shadow-md transition-shadow duration-300 group-hover:shadow-lg"
                      >
                        <img
                          src={entry.image}
                          alt={entry.imageCaption || entry.title}
                          className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </Link>
                    ) : entry.type === "link" && entry.url && isRichEmbedUrl(entry.url) ? (
                      <div className="mt-4">
                        <MediaEmbed url={entry.url} title={entry.title} />
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {entry.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-[var(--smudge)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--ink-2)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <Link
                      href={href}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--ink)]"
                    >
                      <span>{entry.type === "link" ? "Open note" : "Read essay"}</span>
                      <span className="transition-transform duration-200 group-hover:translate-x-1">
                        →
                      </span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 02 · Focus & Craft ("Website That Sells") */}
      <section className="sheet sheet-paper">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-10">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--ink-3)]">
                02 / Focus
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
                What I{" "}
                <span className="font-serif-accent font-semibold italic">
                  build &amp; explore
                </span>
              </h2>
            </div>

            <a
              href={`mailto:${siteConfig.email}`}
              className="group inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--ink)] transition-all hover:-translate-y-0.5 hover:border-[var(--ink)]"
            >
              <span>Start a conversation</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </a>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                num: "01",
                title: "AI & Software Systems",
                body: "Designing practical AI workflows, resilient developer tools, and cybersecurity-minded products from idea to ship.",
              },
              {
                num: "02",
                title: "Minimalist Web Craft",
                body: "Building fast, calm, high-contrast web experiences with Next.js, Tailwind CSS, and headless Notion publishing.",
              },
              {
                num: "03",
                title: "Public Notebook",
                body: "Turning half-formed questions, book margin notes, and small experiments into clear writing worth sharing.",
              },
            ].map((pillar) => (
              <div
                key={pillar.num}
                className="float-surface flex flex-col justify-between p-6 sm:p-7"
              >
                <div>
                  <span className="font-serif-accent text-3xl font-semibold italic text-[var(--accent)]">
                    {pillar.num}
                  </span>
                  <h3 className="mt-3 text-lg font-bold tracking-tight text-[var(--ink)]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-2)]">
                    {pillar.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 03 · Earlier Archive Index */}
      {earlier.length > 0 && (
        <section className="sheet sheet-y">
          <div className="wrap">
            <div className="rail-grid">
              <div className="sticky-rail">
                <span className="font-mono text-xs uppercase tracking-widest text-[var(--ink-3)]">
                  03 / Archive
                </span>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--ink)]">
                  Earlier{" "}
                  <span className="font-serif-accent font-semibold italic">notes</span>
                </h2>
              </div>

              <div>
                <div className="float-surface overflow-hidden">
                  <div className="divide-y divide-[var(--border)]">
                    {earlier.map((entry) => {
                      const href =
                        entry.type === "link"
                          ? `/links/${entry.slug}`
                          : `/blog/${entry.slug}`;
                      return (
                        <Link
                          key={entry.id}
                          href={href}
                          className="group grid grid-cols-1 gap-2 px-5 py-4 transition-colors hover:bg-[var(--surface-2)] sm:grid-cols-[5.5rem_4.25rem_minmax(0,1fr)_auto] sm:items-center sm:gap-4 sm:px-6"
                        >
                          <span className="font-mono text-xs text-[var(--ink-3)]">
                            {formatShortDate(entry.date)}
                          </span>
                          <div>
                            <span
                              className={
                                entry.type === "link" ? "badge-link" : "badge-post"
                              }
                            >
                              {entry.type}
                            </span>
                          </div>
                          <span className="font-semibold text-[var(--ink)] transition-transform duration-200 group-hover:translate-x-1">
                            {entry.title}
                          </span>
                          <span className="font-mono text-xs text-[var(--ink-3)] sm:text-right">
                            {entry.type === "link" && entry.domain
                              ? entry.domain
                              : entry.readTime}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6">
                  <Link
                    href="/blog"
                    className="group inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink)] underline-offset-4 hover:underline"
                  >
                    <span>Browse full archive</span>
                    <span className="transition-transform duration-200 group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
