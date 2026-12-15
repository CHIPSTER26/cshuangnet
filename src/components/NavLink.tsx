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

  const className = `inline-block py-1.5 decoration-[3px] underline-offset-[6px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)] hover:underline focus-visible:underline ${
    muted
      ? "text-[0.95rem] font-normal text-[var(--ink-2)] hover:text-[var(--ink)]"
      : isActive
        ? "text-[1rem] font-semibold text-[var(--ink)] underline"
        : "text-[1rem] font-semibold text-[var(--ink)]"
  }`;

  if (nativeAnchor) {
    return (
      <a href={href} className={className}>
        {label}
      </a>
    );
  }

  return (
    <Link href={href} className={className} aria-current={isActive ? "page" : undefined}>
      {label}
    </Link>
  );
}
