"use client";

import { useState } from "react";

export function SubscribeForm({ darkSurface = false }: { darkSurface?: boolean }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error || "Something went wrong. Please try again.");
      } else {
        setStatus("success");
        setMessage(data.message || "You're on the list!");
        setEmail("");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 max-w-md">
      <label
        htmlFor={darkSurface ? "footer-email" : "subscribe-email"}
        className={`mb-2 block font-mono text-xs uppercase tracking-wider ${
          darkSurface ? "text-[var(--foot-muted)]" : "text-[var(--ink-3)]"
        }`}
      >
        Email address
      </label>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input
          id={darkSurface ? "footer-email" : "subscribe-email"}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className={`min-w-0 flex-1 rounded-full px-4 py-2.5 text-sm outline-none transition-colors ${
            darkSurface
              ? "border border-[var(--foot-input-border)] bg-[var(--foot-input-bg)] text-[var(--foot-ink)] placeholder:text-[var(--foot-muted)] focus:border-[var(--accent)]"
              : "border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:border-[var(--accent)]"
          }`}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className={`cursor-pointer rounded-full px-6 py-2.5 text-sm font-semibold transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 ${
            darkSurface
              ? "bg-[var(--accent-2)] text-[var(--accent-2-ink)] hover:brightness-105"
              : "bg-[var(--ink)] text-[var(--paper)] hover:opacity-90"
          }`}
        >
          {status === "loading" ? "Sending..." : "Subscribe"}
        </button>
      </div>
      {message && (
        <p
          role="status"
          className={`mt-2.5 text-sm font-medium ${
            status === "error"
              ? "text-[var(--pink)]"
              : darkSurface
                ? "text-[var(--accent)]"
                : "text-[var(--accent)]"
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
