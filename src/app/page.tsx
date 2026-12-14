import type { Metadata } from "next";
import Link from "next/link";
import { CopyPermalink } from "@/components/CopyPermalink";
import { MediaEmbed } from "@/components/MediaEmbed";
import { RichText } from "@/components/RichText";
import { VisitorDistance } from "@/components/VisitorDistance";
import { siteConfig } from "@/config/site";
import { isRichEmbedUrl } from "@/lib/media";
import {
  formatShortDate,
  formatTimeLabel,
  getAboutData,
  getAllEntries,
  groupEntriesByDay,
} from "@/lib/notion";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const aboutData = await getAboutData();
  return {
    description: aboutData?.heroTagline || siteConfig.tagline,
  };
}

export default async function HomePage() {
  const [{ entries }, aboutData] = await Promise.all([getAllEntries(), getAboutData()]);
  const avatarSrc = aboutData?.avatarUrl || siteConfig.avatar;
  const heroHeadline = aboutData?.heroHeadline;
  const heroTagline = aboutData?.heroTagline || siteConfig.tagline;

  const dayGroups = groupEntriesByDay(entries);
  const recentDays = dayGroups.slice(0, 2);
  const recentIds = new Set(recentDays.flatMap((d) => d.entries.map((e) => e.id)));
  const earlierEntries = entries.filter((e) => !recentIds.has(e.id)).slice(0, 8);

  return (
    <>
      {/* Clean Hero + Floating Portrait + Visitor Distance Surprise */}
      <section className="wrap pt-10 pb-14 sm:pt-16 sm:pb-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="fade-up lg:col-span-7">
            <VisitorDistance />

            <h1 className="hero-headline mt-6 text-[var(--ink)]">
              {heroHeadline && heroHeadline.length > 0 ? (
                heroHeadline.map((seg, idx) =>
                  seg.italic ||
                  seg.bold ||
                  seg.highlight ||
                  (seg.color && seg.color !== "default") ? (
                    <span key={idx} className="font-hand text-[var(--accent)]">
                      {seg.text}
                    </span>
                  ) : (
                    <span key={idx}>{seg.text}</span>
                  )
                )
              ) : (
                <>
                  {siteConfig.hero.before}{" "}
                  <span className="font-hand text-[var(--accent)]">
                    {siteConfig.hero.highlight}
                  </span>{" "}
                  {siteConfig.hero.after}
                </>
              )}
            </h1>

            <p className="mt-5 max-w-[38rem] text-lg leading-relaxed text-[var(--ink-2)] sm:text-xl">
              {heroTagline}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/blog"
                className="group inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-6 py-2.5 text-sm font-semibold text-[var(--paper)] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90"
              >
                <span>Explore writing</span>
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>

              <a
                href={`mailto:${siteConfig.email}`}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--ink)]"
              >
                <span>Say hello</span>
              </a>

              <Link
                href="/about"
                className="px-2 py-2 text-sm font-medium text-[var(--ink-2)] underline underline-offset-4 transition-colors hover:text-[var(--ink)]"
              >
                About
              </Link>
            </div>
          </div>

          {/* Floating Gallery Portrait Card */}
          <div className="fade-up stagger-2 lg:col-span-5">
            <div className="group gentle-levitate relative mx-auto max-w-[19rem]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 -bottom-7 top-10 -z-10 rounded-full bg-black/15 blur-2xl transition-all duration-500 group-hover:-bottom-9 group-hover:bg-black/22 dark:bg-black/65"
              />
              <div className="float-surface p-2.5">
                <div className="overflow-hidden rounded-[0.9rem] bg-[var(--surface-2)]">
                  <img
                    src={avatarSrc}
                    alt={`${siteConfig.name} portrait`}
                    className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between px-1.5 pb-0.5">
                  <span className="text-sm font-semibold text-[var(--ink)]">
                    {siteConfig.name}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)]">
                    Melbourne · AU
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Days Stream (clean rail layout with hovering cards, minimal dividers) */}
      {recentDays.map((day, idx) => (
        <section
          key={day.dateKey}
          className={idx % 2 === 0 ? "sheet sheet-y" : "sheet sheet-t"}
        >
          <div className="wrap">
            <div className="rail-grid">
              <div className="sticky-rail flex items-baseline gap-3 text-[var(--ink)]">
                <span className="font-hand text-5xl leading-none sm:text-6xl">
                  {day.dayNumber}
                </span>
                <span className="font-mono flex flex-col text-xs uppercase tracking-wider text-[var(--ink-2)]">
                  <span>{day.weekday}</span>
                  <span>{day.month}</span>
                </span>
              </div>

              <div className="space-y-8">
                {day.entries.map((entry) => {
                  const href =
                    entry.type === "link"
                      ? `/links/${entry.slug}`
                      : `/blog/${entry.slug}`;
                  const timeStr = formatTimeLabel(entry.date);

                  return (
                    <article
                      key={entry.id}
                      className="float-surface group measure p-6 sm:p-7"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={
                              entry.type === "link" ? "badge-link" : "badge-post"
                            }
                          >
                            {entry.type}
                          </span>
                          {entry.type === "link" && entry.domain ? (
                            <a
                              href={entry.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono text-xs font-medium text-[var(--ink-2)] hover:text-[var(--ink)] hover:underline"
                            >
                              {entry.domain}
                            </a>
                          ) : (
                            <span className="font-mono text-xs text-[var(--ink-3)]">
                              {entry.readTime}
                            </span>
                          )}
                          {timeStr && (
                            <span className="font-mono text-xs text-[var(--ink-3)]">
                              · {timeStr}
                            </span>
                          )}
                        </div>
                        <CopyPermalink path={href} />
                      </div>

                      <h3 className="mt-3.5 text-xl font-bold leading-snug tracking-tight text-[var(--ink)] transition-colors group-hover:text-[var(--accent)] sm:text-2xl">
                        <Link href={href}>{entry.title}</Link>
                      </h3>

                      <div className="prose mt-3 text-[var(--ink-2)]">
                        {entry.highlightSnippet ? (
                          <p>
                            <RichText segments={entry.highlightSnippet} />
                          </p>
                        ) : entry.summary ? (
                          <p>{entry.summary}</p>
                        ) : null}
                      </div>

                      {entry.image ? (
                        <figure className="mt-5">
                          <Link
                            href={href}
                            className="block overflow-hidden rounded-xl bg-[var(--surface-2)] shadow-md transition-shadow duration-300 group-hover:shadow-lg"
                          >
                            <img
                              src={entry.image}
                              alt={entry.imageCaption || entry.title}
                              className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                            />
                          </Link>
                          {(entry.imageCaption || entry.domain) && (
                            <figcaption className="mt-2 font-mono text-xs text-[var(--ink-3)]">
                              {entry.imageCaption || `Image: ${entry.domain}`}
                            </figcaption>
                          )}
                        </figure>
                      ) : entry.type === "link" && entry.url && isRichEmbedUrl(entry.url) ? (
                        <div className="mt-4">
                          <MediaEmbed
                            url={entry.url}
                            title={entry.title}
                            caption={entry.imageCaption}
                          />
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* Earlier Section (clean, divider-free rows) */}
      {earlierEntries.length > 0 && (
        <section className="sheet sheet-paper">
          <div className="wrap">
            <div className="rail-grid">
              <div className="sticky-rail">
                <h2 className="font-hand text-4xl text-[var(--ink)]">
                  Earlier
                </h2>
              </div>

              <div className="measure">
                <div className="space-y-1">
                  {earlierEntries.map((entry) => {
                    const href =
                      entry.type === "link"
                        ? `/links/${entry.slug}`
                        : `/blog/${entry.slug}`;
                    return (
                      <Link
                        key={entry.id}
                        href={href}
                        className="group grid grid-cols-1 gap-2 rounded-xl px-3.5 py-3 transition-colors hover:bg-[var(--surface-2)] sm:grid-cols-[4.5rem_4rem_minmax(0,1fr)_auto] sm:items-center sm:gap-4"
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

                <div className="mt-6 px-3.5">
                  <Link
                    href="/blog"
                    className="group inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink)] underline underline-offset-4"
                  >
                    <span>All writing</span>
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
