import type { Metadata } from "next";
import Link from "next/link";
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
      <section className="wrap pt-12 pb-16 sm:pt-16">
        <div className="rail-grid">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--ink-3)]">
              Newsletter
            </span>
            <h1 className="page-title mt-2 text-[var(--ink)]">
              {siteConfig.newsletter.heading.split(" ")[0]}{" "}
              <span className="font-serif-accent block font-semibold italic text-[var(--accent)]">
                {siteConfig.newsletter.heading.split(" ").slice(1).join(" ") || "note"}
              </span>
            </h1>
          </div>

          <div className="measure">
            <div className="float-surface p-7 sm:p-8">
              <p className="text-lg leading-relaxed text-[var(--ink)]">
                {siteConfig.newsletter.description}
              </p>
              <SubscribeForm />
            </div>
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
        <div className="wrap">
          <div className="rail-grid">
            <div className="sticky-rail">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--ink-3)]">
                Recent
              </span>
              <h2 className="font-serif-accent mt-2 text-3xl font-semibold italic text-[var(--ink)]">
                Lately
              </h2>
            </div>

            <div className="float-surface overflow-hidden">
              <div className="divide-y divide-[var(--border)]">
                {recent.map((entry) => {
                  const href =
                    entry.type === "link"
                      ? `/links/${entry.slug}`
                      : `/blog/${entry.slug}`;
                  return (
                    <Link
                      key={entry.id}
                      href={href}
                      className="group grid grid-cols-1 gap-2 px-5 py-4 transition-colors hover:bg-[var(--surface-2)] sm:grid-cols-[5rem_4.25rem_minmax(0,1fr)] sm:items-center sm:gap-4 sm:px-6"
                    >
                      <span className="font-mono text-xs text-[var(--ink-3)]">
                        {formatShortDate(entry.date)}
                      </span>
                      <div>
                        <span
                          className={entry.type === "link" ? "badge-link" : "badge-post"}
                        >
                          {entry.type}
                        </span>
                      </div>
                      <span className="font-semibold text-[var(--ink)] transition-transform duration-200 group-hover:translate-x-1">
                        {entry.title}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
