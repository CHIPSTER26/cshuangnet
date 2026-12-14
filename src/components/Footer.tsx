import Link from "next/link";
import { siteConfig } from "@/config/site";
import { SubscribeForm } from "./SubscribeForm";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="foot-band">
      <div className="wrap">
        <div className="rail-grid">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--foot-muted)]">
              Newsletter
            </span>
            <h2 className="font-serif-accent mt-2 text-3xl font-semibold italic leading-tight text-[var(--foot-ink)] sm:text-4xl">
              {siteConfig.newsletter.heading}
            </h2>
          </div>

          <div>
            <p className="measure text-lg text-[var(--foot-ink)] opacity-90">
              {siteConfig.newsletter.description}
            </p>
            <SubscribeForm darkSurface />

            <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--foot-border)] pt-6 text-sm text-[var(--foot-muted)]">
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
                className="transition-colors hover:text-[var(--foot-ink)]"
              >
                LinkedIn
              </a>
              <a
                href={`mailto:${siteConfig.email}`}
                className="transition-colors hover:text-[var(--foot-ink)]"
              >
                Email
              </a>
              <Link href="/about" className="transition-colors hover:text-[var(--foot-ink)]">
                About
              </Link>
              <span className="ml-auto font-mono text-xs opacity-75">
                © {year} {siteConfig.name}
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
