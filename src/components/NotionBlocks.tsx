"use client";

import React, { useEffect, useState } from "react";
import type { ContentBlock, RichTextSegment } from "@/lib/types";
import { MediaEmbed } from "./MediaEmbed";
import { RichText } from "./RichText";

function CodeBlockCard({
  code,
  language,
  caption,
}: {
  code: string;
  language: string;
  caption?: RichTextSegment[];
}) {
  const [wrapped, setWrapped] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="float-surface my-7 overflow-hidden p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5 font-mono text-xs text-[var(--ink-3)]">
        <span>{language || "text"}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWrapped((w) => !w)}
            aria-label={wrapped ? "Unwrap long lines" : "Wrap long lines"}
            aria-pressed={wrapped}
            className="cursor-pointer rounded-full border border-[var(--border-strong)] px-2.5 py-0.5 font-sans text-[11px] font-semibold text-[var(--ink-2)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
          >
            {wrapped ? "unwrap" : "wrap"}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy code"
            className="cursor-pointer rounded-full border border-[var(--border-strong)] px-2.5 py-0.5 font-sans text-[11px] font-semibold text-[var(--ink-2)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
          >
            {copied ? "copied" : "copy"}
          </button>
        </div>
      </div>
      <pre
        className={`font-mono text-sm leading-relaxed text-[var(--ink)] ${
          wrapped ? "whitespace-pre-wrap break-words" : "overflow-x-auto whitespace-pre"
        }`}
      >
        <code>{code}</code>
      </pre>
      {caption && caption.length > 0 && (
        <p className="mt-2.5 font-mono text-xs text-[var(--ink-3)]">
          <RichText segments={caption} />
        </p>
      )}
    </div>
  );
}

export function NotionBlocks({ blocks }: { blocks: ContentBlock[] }) {
  const [lightbox, setLightbox] = useState<{ url: string; caption?: string } | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setLightbox(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox]);

  // Group consecutive list items into <ul> or <ol>
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < blocks.length) {
    const block = blocks[i];

    if (block.type === "bulleted_list_item" || block.type === "numbered_list_item") {
      const listType = block.type;
      const items: Extract<ContentBlock, { type: "bulleted_list_item" | "numbered_list_item" }>[] = [];
      while (i < blocks.length && blocks[i].type === listType) {
        items.push(
          blocks[i] as Extract<ContentBlock, { type: "bulleted_list_item" | "numbered_list_item" }>
        );
        i++;
      }
      const ListTag = listType === "numbered_list_item" ? "ol" : "ul";
      elements.push(
        <ListTag
          key={items[0].id}
          className={`my-5 space-y-2 pl-6 ${
            listType === "numbered_list_item" ? "list-decimal" : "list-disc"
          }`}
        >
          {items.map((item) => (
            <li key={item.id} className="max-w-[60ch] pl-1">
              <RichText segments={item.richText} />
              {item.children && item.children.length > 0 && (
                <div className="mt-2">
                  <NotionBlocks blocks={item.children} />
                </div>
              )}
            </li>
          ))}
        </ListTag>
      );
      continue;
    }

    switch (block.type) {
      case "paragraph":
        elements.push(
          <p key={block.id}>
            {block.richText.length > 0 ? <RichText segments={block.richText} /> : <br />}
          </p>
        );
        break;
      case "heading_1":
      case "heading_2":
        elements.push(
          <h2
            key={block.id}
            id={block.anchor}
            className="group mt-10 mb-3 scroll-mt-16 text-2xl font-extrabold tracking-tight"
          >
            <RichText segments={block.richText} />
            <a
              href={`#${block.anchor}`}
              aria-label="Section permalink"
              className="ml-2 font-mono text-base font-normal text-[var(--ink-3)] opacity-0 transition-opacity group-hover:opacity-100"
            >
              #
            </a>
          </h2>
        );
        break;
      case "heading_3":
        elements.push(
          <h3
            key={block.id}
            id={block.anchor}
            className="group mt-8 mb-2 scroll-mt-16 text-xl font-bold tracking-tight"
          >
            <RichText segments={block.richText} />
            <a
              href={`#${block.anchor}`}
              aria-label="Section permalink"
              className="ml-2 font-mono text-sm font-normal text-[var(--ink-3)] opacity-0 transition-opacity group-hover:opacity-100"
            >
              #
            </a>
          </h3>
        );
        break;
      case "to_do":
        elements.push(
          <div key={block.id} className="my-2 flex items-start gap-2.5">
            <input
              type="checkbox"
              checked={block.checked}
              readOnly
              className="mt-1.5 h-4 w-4 accent-[var(--teal)]"
            />
            <span className={block.checked ? "line-through opacity-70" : ""}>
              <RichText segments={block.richText} />
            </span>
          </div>
        );
        break;
      case "quote":
        elements.push(
          <blockquote
            key={block.id}
            className="my-6 border-l-4 border-[var(--teal)] pl-4 italic text-[var(--ink-2)]"
          >
            <RichText segments={block.richText} />
          </blockquote>
        );
        break;
      case "callout":
        elements.push(
          <div
            key={block.id}
            className="float-surface my-7 flex items-start gap-3.5 bg-[var(--surface-2)] p-5 text-[var(--ink)]"
          >
            <span aria-hidden="true" className="text-xl leading-none">
              {block.icon || "💡"}
            </span>
            <div className="min-w-0 flex-1">
              <RichText segments={block.richText} />
            </div>
          </div>
        );
        break;
      case "code":
        elements.push(
          <CodeBlockCard
            key={block.id}
            code={block.code}
            language={block.language}
            caption={block.caption}
          />
        );
        break;
      case "image":
        elements.push(
          <figure key={block.id} className="group my-9">
            <button
              type="button"
              onClick={() => setLightbox({ url: block.url, caption: block.caption })}
              aria-label={`View full size: ${block.caption || "article image"}`}
              className="float-surface block w-full cursor-zoom-in overflow-hidden p-2.5 text-left"
            >
              <img
                src={block.url}
                alt={block.caption || "Article figure"}
                className="h-auto w-full rounded-xl object-contain transition-transform duration-500 group-hover:scale-[1.015]"
              />
            </button>
            {block.caption && (
              <figcaption className="mt-2.5 font-mono text-xs text-[var(--ink-3)]">
                {block.caption}
              </figcaption>
            )}
          </figure>
        );
        break;
      case "divider":
        elements.push(<hr key={block.id} className="my-10 border-0 border-t border-[var(--border)]" />);
        break;
      case "video":
      case "embed":
      case "bookmark":
        elements.push(
          <MediaEmbed key={block.id} url={block.url} caption={block.caption} />
        );
        break;
    }

    i++;
  }

  return (
    <>
      <div className="prose">{elements}</div>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full size image preview"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="float-surface relative max-h-[90vh] max-w-4xl overflow-auto p-3"
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close full size preview"
              className="sketch-btn absolute right-3 top-3 cursor-pointer bg-[var(--surface)] px-3 py-1 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
            >
              Close
            </button>
            <img
              src={lightbox.url}
              alt={lightbox.caption || "Full size image"}
              className="max-h-[80vh] w-auto rounded-lg object-contain"
            />
            {lightbox.caption && (
              <p className="font-hand mt-2 text-center text-lg text-[var(--ink-2)]">
                {lightbox.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
