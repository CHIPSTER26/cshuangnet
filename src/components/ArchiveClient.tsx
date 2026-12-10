"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { siteConfig } from "@/config/site";
import type { Entry } from "@/lib/types";
import { TearEdge } from "./SketchDefs";

export function ArchiveClient({ entries }: { entries: Entry[] }) {
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("All");
  const [showAllTags, setShowAllTags] = useState(false);

  const tagCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of entries) {
      for (const tag of entry.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [entries]);

  const visibleTags = showAllTags ? tagCounts : tagCounts.slice(0, 6);
  const hiddenCount = Math.max(0, tagCounts.length - 6);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchesTag = selectedTag === "All" || entry.tags.includes(selectedTag);
      if (!matchesTag) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.tags.some((t) => t.toLowerCase().includes(q)) ||
        (entry.domain?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [entries, query, selectedTag]);

  const byYear = useMemo(() => {
    const map = new Map<string, Entry[]>();
    for (const entry of filtered) {
      const year = entry.date.slice(0, 4) || "Archive";
      const list = map.get(year) ?? [];
      list.push(entry);
      map.set(year, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  return (
    <>
      <section className="wrap pb-10 pt-4">
        <div className="rail-grid">
          <div>
            <h1 className="page-title text-[var(--ink)]">Writing</h1>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--ink-2)]">
              <span className="inline-flex items-center gap-2">
                <span className="badge-post">post</span>
                <span>Longer essays &amp; notes</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="badge-link">link</span>
                <span>Things worth bookmarking</span>
              </span>
            </div>

            <div className="mt-6 max-w-md">
              <label htmlFor="archive-search" className="sr-only">
                Search the writing
              </label>
              <input
                id="archive-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search the writing..."
                className="sketch-box w-full bg-[var(--paper)] px-4 py-2.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-3)] outline-none focus:border-[var(--teal)]"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedTag("All")}
                className={`cursor-pointer rounded-full border-2 px-3 py-1 text-sm font-semibold transition-colors ${
                  selectedTag === "All"
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                    : "border-[var(--rule)] bg-transparent text-[var(--ink-2)] hover:border-[var(--ink)]"
                }`}
              >
                All ({entries.length})
              </button>

              {visibleTags.map(([tag, count]) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag === selectedTag ? "All" : tag)}
                  className={`cursor-pointer rounded-full border-2 px-3 py-1 text-sm font-semibold transition-colors ${
                    selectedTag === tag
                      ? "border-[var(--ink)] bg-[var(--yellow)] text-black"
                      : "border-[var(--rule)] bg-transparent text-[var(--ink-2)] hover:border-[var(--ink)]"
                  }`}
                >
                  {tag} ({count})
                </button>
              ))}

              {hiddenCount > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAllTags((v) => !v)}
                  className="font-hand cursor-pointer px-2 py-1 text-base font-bold text-[var(--ink-2)] underline underline-offset-4 hover:text-[var(--ink)]"
                >
                  {showAllTags ? "fewer topics" : `${hiddenCount} more topics`}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {byYear.length === 0 ? (
        <section className="sheet sheet-t">
          <TearEdge fill="var(--t-teal)" />
          <div className="wrap">
            <div className="rail-grid">
              <div />
              <p className="font-hand text-2xl text-[var(--ink-2)]">
                Nothing matched &ldquo;{query}&rdquo;. Try another keyword or topic.
              </p>
            </div>
          </div>
        </section>
      ) : (
        byYear.map(([year, yearEntries], idx) => {
          const isTeal = idx % 2 === 0;
          return (
            <section
              key={year}
              className={isTeal ? "sheet sheet-t" : "sheet sheet-paper"}
            >
              <TearEdge fill={isTeal ? "var(--t-teal)" : "var(--paper)"} />
              <div className="wrap">
                <div className="rail-grid">
                  <h2
                    id={`year-${year}`}
                    className="year-heading sticky-rail text-[var(--ink)]"
                  >
                    {year}
                  </h2>

                  <div className="divide-y divide-dashed divide-[var(--rule)] border-t border-b border-dashed border-[var(--rule)]">
                    {yearEntries.map((entry) => {
                      const href =
                        entry.type === "link"
                          ? `/links/${entry.slug}`
                          : `/blog/${entry.slug}`;
                      const dateObj = new Date(
                        entry.date.includes("T") ? entry.date : `${entry.date}T12:00:00Z`
                      );
                      const shortDate = Number.isNaN(dateObj.getTime())
                        ? entry.date
                        : dateObj.toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            timeZone: entry.date.includes("T") ? siteConfig.timeZone : "UTC",
                          });

                      return (
                        <article
                          key={entry.id}
                          className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-[4.5rem_3.5rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-4"
                        >
                          <span className="font-hand text-lg text-[var(--ink-2)]">
                            {shortDate}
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
                          <div className="min-w-0">
                            <Link
                              href={href}
                              className="text-lg font-bold text-[var(--ink)] underline-offset-4 hover:underline"
                            >
                              {entry.title}
                            </Link>
                            {entry.summary && (
                              <p className="mt-1 line-clamp-2 text-sm text-[var(--ink-2)]">
                                {entry.summary}
                              </p>
                            )}
                          </div>
                          <span className="font-hand text-base text-[var(--ink-3)] sm:text-right">
                            {entry.type === "link" && entry.domain
                              ? entry.domain
                              : entry.readTime}
                          </span>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          );
        })
      )}
    </>
  );
}
