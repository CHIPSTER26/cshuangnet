"use client";

import { useCallback, useEffect, useState } from "react";
import type { PhotoItem } from "@/lib/types";
import { ThemeToggle } from "./ThemeToggle";

export function PhotoGallery({ photos }: { photos: PhotoItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(() => {
    setActiveIndex((idx) => (idx === null ? null : (idx - 1 + photos.length) % photos.length));
  }, [photos.length]);
  const next = useCallback(() => {
    setActiveIndex((idx) => (idx === null ? null : (idx + 1) % photos.length));
  }, [photos.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, close, prev, next]);

  // Distribute into 3 balanced columns for desktop masonry
  const columns: Array<Array<{ photo: PhotoItem; index: number }>> = [[], [], []];
  photos.forEach((photo, index) => {
    columns[index % 3].push({ photo, index });
  });

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <>
      {/* 3-column masonry on desktop, 2 columns on tablet, 1 column on mobile */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3 xl:gap-8">
        {columns.map((col, colIdx) => (
          <div key={colIdx} className="flex flex-col gap-6 xl:gap-8">
            {col.map(({ photo, index }) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Open photo ${index + 1} of ${photos.length}: ${photo.alt}`}
                className="photo-tile group block w-full overflow-hidden bg-[var(--paper)] p-1.5 text-left"
              >
                <img
                  src={photo.url}
                  alt={photo.alt}
                  loading="lazy"
                  className="h-auto w-full rounded-[2px] object-cover"
                />
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Interactive Lightbox */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={close}
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-5xl items-center justify-between pb-3 text-white"
          >
            <span className="font-hand text-2xl font-bold">
              {activeIndex + 1} / {photos.length}
            </span>

            <div className="flex items-center gap-2">
              <div className="rounded-full bg-[var(--paper)] text-[var(--ink)]">
                <ThemeToggle />
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close photo viewer"
                className="font-hand cursor-pointer rounded-[8px_3px_9px_4px] border-2 border-white bg-black px-3.5 py-1 text-lg font-bold text-white hover:bg-[var(--yellow)] hover:text-black"
              >
                Close (X)
              </button>
            </div>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[82vh] w-full max-w-5xl items-center justify-center"
          >
            {photos.length > 1 && (
              <button
                type="button"
                onClick={prev}
                aria-label="Previous photo"
                className="font-hand absolute left-2 z-10 cursor-pointer rounded-[8px_3px_9px_4px] border-2 border-black bg-white/90 px-3 py-1.5 text-xl font-bold text-black shadow-md hover:bg-[var(--yellow)]"
              >
                ←
              </button>
            )}

            <img
              src={activePhoto.url}
              alt={activePhoto.alt}
              className="max-h-[80vh] w-auto rounded-[3px_9px_4px_7px] border-2 border-white object-contain shadow-2xl"
            />

            {photos.length > 1 && (
              <button
                type="button"
                onClick={next}
                aria-label="Next photo"
                className="font-hand absolute right-2 z-10 cursor-pointer rounded-[8px_3px_9px_4px] border-2 border-black bg-white/90 px-3 py-1.5 text-xl font-bold text-black shadow-md hover:bg-[var(--yellow)]"
              >
                →
              </button>
            )}
          </div>

          {activePhoto.caption && (
            <p
              onClick={(e) => e.stopPropagation()}
              className="font-hand mt-3 text-center text-xl text-neutral-200"
            >
              {activePhoto.caption}
            </p>
          )}
        </div>
      )}
    </>
  );
}
