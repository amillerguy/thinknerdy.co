# ThinkNerdy — Astro site

Full-site Astro migration of thinknerdy.co, **live since 2026-12-17**
(PR #5, squash commit `0ef372e`; GitHub Pages deploys via GitHub Actions).
This directory is the local copy of the live source in
`amillerguy/thinknerdy.co`. Homepage markup/CSS/copy were carried over
verbatim from the incumbent; the only functional homepage change is that the
Notes cards are rendered by looping the article collection (3 newest).

Approved additions on top of the incumbent design: lane/tag chips, an
auto-generated table of contents, previous/next article links, lane index
pages, an RSS feed, Pagefind search on the Notes index, and auto
reading time.

## Run it

Requires Node 24 (built/verified with Node v24.22.1, npm 10.9.4).

```sh
cd ~/workspace/thinknerdy/astro-site
npm install
npm run dev        # local preview with hot reload
npm run build      # static output in dist/
npm run preview    # serve the built dist/ locally
```

## Publish a new article

1. Add one MDX file: `src/content/notes/<slug>.mdx` (filename = slug).
2. Add images: `public/notes/<slug>/hero.webp` and
   `public/notes/<slug>/og.jpg` (1200×630 JPG for social shares).
3. Fill in frontmatter (validated at build time — a missing required field
   fails the build instead of shipping broken):

```yaml
---
title: "Article title"
dek: "One-line dek shown under the title and on cross-link cards."
description: "Meta description for search results."
date: "2026-12-20"
slug: "article-slug"
hero: "/notes/article-slug/hero.webp"
heroAlt: "Alt text for the hero image."
cardAlt: "Shorter alt for cards (optional; falls back to heroAlt)."
og: "/notes/article-slug/og.jpg"
lane: "ai"            # one of: governance | taxonomy | measurement | ai
tags: ["ai", "field-guide"]
tagsLabel: "AI"       # human label shown in card meta, e.g. "AI · Measurement"
excerpt: "Card excerpt on the Notes index and lane pages."
homepageExcerpt: "Optional different excerpt for the homepage card."
order: 4              # tie-breaker when two articles share a date (chronology)
---
```

4. Write the body in Markdown. Import breakup components at the top of the
   file as needed:

```mdx
import PullQuote from '../../components/PullQuote.astro';
import Callout from '../../components/Callout.astro';
import LadderCard from '../../components/LadderCard.astro';
import TierSteps from '../../components/TierSteps.astro';

<PullQuote mark>Fluent is not the same as correct.</PullQuote>
<Callout num="45.4%" heading="of all websites run Google Analytics">Body text.</Callout>
```

`PullQuote` takes an optional `mark` prop (the big “ glyph; the trust-ladder
and GA articles use it, the vocabulary article doesn't). `LadderCard` and
`TierSteps` take structured props — see the existing articles for examples.
Tables: wrap a Markdown table in `<div class="table-wrap">…</div>`.

### What regenerates automatically

Adding that one file (plus images) and rebuilding updates **everything**:

- the article page at `/notes/<slug>/` (header/footer, hero, share buttons
  top and bottom, SEO/canonical/OG/JSON-LD from frontmatter)
- table of contents from the article's `##`/`###` headings, with anchor links
- lane/tag chips on the article and on every card
- homepage Notes section (always the 3 newest published articles)
- Notes index at `/notes/` and the lane page at `/notes/lane/<lane>/`
- "You may also like" cross-links on every other article
- previous/next links on this article and its chronological neighbors
- `sitemap.xml` and `rss.xml`
- the Pagefind search index (article pages only — see below)
- reading time in the article meta line, computed from the body word
  count at ~200 wpm (rounded, minimum 1 minute); there is no
  `readingTime` frontmatter field anymore

No other page is edited by hand. Changing a component (e.g. share buttons)
changes every article, past and future, on the next build.

### Drafts and coming-soon

- `draft: true` — excluded from the site entirely (no page, no cards).
- `comingSoon: true` (with `draft: true`) — planned article, kept in content
  but not shown anywhere public: no card, no article page, excluded from
  homepage top-3, Notes index, lane pages, sitemap, and RSS.
  See `ai-subscriptions-streaming.mdx`.
  To publish it later: add date/hero/og, write the body, remove
  the two flags.

### Lanes and tags

- `lane` is the single primary lane, from Andrew's planner vocabulary:
  `governance`, `taxonomy`, `measurement`, `ai`. Lane pages are generated
  only for lanes that have published articles.
- `tags` is a free-form array rendered as chips (a tag equal to the lane is
  not repeated). Current assignments: trust ladder = lane `ai`, tags
  ai/governance/analytics; GA = lane `measurement`, tags
  analytics/google-analytics/measurement; vocabulary = lane `ai`, tags
  ai/field-guide.

## Search (Pagefind)

The Notes index has a search box backed by
[Pagefind](https://pagefind.app/) via the `astro-pagefind` integration
(custom UI in `src/components/NoteSearch.astro`). The index is generated
at build time into `dist/pagefind/`; only article pages are indexed
(`data-pagefind-body` in `ArticleLayout.astro`, with share buttons, TOC,
chips, prev/next, and "You may also like" marked
`data-pagefind-ignore`), so results are articles, not homepage/nav text.

Dev-mode caveat: the index only exists after a build. Run
`npm run build` once and `astro dev` will serve that (possibly stale)
index; with no `dist/` yet, the search box shows a graceful
"index not available yet" note instead of erroring. Rebuild to refresh
the index after editing article text.

## How it's put together

- `src/pages/index.astro` — homepage; incumbent `<main>` verbatim, Notes
  cards looped from the collection. Contact-form mailto script preserved.
- `src/components/Header.astro` / `Footer.astro` — extracted from the
  incumbent. Notes/article pages had identical header/footer; the homepage
  differed only in anchor hrefs (`#services` vs `/#services`, `#top` vs
  `/`), handled by the `home` prop.
- `src/layouts/BaseLayout.astro` — `<head>` (SEO/OG/JSON-LD), header, footer.
  `home` variant keeps the homepage's color-scheme/theme-color/font weights.
- `src/layouts/ArticleLayout.astro` — hero band, chips, hero image, share,
  TOC, prev/next, "you may also like".
- `src/content/notes/*.mdx` — articles. `src/content.config.ts` — schema.
- `src/styles/home.css` / `notes.css` — incumbent CSS verbatim, plus a
  clearly-marked additions block (chips, TOC, prev/next, lane filter) using
  incumbent tokens only. `markdown.smartypants` is **off** so article text
  renders exactly as written (straight quotes preserved).
- `src/pages/sitemap.xml.ts` — custom endpoint so the sitemap stays at
  `/sitemap.xml` (the `@astrojs/sitemap` integration would move it to
  `sitemap-index.xml`). `src/pages/rss.xml.ts` — RSS feed.
- `public/` — favicons, `robots.txt`, `CNAME` (`www.thinknerdy.co`),
  per-article `hero.webp`/`og.jpg` at their incumbent URLs, and extracted
  images (see deviations).
- `.github/workflows/deploy.yml` — Astro → GitHub Pages workflow. Live:
  Pages source is GitHub Actions (switched 2026-12-17), custom domain
  `www.thinknerdy.co` with Enforce HTTPS. Pushes to `main` deploy.

## Migration notes / deviations from verbatim

Intentional, all visual-design-preserving unless noted:

1. **Embedded base64 images extracted to files.** The incumbent inlined the
   mascot logo (~300 KB) into every page's header and footer, plus the
   homepage hero/about images and favicons. They now live in
   `public/images/mascot-logo.png`, `homepage-hero.png`, `about-photo.webp`
   and are referenced by URL. Same images, same layout; pages are far
   lighter and the logo caches.
2. **Approved additions:** lane/tag chips (article hero band + cards), TOC
   block under the top share row (a sidebar would squeeze the incumbent
   1180px full-width text column; desktop shows a two-column block, mobile
   a collapsible `<details>`), prev/next cards above "You may also like",
   lane pages + filter chips on the Notes index, RSS feed + autodiscovery
   link.
3. **"You may also like" order** is chronological ascending (matches the
   incumbent on all three articles). One label normalized: the GA article's
   cross-link tag on the vocabulary page said `MEASUREMENT` in the incumbent
   but `ANALYTICS` everywhere else; it now consistently uses its
   `tagsLabel` (`ANALYTICS`).
4. **JSON-LD image** normalized to `og.jpg` for all articles (trust-ladder
   and GA incumbents pointed at `hero.webp`; vocabulary already used
   `og.jpg`).
5. **Card alt text:** homepage card alt is used on Notes/lane cards too
   (incumbent Notes cards had shorter alt variants).
6. **Vocabulary article list item:** incumbent rendered literal `**…**`
   around "Can it do things…"; now renders as intended bold.
7. **Favicon links added** to Notes/article/lane pages (incumbent only had
   them, as data URIs, on the homepage).
8. **Menu script unified** to the homepage version (aria-label toggle +
   close on nav click) on all pages; copy-link button uses a data attribute
   instead of inline `onclick`. Behavior identical or better.
9. **Sitemap:** lane pages added; `lastmod` kept for articles, dropped for
   homepage/Notes index. Streaming coming-soon entry excluded, as before.
10. **Streaming entry** assigned lane `ai` / tag `ai` for when it publishes;
    it has no date/hero yet, which the schema allows only for
    draft/coming-soon entries.
11. Article `<title>` separator preserved per article via optional
    `seoTitle` (vocabulary uses `|`, the others `—`).
