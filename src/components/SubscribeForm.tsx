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
    <form onSubmit={handleSubmit} className="mt-5 max-w-md">
      <label
        htmlFor={darkSurface ? "footer-email" : "subscribe-email"}
        className={`font-hand mb-1.5 block text-lg ${
          darkSurface ? "text-[var(--foot-muted)]" : "text-[var(--ink-2)]"
        }`}
      >
        your email
      </label>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input
          id={darkSurface ? "footer-email" : "subscribe-email"}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className={`min-w-0 flex-1 px-3.5 py-2.5 text-base outline-none transition-colors ${
            darkSurface
              ? "rounded-[3px_8px_4px_9px] border-2 border-[var(--foot-input-border)] bg-[var(--foot-input-bg)] text-[var(--foot-ink)] placeholder:text-[var(--foot-muted)] focus:border-[var(--yellow)]"
              : "sketch-box bg-[var(--paper)] text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:border-[var(--teal)]"
          }`}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className={`cursor-pointer px-5 py-2.5 text-base font-bold transition-transform active:translate-y-0.5 disabled:opacity-60 ${
            darkSurface
              ? "rounded-[8px_3px_9px_4px] border-2 border-[var(--yellow)] bg-[var(--yellow)] text-[#14171a] hover:brightness-105"
              : "sketch-btn bg-[var(--ink)] text-[var(--paper)] hover:opacity-90"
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
                ? "text-[var(--teal)]"
                : "text-[var(--ink-2)]"
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
