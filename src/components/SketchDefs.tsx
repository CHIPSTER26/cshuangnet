import React from "react";

export function SketchDefs() {
  return null;
}

export function TearEdge({ fill }: { fill?: string }) {
  void fill;
  return null;
}

export function TitleUnderline() {
  return null;
}

export function TealHeadingUnderline() {
  return <div className="mt-3 h-1 w-14 rounded-full bg-[var(--teal)]" aria-hidden="true" />;
}

export function AvatarInkRing() {
  return null;
}

export function SketchArrow() {
  return null;
}

export function SketchFrame({
  children,
  rotate = "0deg",
}: {
  children: React.ReactNode;
  rotate?: string;
}) {
  void rotate;
  return (
    <div className="group relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-3 -bottom-4 top-6 -z-10 rounded-3xl bg-black/10 blur-2xl transition-all duration-500 group-hover:-bottom-6 group-hover:bg-black/15 dark:bg-black/50"
      />
      <div className="float-surface overflow-hidden p-2">{children}</div>
    </div>
  );
}
