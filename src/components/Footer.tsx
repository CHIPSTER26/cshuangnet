import Link from "next/link";
import { siteConfig } from "@/config/site";
import { TearEdge } from "./SketchDefs";
import { SubscribeForm } from "./SubscribeForm";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="foot-band">
      <TearEdge fill="var(--foot-bg)" />
      <div className="wrap">
        <div className="rail-grid">
          <div>
            <h2 className="font-hand text-4xl font-bold leading-none text-[var(--foot-ink)] sm:text-[2.6rem]">
              {siteConfig.newsletter.heading}
            </h2>
          </div>

          <div>
            <p className="measure text-lg text-[var(--foot-ink)] opacity-90">
              {siteConfig.newsletter.description}
            </p>
            <SubscribeForm darkSurface />

            <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--foot-border)] pt-6 text-sm text-[var(--foot-muted)]">
              {/* <a href="/rss.xml" className="hover:text-[var(--foot-ink)] hover:underline">
                RSS
              </a> */}
              {/* GitHub deactivated for now; uncomment to restore
              <a
                href={siteConfig.social.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--foot-ink)] hover:underline"
              >
                GitHub
              </a>
              */}
              <a
                href={siteConfig.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--foot-ink)] hover:underline"
              >
                LinkedIn
              </a>
              <a href={`mailto:${siteConfig.email}`} className="hover:text-[var(--foot-ink)] hover:underline">
                Email
              </a>
              <Link href="/about" className="hover:text-[var(--foot-ink)] hover:underline">
                About
              </Link>
              <span className="ml-auto opacity-80">
                {siteConfig.name}, {year}
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
