"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavLinkProps {
  href: string;
  label: string;
  muted?: boolean;
  nativeAnchor?: boolean;
}

export function NavLink({ href, label, muted = false, nativeAnchor = false }: NavLinkProps) {
  const pathname = usePathname();
  const isActive =
    !nativeAnchor && (pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)));

  const content = (
    <span className="relative inline-flex items-center justify-center px-3 py-1.5">
      <span className="relative z-10">{label}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 120 44"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <path
          pathLength={100}
          d="M 18 8 C 46 2, 92 3, 111 13 C 120 19, 117 31, 98 37 C 72 43, 24 41, 9 32 C 1 25, 4 12, 24 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className={`nav-oval-path ${isActive ? "nav-oval-active" : ""}`}
        />
      </svg>
    </span>
  );

  const className = `group inline-block text-sm tracking-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)] ${
    muted
      ? "font-medium text-[var(--ink-3)] hover:text-[var(--ink)]"
      : isActive
        ? "font-semibold text-[var(--ink)]"
        : "font-medium text-[var(--ink-2)] hover:text-[var(--ink)]"
  }`;

  if (nativeAnchor) {
    return (
      <a href={href} className={className}>
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={className} aria-current={isActive ? "page" : undefined}>
      {content}
    </Link>
  );
}
