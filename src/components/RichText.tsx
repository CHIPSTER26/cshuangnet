import React from "react";
import type { RichTextSegment } from "@/lib/types";

export function RichText({ segments }: { segments: RichTextSegment[] }) {
  if (!segments || segments.length === 0) return null;

  return (
    <>
      {segments.map((seg, idx) => {
        let content: React.ReactNode = seg.text;

        if (seg.code) {
          content = <code>{content}</code>;
        }
        if (seg.bold) {
          content = <strong className="font-bold">{content}</strong>;
        }
        if (seg.italic) {
          content = <em>{content}</em>;
        }
        if (seg.strikethrough) {
          content = <s>{content}</s>;
        }
        if (seg.underline && !seg.href) {
          content = <span className="underline underline-offset-4">{content}</span>;
        }
        if (seg.highlight) {
          content = <mark className="hl">{content}</mark>;
        }
        if (seg.href) {
          const isExternal = seg.href.startsWith("http");
          content = (
            <a
              href={seg.href}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
            >
              {content}
            </a>
          );
        }

        return <React.Fragment key={idx}>{content}</React.Fragment>;
      })}
    </>
  );
}
