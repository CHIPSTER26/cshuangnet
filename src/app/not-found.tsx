import Link from "next/link";

export default function NotFound() {
  return (
    <section className="sheet sheet-y">
      <div className="wrap py-12">
        <div className="rail-grid">
          <h1 className="year-heading text-[var(--ink)]">404</h1>
          <div className="measure">
            <p className="text-xl leading-relaxed text-[var(--ink)]">
              This page isn&rsquo;t here anymore (or hasn&rsquo;t been published yet).
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 text-sm font-semibold text-[var(--paper)] transition-transform hover:-translate-y-0.5"
              >
                ← Back home
              </Link>
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition-transform hover:-translate-y-0.5"
              >
                All writing →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
