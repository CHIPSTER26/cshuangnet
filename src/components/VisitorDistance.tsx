"use client";

import { useEffect, useState } from "react";

interface VisitorGeo {
  detected: boolean;
  city: string | null;
  region: string | null;
  country: string | null;
  km: number | null;
  miles: number | null;
}

export function VisitorDistance() {
  const [geo, setGeo] = useState<VisitorGeo | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/visitor", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: VisitorGeo | null) => {
        if (active && data) setGeo(data);
      })
      .catch(() => {
        if (active) {
          setGeo({
            detected: false,
            city: null,
            region: null,
            country: null,
            km: null,
            miles: null,
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (!geo) {
    return (
      <div className="inline-flex items-center gap-2.5 rounded-full bg-[var(--surface)] px-4 py-2 text-xs text-[var(--ink-3)] shadow-sm">
        <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--accent)]" />
        <span className="font-mono">Locating signal from Melbourne, VIC...</span>
      </div>
    );
  }

  if (!geo.detected || !geo.city || !geo.country || geo.km === null || geo.miles === null) {
    return (
      <div className="inline-flex items-center gap-2.5 rounded-full bg-[var(--surface)] px-4 py-2 text-xs text-[var(--ink-2)] shadow-sm">
        <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
        <span>Writing from Melbourne, Victoria, Australia</span>
      </div>
    );
  }

  const isLocal = geo.km < 30;

  return (
    <div className="float-surface fade-up inline-flex max-w-full flex-wrap items-center gap-x-2.5 gap-y-1 rounded-2xl px-4 py-2.5 text-xs sm:text-sm">
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-60" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
      </span>

      <span className="text-[var(--ink-2)]">
        You are visiting from{" "}
        <strong className="font-semibold text-[var(--ink)]">
          {geo.city}, {geo.country}
        </strong>
      </span>

      <span className="text-[var(--ink-3)]">·</span>

      {isLocal ? (
        <span className="font-serif-accent italic text-[var(--accent)]">
          right here in Melbourne, VIC (~{geo.km} km / {geo.miles} mi away)
        </span>
      ) : (
        <span className="font-mono text-xs text-[var(--ink-2)]">
          <strong className="font-semibold text-[var(--ink)]">
            {geo.km.toLocaleString()} km
          </strong>{" "}
          ({geo.miles.toLocaleString()} mi) from Melbourne, VIC
        </span>
      )}
    </div>
  );
}
