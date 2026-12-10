import type { Entry, PhotoAlbum } from "./types";

export const SAMPLE_ENTRIES: Entry[] = [
  {
    id: "sample-1",
    slug: "notion-nextjs-vercel-stack",
    title: "Notion + Next.js: a zero-cost personal notebook",
    type: "link",
    date: "2026-12-06T22:20:00",
    summary:
      "Write your essays and link logs in a Notion database, publish through Next.js ISR, and host free on GitHub and Vercel.",
    tags: ["Tech", "Next.js", "Notion"],
    url: "https://nextjs.org/docs",
    domain: "nextjs.org",
    image: "/samples/ascii-preview.svg",
    imageCaption: "Pipeline: Notion -> Next.js -> Vercel",
    readTime: "2 min",
    highlightSnippet: [
      { text: "Most personal websites fail because publishing feels like a deployment chore. " },
      {
        text: "When Notion is your editor, writing a short link post takes thirty seconds.",
        highlight: true,
      },
      { text: " Everything else—static caching, RSS, and dark mode—happens automatically on " },
      { text: "Vercel's free Hobby tier", href: "https://vercel.com/pricing", underline: true },
      { text: "." },
    ],
    blocks: [
      {
        id: "s1-p1",
        type: "paragraph",
        richText: [
          {
            text: "Most personal websites stall out because opening an IDE just to share a two-paragraph link feels heavy. ",
          },
          {
            text: "Using Notion as a headless CMS turns publishing into adding a row to a table.",
            highlight: true,
          },
        ],
      },
      {
        id: "s1-h1",
        type: "heading_2",
        anchor: "how-notion-sync-works",
        richText: [{ text: "How Notion sync works" }],
      },
      {
        id: "s1-p2",
        type: "paragraph",
        richText: [
          { text: "Each row supports a Type (" },
          { text: "post", code: true },
          { text: " or " },
          { text: "link", code: true },
          { text: "), tags, optional cover image, and full " },
          { text: "Notion blocks", href: "https://developers.notion.com" },
          { text: "—including code snippets, callouts, and " },
          { text: "Vercel ISR", href: "https://vercel.com/docs/incremental-static-regeneration" },
          { text: " updates." },
        ],
      },
    ],
  },
  {
    id: "sample-2",
    slug: "designing-a-paper-first-web-aesthetic",
    title: "Designing a Paper-First Web Aesthetic with Tailwind",
    type: "post",
    date: "2026-12-06T10:15:00",
    summary:
      "Why warm paper tints, hand-drawn SVG borders, and asymmetric organic corners make a personal site feel human again.",
    tags: ["Design", "CSS", "Tailwind"],
    readTime: "5 min read",
    blocks: [
      {
        id: "s2-p1",
        type: "paragraph",
        richText: [
          {
            text: "The modern web often converges on the same sterile grid of cards and gradients. ",
          },
          {
            text: "A sketchbook layout breaks that spell with just three ingredients: imperfect SVG lines, generous margins, and warm paper washes.",
            highlight: true,
          },
        ],
      },
      {
        id: "s2-h1",
        type: "heading_2",
        anchor: "three-small-details",
        richText: [{ text: "Three small details that carry the look" }],
      },
      {
        id: "s2-b1",
        type: "bulleted_list_item",
        richText: [
          { text: "Asymmetric border radii", bold: true },
          { text: ": using values like 3px 8px 4px 9px keeps boxes from looking machine-stamped." },
        ],
      },
      {
        id: "s2-b2",
        type: "bulleted_list_item",
        richText: [
          { text: "Torn-paper section dividers", bold: true },
          { text: ": a single reusable SVG path separates cream, mint, and charcoal bands." },
        ],
      },
      {
        id: "s2-b3",
        type: "bulleted_list_item",
        richText: [
          { text: "Handwritten display accents", bold: true },
          { text: ": pairing Hanken Grotesk for prose with Gaegu for dates and headings." },
        ],
      },
      {
        id: "s2-code",
        type: "code",
        language: "css",
        code: `.sketch-box {\n  border: 2px solid var(--ink);\n  border-radius: 3px 8px 4px 9px;\n}`,
      },
      {
        id: "s2-callout",
        type: "callout",
        icon: "✏️",
        richText: [
          {
            text: "Tip: In dark mode, keep diagrams and code blocks on a crisp light napkin card so sketches always stay legible.",
          },
        ],
      },
    ],
  },
  {
    id: "sample-3",
    slug: "notes-on-small-software",
    title: "On Building Small, Durable Software",
    type: "post",
    date: "2026-12-03T18:30:00",
    summary:
      "You don't need microservices or paid SaaS glue to ship fast. A single Git repo, standard web primitives, and one database go remarkably far.",
    tags: ["Tech", "Craft"],
    readTime: "4 min read",
    blocks: [
      {
        id: "s3-p1",
        type: "paragraph",
        richText: [
          {
            text: "Every extra dependency is a future weekend spent debugging upgrades. Keeping a personal site down to Next.js, Tailwind CSS, and the official Notion SDK means it stays fast and cheap to maintain for years.",
          },
        ],
      },
      {
        id: "s3-q1",
        type: "quote",
        richText: [
          {
            text: "Simplicity is prerequisite for reliability—especially for side projects you only touch once a month.",
          },
        ],
      },
    ],
  },
  {
    id: "sample-4",
    slug: "tailwind-v4-css-first-tokens",
    title: "Tailwind CSS v4: CSS-first theme tokens",
    type: "link",
    date: "2026-11-28T14:00:00",
    summary:
      "Clean CSS custom properties pair naturally with Tailwind v4 @theme inline definitions for effortless light and dark paper modes.",
    tags: ["Tailwind", "CSS"],
    url: "https://tailwindcss.com/docs",
    domain: "tailwindcss.com",
    readTime: "3 min",
    blocks: [
      {
        id: "s4-p1",
        type: "paragraph",
        richText: [
          {
            text: "Tailwind v4 removes config boilerplate and lets CSS variables drive both utility classes and hand-crafted component styles.",
          },
        ],
      },
    ],
  },
  {
    id: "sample-5",
    slug: "reading-list-winter-2026",
    title: "What I'm Reading This Winter",
    type: "post",
    date: "2026-11-19T09:00:00",
    summary:
      "A short shelf of books on creative work, calm engineering, and essays worth rereading slowly.",
    tags: ["Book", "Life"],
    readTime: "3 min read",
    blocks: [
      {
        id: "s5-p1",
        type: "paragraph",
        richText: [
          {
            text: "A running list of books that earned margin notes this season. Replace this page by adding entries in your Notion database.",
          },
        ],
      },
    ],
  },
  {
    id: "sample-6",
    slug: "sketching-interfaces-with-svg",
    title: "Sketching Interfaces with Hand-Drawn SVGs",
    type: "post",
    date: "2026-09-14T15:00:00",
    summary:
      "Using tiny reusable SVG paths for torn paper edges, animated underlines, and tilted frames without shipping heavy icon bundles.",
    tags: ["Design", "CSS"],
    readTime: "4 min read",
    blocks: [
      {
        id: "s6-svg-p1",
        type: "paragraph",
        richText: [
          {
            text: "A single shared SVG path in <defs> lets every section boundary feel like cut paper without extra network requests.",
          },
        ],
      },
    ],
  },
  {
    id: "sample-7",
    slug: "incremental-static-regeneration-notes",
    title: "Fast Pages on a Free Tier with Next.js ISR",
    type: "post",
    date: "2026-06-21T11:30:00",
    summary:
      "How static caching plus a 60-second revalidate window keeps Notion API calls tiny while keeping content fresh.",
    tags: ["Tech", "Next.js"],
    readTime: "3 min read",
    blocks: [
      {
        id: "s7-p1",
        type: "paragraph",
        richText: [
          {
            text: "Caching rendered pages at the edge keeps cold starts near zero and avoids hitting Notion's rate limits.",
          },
        ],
      },
    ],
  },
  {
    id: "sample-8",
    slug: "calm-reading-habits",
    title: "Keeping a Margin-Note Notebook",
    type: "post",
    date: "2026-03-08T09:15:00",
    summary:
      "Why writing three sentences right after finishing a chapter beats highlighting half a book and forgetting it.",
    tags: ["Book", "Writing"],
    readTime: "4 min read",
    blocks: [
      {
        id: "s8-p1",
        type: "paragraph",
        richText: [
          {
            text: "Short summaries written in your own words turn passive reading into durable notes.",
          },
        ],
      },
    ],
  },
  {
    id: "sample-9",
    slug: "why-rss-still-matters",
    title: "RSS is still the calmest feed on the web",
    type: "link",
    date: "2025-10-12T20:10:00",
    summary:
      "No algorithms, no engagement bait—just chronological writing delivered straight to people who asked for it.",
    tags: ["Web", "Writing"],
    url: "https://aboutfeeds.com/",
    domain: "aboutfeeds.com",
    readTime: "2 min",
    blocks: [
      {
        id: "s9-p1",
        type: "paragraph",
        richText: [
          {
            text: "Every site built from this template exposes a clean /rss.xml route automatically.",
          },
        ],
      },
    ],
  },
  {
    id: "sample-10",
    slug: "typography-for-longform-web",
    title: "Comfortable Line Lengths for Longform Reading",
    type: "post",
    date: "2025-07-19T16:40:00",
    summary:
      "Pairing 60-character measure limits with generous vertical rhythm makes essays noticeably easier to finish.",
    tags: ["Design", "Writing"],
    readTime: "5 min read",
    blocks: [
      {
        id: "s10-p1",
        type: "paragraph",
        richText: [
          {
            text: "Setting max-width: 62ch on body paragraphs gives the eye an effortless return path.",
          },
        ],
      },
    ],
  },
  {
    id: "sample-11",
    slug: "field-notes-from-kyoto",
    title: "Morning Walks and Quiet Bookshops in Kyoto",
    type: "post",
    date: "2025-04-04T08:00:00",
    summary:
      "Notes from early walks along the canal, small coffee counters, and analog film rolls.",
    tags: ["Travels", "Life"],
    readTime: "6 min read",
    blocks: [
      {
        id: "s11-p1",
        type: "paragraph",
        richText: [
          {
            text: "Waking up before the crowds reveals a completely different rhythm in any city.",
          },
        ],
      },
    ],
  },
  {
    id: "sample-12",
    slug: "starting-a-digital-garden",
    title: "Why Every Engineer Should Own a Corner of the Web",
    type: "post",
    date: "2024-11-11T19:00:00",
    summary:
      "Social timelines vanish in hours; a personal domain accumulates decades of your thinking.",
    tags: ["Web", "Craft"],
    readTime: "4 min read",
    blocks: [
      {
        id: "s12-p1",
        type: "paragraph",
        richText: [
          {
            text: "Start small, publish unfinished notes, and let your archive grow alongside your work.",
          },
        ],
      },
    ],
  },
];

export const SAMPLE_ALBUMS: PhotoAlbum[] = [
  {
    id: "album-portraits",
    slug: "portraits",
    title: "Portraits",
    category: "Subjects",
    cover: "/photos/portraits.svg",
    photos: [
      { id: "p-1", url: "/photos/portraits.svg", alt: "Warm portrait study" },
      { id: "p-2", url: "/avatar.svg", alt: "Studio sketchbook portrait" },
      { id: "p-3", url: "/photos/japan.svg", alt: "Evening street frame" },
    ],
  },
  {
    id: "album-plants",
    slug: "plants",
    title: "Plants",
    category: "Subjects",
    cover: "/photos/plants.svg",
    photos: [
      { id: "pl-1", url: "/photos/plants.svg", alt: "Botanical leaf study" },
      { id: "pl-2", url: "/photos/tahoe.svg", alt: "Alpine pines" },
      { id: "pl-3", url: "/photos/plants.svg", alt: "Morning foliage" },
    ],
  },
  {
    id: "album-japan",
    slug: "japan",
    title: "Japan",
    category: "Travels",
    location: "Tokyo · Kyoto · Hakone",
    date: "Spring 2026",
    cover: "/photos/japan.svg",
    photos: [
      { id: "jp-1", url: "/photos/japan.svg", alt: "Kyoto lantern street" },
      { id: "jp-2", url: "/photos/tahoe.svg", alt: "Mountain ridge in mist" },
      { id: "jp-3", url: "/photos/plants.svg", alt: "Moss garden leaves" },
      { id: "jp-4", url: "/photos/portraits.svg", alt: "Cafe sketch portrait" },
    ],
  },
  {
    id: "album-tahoe",
    slug: "tahoe-winter",
    title: "Tahoe Winter",
    category: "Travels",
    location: "Lake Tahoe · California",
    date: "Winter 2025",
    cover: "/photos/tahoe.svg",
    photos: [
      { id: "th-1", url: "/photos/tahoe.svg", alt: "Snowy mountain cabin" },
      { id: "th-2", url: "/photos/plants.svg", alt: "Evergreen needles" },
      { id: "th-3", url: "/photos/japan.svg", alt: "Dusk over the ridge" },
    ],
  },
];
