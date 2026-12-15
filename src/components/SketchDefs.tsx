export function SketchDefs() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      focusable="false"
    >
      <defs>
        <path
          id="tear-path"
          d="M0 16 L0 9 Q40 2 80 8 T160 7 Q200 13 240 6 T320 9 Q360 2 400 8 T480 6 Q520 13 560 7 T640 8 Q680 2 720 9 T800 6 Q840 12 880 7 T960 8 Q1000 3 1040 9 T1120 6 Q1160 13 1200 7 T1280 9 Q1320 2 1360 8 T1440 7 L1440 16 Z"
        />
      </defs>
    </svg>
  );
}

export function TearEdge({ fill }: { fill: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 16"
      preserveAspectRatio="none"
      className="tear-edge"
      style={{ fill }}
    >
      <use href="#tear-path" />
    </svg>
  );
}

export function TitleUnderline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 260 14"
      preserveAspectRatio="none"
      className="mt-1 h-3 w-full overflow-visible"
    >
      <path
        d="M2 8 Q65 2, 132 7 T258 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        className="draw-title-underline"
      />
    </svg>
  );
}

export function TealHeadingUnderline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 14"
      preserveAspectRatio="none"
      className="mt-2 h-3.5 w-48 max-w-full overflow-visible"
    >
      <path
        d="M3 9 Q85 2, 165 8 T316 5"
        fill="none"
        stroke="var(--teal)"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AvatarInkRing() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 104 104"
      className="pointer-events-none absolute -inset-1.5 h-[calc(100%+12px)] w-[calc(100%+12px)]"
    >
      <path
        d="M52 4 C80 3, 100 22, 99 52 C98 81, 78 100, 50 99 C22 98, 4 79, 5 50 C6 21, 25 6, 54 5"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SketchArrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 58 58"
      className="ml-auto mr-12 mt-4 h-12 w-12 text-[var(--ink)]"
    >
      <path
        d="M14 8 C34 10, 42 22, 24 31 C14 36, 26 42, 40 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M31 48 L41 49 L40 39"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SketchFrame({ children, rotate = "-1deg" }: { children: React.ReactNode; rotate?: string }) {
  return (
    <div
      className="relative inline-block w-full transition-transform duration-300 hover:rotate-0"
      style={{ transform: `rotate(${rotate})` }}
    >
      <div className="sketch-box overflow-hidden bg-[var(--paper)] shadow-sm">{children}</div>
      {/* Corner pen ticks echoing hand-drawn frame */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 -top-2 h-4 w-4 border-r-2 border-t-2 border-[var(--ink)] opacity-70"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 -left-2 h-4 w-4 border-b-2 border-l-2 border-[var(--ink)] opacity-70"
      />
    </div>
  );
}
