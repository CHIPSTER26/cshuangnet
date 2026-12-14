import Link from "next/link";
import { siteConfig } from "@/config/site";
import { NavLink } from "./NavLink";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-[color-mix(in_srgb,var(--paper)_84%,transparent)] backdrop-blur-md">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 text-[var(--ink)] transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]"
        >
          <img
            src="/icon.svg"
            alt=""
            width={24}
            height={24}
            className="h-6 w-6 shrink-0 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105"
          />
          <span className="site-title">{siteConfig.name}</span>
        </Link>

        <nav aria-label="Main" className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-3">
          {siteConfig.nav.map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} />
          ))}
          {/* <NavLink href="/rss.xml" label="RSS" muted nativeAnchor /> */}
          <div className="ml-1">
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </header>
  );
}
