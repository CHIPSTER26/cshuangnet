import Link from "next/link";

export function StreamItemTitle({ href, title }: { href: string; title: string }) {
  return (
    <h3 className="item-title">
      <Link href={href} className="group inline-block text-[var(--ink)]">
        <span>{title}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 240 10"
          preserveAspectRatio="none"
          className="uline-svg"
        >
          <path
            d="M2 6 Q65 1, 125 6 T238 4"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="2.8"
            strokeLinecap="round"
            className="uline-path"
          />
        </svg>
      </Link>
    </h3>
  );
}
