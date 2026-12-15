import Link from "next/link";
import { TearEdge } from "@/components/SketchDefs";

export default function NotFound() {
  return (
    <section className="sheet sheet-y">
      <TearEdge fill="var(--t-yellow)" />
      <div className="wrap py-8">
        <div className="rail-grid">
          <h1 className="page-title text-[var(--ink)]">404</h1>
          <div className="measure">
            <p className="text-xl leading-relaxed text-[var(--ink)]">
              This page isn&rsquo;t here anymore (or hasn&rsquo;t been sketched yet).
            </p>
            <div className="mt-6 flex flex-wrap gap-5 font-hand text-2xl font-bold">
              <Link href="/" className="underline decoration-2 underline-offset-4 hover:opacity-75">
                ← Back home
              </Link>
              <Link href="/blog" className="underline decoration-2 underline-offset-4 hover:opacity-75">
                All writing →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
