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
    <span className="relative inline-flex flex-col items-center justify-center px-3.5 py-1.5">
      <span className="relative z-10">{label}</span>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-1 h-[2px] w-4 rounded-full bg-[var(--accent)] transition-transform duration-300 ease-out motion-reduce:transition-none ${
          isActive
            ? "scale-x-100 opacity-90"
            : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-100 group-focus-visible:scale-x-100 group-focus-visible:opacity-100"
        }`}
      />
    </span>
  );

  const className = `group inline-flex items-center rounded-full border text-sm tracking-tight transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)] motion-reduce:transition-none ${
    muted
      ? "border-transparent font-medium text-[var(--ink-3)] hover:-translate-y-0.5 hover:border-[var(--border)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
      : isActive
        ? "border-[var(--accent-border)] bg-[var(--accent-soft)] font-semibold text-[var(--ink)]"
        : "border-transparent font-medium text-[var(--ink-2)] hover:-translate-y-0.5 hover:border-[var(--border)] hover:bg-[var(--surface)] hover:text-[var(--ink)] hover:shadow-[0_6px_16px_-6px_rgba(0,0,0,0.12)] dark:hover:shadow-[0_6px_18px_-6px_rgba(0,0,0,0.65)]"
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
