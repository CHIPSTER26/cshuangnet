import Link from "next/link";
import { siteConfig } from "@/config/site";
import { NavLink } from "./NavLink";
import { TitleUnderline } from "./SketchDefs";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="wrap pt-7 pb-5 sm:pt-9">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Link
          href="/"
          className="inline-block text-[var(--ink)] transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]"
        >
          <span className="site-title block">{siteConfig.name}</span>
          <TitleUnderline />
        </Link>

        <nav aria-label="Main" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {siteConfig.nav.map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} />
          ))}
          {/* <NavLink href="/rss.xml" label="RSS" muted nativeAnchor /> */}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
