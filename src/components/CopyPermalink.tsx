"use client";

import { useState } from "react";

export function CopyPermalink({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);

  async function copyUrl() {
    const fullUrl =
      typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      // Fallback ignored
    }
  }

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onClick={copyUrl}
        aria-label="Copy permalink"
        title="Copy permalink"
        className="cursor-pointer px-1 font-mono text-sm font-bold text-[var(--ink-3)] transition-colors hover:text-[var(--ink)]"
      >
        #
      </button>
      {copied && (
        <span
          role="status"
          className="font-hand pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 -rotate-6 whitespace-nowrap rounded-full border-2 border-[var(--ink)] bg-[var(--yellow)] px-2 py-0.5 text-xs font-bold text-black shadow-xs"
        >
          copied
        </span>
      )}
    </span>
  );
}
