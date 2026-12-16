export function parseYouTubeId(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtu.be") {
      const id = u.pathname.split("/").filter(Boolean)[0];
      return id || null;
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (u.pathname === "/watch") {
        return u.searchParams.get("v");
      }
      const parts = u.pathname.split("/").filter(Boolean);
      if (parts.length >= 2 && ["shorts", "embed", "live"].includes(parts[0])) {
        return parts[1];
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function parseVimeoId(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    if (host !== "vimeo.com" && host !== "player.vimeo.com") return null;
    const match = /\/(?:video\/)?(\d+)/.exec(u.pathname);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export function parseInstagramEmbedUrl(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    if (host !== "instagram.com" && host !== "instagr.am") return null;
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length === 0) return null;

    if (["p", "reel", "reels", "tv"].includes(parts[0]) && parts[1]) {
      const kind = parts[0] === "reels" ? "reel" : parts[0];
      return `https://www.instagram.com/${kind}/${parts[1]}/embed/captioned/`;
    }

    // Profile URL -> Instagram profile embed widget
    const ignored = new Set(["explore", "accounts", "stories", "direct", "about"]);
    if (!ignored.has(parts[0])) {
      return `https://www.instagram.com/${parts[0]}/embed`;
    }
    return null;
  } catch {
    return null;
  }
}

export function isDirectVideoUrl(rawUrl: string): boolean {
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(rawUrl);
}

export function isRichEmbedUrl(rawUrl: string): boolean {
  return Boolean(
    parseYouTubeId(rawUrl) ||
      parseVimeoId(rawUrl) ||
      parseInstagramEmbedUrl(rawUrl) ||
      isDirectVideoUrl(rawUrl)
  );
}

export function getHeroEmbedUrl(entry: {
  url?: string;
  image?: string;
}): string | undefined {
  if (entry.url && isRichEmbedUrl(entry.url)) return entry.url;
  if (entry.image && isRichEmbedUrl(entry.image)) return entry.image;
  return undefined;
}
