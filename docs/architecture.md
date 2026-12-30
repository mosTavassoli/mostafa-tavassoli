# Website architecture

The website is a content-first Next.js application.

## Current decisions

- The App Router provides pages and metadata.
- The homepage, writing index, static format/tag filters, and project pages
  are prerendered from Markdown and typed data. The same validated post source
  feeds Findings at a glance, the `/findings` ledger and its static system filters,
  the writing pages, `/feed.xml`, and the static topic feeds at
  `/writing/tag/<tag>/feed.xml`.
- The homepage and `/now` share one Markdown file. The responsive, A4-printable
  `/cv` uses shared career and project data; its accepted open-source contributions and the
  Upstream reports section on `/findings` share `src/data/upstream.ts`.
- The site uses server components, plain links, and system fonts.
- The site follows the device's light or dark setting. The header button overrides
  it with `data-theme` on `<html>`, saved only in the reader's own browser
  (`localStorage`). Both palettes are in `src/app/globals.css`; code and colors use
  `light-dark()`, and SVG diagrams have a light version generated at build time.
  Without JavaScript the button is hidden and the device setting still applies.
- Wide screens use one layout rule: main content on the left (`.page-main`, about
  68 characters), helpful links on the right (`.page-aside`), one column below
  64rem. Posts and `/now` list their sections there when they have three or more,
  and a small script marks the section being read. Posts end with up to three related posts from `getRelatedPosts`.
- A daily GitHub Actions job is the only automated writer to `main`, and it changes
  only `src/data/github-facts.json`. Pages read it at build time through
  `src/lib/upstream.ts`; visitors' browsers never call GitHub.
- Text sizes come from the `--size-*` tokens in `src/app/globals.css`, and dates from
  `src/lib/dates.ts` ("Dec 20, 2026"), so pages stay even.
- Format chips stay neutral so their color is not mistaken for a red or teal verdict.
- Shiki highlights Markdown code at build time. The rendered code and language
  headers work without JavaScript; hydrated pages add copy buttons when the
  clipboard API is available.
- The header, main, and footer share one outer width. Reading pages cap their
  content at 68ch on the shared left edge; the home dashboard uses
  the full width, with its text lists capped at 70ch.
- `next/og` prerenders the site and post share cards. Their bundled
  [Fragment Mono](https://github.com/google/fonts/tree/4662aa00aa3cbe69de11428b65ead922c2ab9683/ofl/fragmentmono)
  asset and its license live in `src/assets`; image generation makes no font requests.
- The website deploys as a conventional Next.js application without a database.
- No analytics or tracking is enabled initially.

## Change points

- A CMS can replace Markdown later if editing workflow becomes a real problem.
- Newsletter, services, and product pages can be added without restructuring existing content.
- Hosting is intentionally undecided; providers should be evaluated before deployment.

## Content safety

All work descriptions must be based on public, approved information. Technical writing must use generic examples and must not reconstruct confidential employer systems.
