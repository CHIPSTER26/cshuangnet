import type { Metadata } from "next";
import Link from "next/link";
import { CopyPermalink } from "@/components/CopyPermalink";
import { MediaEmbed } from "@/components/MediaEmbed";
import { RichText } from "@/components/RichText";
import {
  AvatarInkRing,
  SketchArrow,
  SketchFrame,
  TearEdge,
} from "@/components/SketchDefs";
import { StreamItemTitle } from "@/components/StreamItemTitle";
import { siteConfig } from "@/config/site";
import { getHeroEmbedUrl } from "@/lib/media";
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

const SHEET_CLASSES = [
  { className: "sheet sheet-y", fill: "var(--t-yellow)" },
  { className: "sheet sheet-y2", fill: "var(--t-yellow-2)" },
  { className: "sheet sheet-t", fill: "var(--t-teal)" },
];

export default async function HomePage() {
  const [{ entries }, aboutData] = await Promise.all([getAllEntries(), getAboutData()]);
  const avatarSrc = aboutData?.avatarUrl || siteConfig.avatar;
  const introTagline = aboutData?.heroTagline || siteConfig.tagline;
  const dayGroups = groupEntriesByDay(entries);
  const recentDays = dayGroups.slice(0, 3);
  const recentIds = new Set(recentDays.flatMap((d) => d.entries.map((e) => e.id)));
  const earlierEntries = entries.filter((e) => !recentIds.has(e.id)).slice(0, 10);

  return (
    <>
      {/* Compact Intro Row */}
      <section className="wrap pt-3 pb-10 sm:pt-4 sm:pb-12">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7">
          <div className="relative h-[88px] w-[88px] shrink-0">
            <img
              src={avatarSrc}
              alt={`${siteConfig.name} portrait`}
              width={88}
              height={88}
              className="h-full w-full rounded-full object-cover"
            />
            <AvatarInkRing />
          </div>

          <p className="max-w-[38rem] text-xl leading-snug text-[var(--ink)]">
            {introTagline}
          </p>
        </div>
      </section>

      {/* Recent Day Sheets */}
      {recentDays.map((day, idx) => {
        const sheet = SHEET_CLASSES[idx % SHEET_CLASSES.length];
        return (
          <section key={day.dateKey} className={sheet.className}>
            <TearEdge fill={sheet.fill} />
            <div className="wrap">
              <div className="rail-grid">
                <h2
                  className={`sticky-rail flex items-start gap-2 text-[var(--ink)] ${
                    idx === 0 ? "day-reveal" : ""
                  }`}
                >
                  <span className="day-num">{day.dayNumber}</span>
                  <span className="day-wd flex flex-col">
                    <span>{day.weekday}</span>
                    <span>{day.month}</span>
                  </span>
                </h2>

                <div className="space-y-16 sm:space-y-20">
                  {day.entries.map((entry, entryIdx) => {
                    const href =
                      entry.type === "link"
                        ? `/links/${entry.slug}`
                        : `/blog/${entry.slug}`;
                    const timeStr = formatTimeLabel(entry.date);
                    const heroEmbedUrl = getHeroEmbedUrl(entry);

                    return (
                      <article key={entry.id} className="measure">
                        <StreamItemTitle href={href} title={entry.title} />

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--ink-2)]">
                          {entry.type === "link" && entry.domain ? (
                            <a
                              href={entry.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-bold text-[var(--ink)] hover:underline"
                            >
                              {entry.domain}
                            </a>
                          ) : (
                            <span className="font-medium">{entry.readTime}</span>
                          )}
                          {timeStr && <span>{timeStr}</span>}
                          <CopyPermalink path={href} />
                        </div>

                        <div className="prose mt-4 text-[var(--ink)]">
                          {entry.highlightSnippet ? (
                            <p>
                              <RichText segments={entry.highlightSnippet} />
                            </p>
                          ) : entry.summary ? (
                            <p>{entry.summary}</p>
                          ) : null}
                        </div>

                        {heroEmbedUrl ? (
                          <div className="mt-2">
                            <SketchArrow />
                            <MediaEmbed
                              url={heroEmbedUrl}
                              title={entry.title}
                              caption={entry.imageCaption}
                            />
                          </div>
                        ) : entry.image ? (
                          <div className="mt-2">
                            <SketchArrow />
                            <figure className="mt-1">
                              <Link href={href} className="block">
                                <SketchFrame rotate={entryIdx % 2 === 0 ? "-1deg" : "1.2deg"}>
                                  <img
                                    src={entry.image}
                                    alt={entry.imageCaption || entry.title}
                                    className="h-auto w-full object-cover"
                                  />
                                </SketchFrame>
                              </Link>
                              {(entry.imageCaption || (entry.type === "link" && entry.domain)) && (
                                <figcaption className="font-hand mt-2.5 text-lg text-[var(--ink-2)]">
                                  {entry.imageCaption || `Image: ${entry.domain}`}
                                </figcaption>
                              )}
                            </figure>
                          </div>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {/* Earlier Section */}
      {earlierEntries.length > 0 && (
        <section className="sheet sheet-paper">
          <TearEdge fill="var(--paper)" />
          <div className="wrap">
            <div className="rail-grid">
              <div>
                <h2 className="font-hand text-4xl font-bold leading-none text-[var(--ink)] sm:text-[2.6rem]">
                  Earlier
                </h2>
              </div>

              <div>
                <div className="divide-y divide-dashed divide-[var(--rule)] border-t border-b border-dashed border-[var(--rule)]">
                  {earlierEntries.map((entry) => {
                    const href =
                      entry.type === "link"
                        ? `/links/${entry.slug}`
                        : `/blog/${entry.slug}`;
                    return (
                      <div
                        key={entry.id}
                        className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[4.5rem_3.5rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-4"
                      >
                        <span className="font-hand text-lg text-[var(--ink-2)]">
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
                        <Link
                          href={href}
                          className="font-bold text-[var(--ink)] underline-offset-4 hover:underline"
                        >
                          {entry.title}
                        </Link>
                        <span className="font-hand text-base text-[var(--ink-3)] sm:text-right">
                          {entry.type === "link" && entry.domain
                            ? entry.domain
                            : entry.readTime}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6">
                  <Link
                    href="/blog"
                    className="font-hand inline-flex items-center gap-2 text-2xl font-bold text-[var(--ink)] underline decoration-2 underline-offset-4 hover:opacity-75"
                  >
                    All writing →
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
