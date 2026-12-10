# Personal Sketchbook Website (Next.js + Tailwind CSS + Notion CMS)

A paper-first personal website featuring hand-drawn notebook aesthetic, light/dark mode, chronological stream sheets, a searchable writing archive, RSS feed, and Notion CMS—hosted for free on GitHub + Vercel.

## Features

- **Sketchbook Aesthetic**: `Hanken Grotesk` body copy paired with `Gaegu` handwritten dates/headings, torn-paper SVG section dividers, yellow marker highlights, hand-drawn hover underlines, and warm light/dark paper palettes.
- **Notion CMS (`@notionhq/client`)**: Write blog posts and link commentary in a Notion database. Updates publish via Next.js Incremental Static Regeneration (`revalidate = 60`) or on-demand via `/api/revalidate`. Falls back cleanly to built-in sample posts when `NOTION_TOKEN` is unset.
- **Full Archive, Photos & Subpages**: Homepage stream (`/`), searchable & tag-filtered archive (`/blog`), post detail (`/blog/[slug]`), link detail (`/links/[slug]`), photo albums + 3-column masonry lightbox (`/photos`, `/photos/[album]`), about page (`/about`), newsletter signup (`/subscribe`), RSS 2.0 feed (`/rss.xml`), and `/sitemap.xml`.

---

## 1. Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Customize your name, bio, avatar (`public/avatar.svg` or `.jpg`/`.png`), and social links in `src/config/site.ts` or via `.env.local`.

---

## 2. Set Up Notion CMS (Free)

1. Go to [notion.so/my-integrations](https://www.notion.so/my-integrations) and click **New integration**. Copy the **Internal Integration Secret** (`NOTION_TOKEN`).
2. Create a full-page **Database** in Notion with these properties:
   - `Title` (Title) — post or link headline
   - `Slug` (Text) — URL slug (optional; auto-generated from `Title` if omitted)
   - `Type` (Select) — `post` or `link`
   - `Status` (Status or Select) — `Published` or `Draft` (only `Published` rows appear)
   - `Date` (Date) — publish date (with optional time)
   - `Summary` (Text) — short summary shown on homepage & archive
   - `Tags` (Multi-select) — e.g. `Tech`, `Design`, `Books`
   - `URL` (URL) — external link target (for `link` entries)
   - `Image` (Files & media or URL) — optional preview image / cover
   - `ReadTime` (Text) — optional override like `5 min read`
   - `Rating` (Text) — optional book/review rating like `★★★★☆ (4/5)`
3. **(Optional) Photos Database**: Create a second Notion database for `/photos` with `Title` (Title), `Slug` (Text), `Category` (Select: `Subjects` or `Travels`), `Location` (Text), `DateLabel` (Text), `Cover` (Files & media or URL), and `Status` (`Published`), and place Image blocks inside each album page. Set `NOTION_PHOTOS_DATABASE_ID` in `.env.local`.
4. Open your database(s) in Notion, click **`...`** (top right) → **Connections** → connect your integration.
5. Copy the Database ID from the database URL (`https://www.notion.so/<workspace>/<DATABASE_ID>?v=...`) into `NOTION_DATABASE_ID` in `.env.local`.

---

## 3. Free Hosting on GitHub + Vercel

1. Push this repository to GitHub:
   ```bash
   git add .
   git commit -m "Initial personal website"
   gh repo create personal-website --public --source=. --push
   ```
   *(Or create an empty repo on github.com and run `git remote add origin ... && git push -u origin main`.)*
2. Go to [vercel.com/new](https://vercel.com/new) (Hobby tier is free), import your GitHub repository, and add your Environment Variables (`NOTION_TOKEN`, `NOTION_DATABASE_ID`, `NEXT_PUBLIC_SITE_NAME`, etc.).
3. Click **Deploy**. Every push to `main` redeploys automatically, and edits in Notion refresh within 60 seconds (or immediately via `POST /api/revalidate`).
