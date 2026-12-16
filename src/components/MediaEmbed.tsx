import {
  isDirectVideoUrl,
  parseInstagramEmbedUrl,
  parseVimeoId,
  parseYouTubeId,
} from "@/lib/media";

function isInteractiveEmbedUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl, "https://www.cshuang.net");
    const host = parsed.hostname.toLowerCase();
    return (
      host === "chipster26.github.io" ||
      parsed.pathname.startsWith("/games/")
    );
  } catch {
    return false;
  }
}

export function MediaEmbed({
  url,
  caption,
  title,
}: {
  url: string;
  caption?: string;
  title?: string;
}) {
  if (isInteractiveEmbedUrl(url)) {
    return (
      <figure className="my-7">
        <div className="sketch-box overflow-hidden bg-[#0f161e]">
          <iframe
            src={url}
            title={caption || title || "Interactive ASCII 3D Game"}
            loading="lazy"
            className="h-[520px] w-full border-0 bg-[#0f161e]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[var(--ink)] bg-[var(--smudge)] px-4 py-2.5 text-sm">
            <span className="font-hand text-base font-bold text-[var(--ink)]">
              Click inside game to play · Space to hop · Drag to orbit
            </span>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--ink)] underline underline-offset-4"
            >
              Open full screen ↗
            </a>
          </div>
        </div>
        {caption && (
          <figcaption className="font-hand mt-2 text-lg text-[var(--ink-2)]">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  const ytId = parseYouTubeId(url);
  if (ytId) {
    return (
      <figure className="my-7">
        <div className="sketch-box overflow-hidden bg-[var(--paper)]">
          <div className="aspect-video w-full bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${ytId}`}
              title={caption || title || "YouTube video"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full border-0"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[var(--ink)] bg-[var(--smudge)] px-4 py-2 text-sm">
            <span className="font-hand text-base font-bold text-[var(--ink)]">
              YouTube News Coverage
            </span>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--ink)] underline underline-offset-4"
            >
              Watch on YouTube ↗
            </a>
          </div>
        </div>
        {caption && (
          <figcaption className="font-hand mt-2 text-lg text-[var(--ink-2)]">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  const vimeoId = parseVimeoId(url);
  if (vimeoId) {
    return (
      <figure className="my-7">
        <div className="napkin-card overflow-hidden p-2">
          <div className="aspect-video w-full overflow-hidden rounded-xs bg-black">
            <iframe
              src={`https://player.vimeo.com/video/${vimeoId}`}
              title={caption || title || "Vimeo video"}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              loading="lazy"
              className="h-full w-full border-0"
            />
          </div>
        </div>
        {caption && (
          <figcaption className="font-hand mt-2 text-lg text-[var(--ink-2)]">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  const igEmbed = parseInstagramEmbedUrl(url);
  if (igEmbed) {
    return (
      <figure className="my-7">
        <div className="sketch-box overflow-hidden bg-white">
          <iframe
            src={igEmbed}
            title={caption || title || "Instagram embed"}
            loading="lazy"
            className="h-[520px] w-full border-0 bg-white"
          />
          <div className="flex items-center justify-between border-t-2 border-[var(--ink)] bg-[var(--smudge)] px-4 py-2.5 text-sm">
            <span className="font-hand text-base font-bold text-[var(--ink)]">
              Instagram
            </span>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--ink)] underline underline-offset-4"
            >
              Open on Instagram ↗
            </a>
          </div>
        </div>
        {caption && (
          <figcaption className="font-hand mt-2 text-lg text-[var(--ink-2)]">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (isDirectVideoUrl(url)) {
    return (
      <figure className="my-7">
        <div className="napkin-card overflow-hidden p-2">
          <video
            src={url}
            controls
            playsInline
            preload="metadata"
            className="h-auto w-full rounded-xs bg-black"
          />
        </div>
        {caption && (
          <figcaption className="font-hand mt-2 text-lg text-[var(--ink-2)]">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="sketch-box my-5 block bg-[var(--smudge)] p-4 no-underline transition-colors hover:bg-[var(--t-yellow)]"
    >
      <span className="block truncate font-semibold text-[var(--ink)]">
        {caption || title || url}
      </span>
      <span className="mt-1 block truncate font-mono text-xs text-[var(--ink-3)]">
        {url}
      </span>
    </a>
  );
}
