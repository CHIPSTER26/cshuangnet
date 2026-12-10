import type { Metadata } from "next";
import Link from "next/link";
import { TearEdge } from "@/components/SketchDefs";
import { SubscribeForm } from "@/components/SubscribeForm";
import { siteConfig } from "@/config/site";
import { formatShortDate, getAllEntries } from "@/lib/notion";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Subscribe",
  description: siteConfig.newsletter.description,
};

export default async function SubscribePage() {
  const { entries } = await getAllEntries();
  const recent = entries.slice(0, 8);

  return (
    <>
      <section className="wrap pt-4 pb-14">
        <div className="rail-grid">
          <div>
            <h1 className="page-title text-[var(--ink)]">
              {siteConfig.newsletter.heading}
            </h1>
          </div>

          <div className="measure">
            <p className="text-xl leading-relaxed text-[var(--ink)]">
              {siteConfig.newsletter.description}
            </p>
            <SubscribeForm />
            {/* <p className="mt-4 text-sm text-[var(--ink-2)]">
              Prefer a feed reader? Subscribe via{" "}
              <a href="/rss.xml" className="font-semibold underline underline-offset-4">
                RSS
              </a>
              .
            </p> */}
          </div>
        </div>
      </section>

      <section className="sheet sheet-y">
        <TearEdge fill="var(--t-yellow)" />
        <div className="wrap">
          <div className="rail-grid">
            <div>
              <h2 className="font-hand text-4xl font-bold leading-none text-[var(--ink)]">
                Lately
              </h2>
            </div>

            <div className="divide-y divide-dashed divide-[var(--rule)] border-t border-b border-dashed border-[var(--rule)]">
              {recent.map((entry) => {
                const href =
                  entry.type === "link"
                    ? `/links/${entry.slug}`
                    : `/blog/${entry.slug}`;
                return (
                  <div
                    key={entry.id}
                    className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[4.5rem_3.5rem_minmax(0,1fr)] sm:items-baseline sm:gap-4"
                  >
                    <span className="font-hand text-lg text-[var(--ink-2)]">
                      {formatShortDate(entry.date)}
                    </span>
                    <div>
                      <span
                        className={entry.type === "link" ? "badge-link" : "badge-post"}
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
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
