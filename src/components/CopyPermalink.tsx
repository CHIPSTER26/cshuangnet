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
        className="cursor-pointer rounded px-1.5 py-0.5 font-mono text-xs text-[var(--ink-3)] transition-colors hover:bg-[var(--smudge)] hover:text-[var(--ink)]"
      >
        #
      </button>
      {copied && (
        <span
          role="status"
          className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--ink)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--paper)] shadow-sm"
        >
          copied
        </span>
      )}
    </span>
  );
}
