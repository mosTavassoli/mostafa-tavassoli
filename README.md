# Mostafa Tavassoli — Personal website

**Systems, tested and explained.** Mostafa Tavassoli’s writing, findings, projects,
and CV cover Kafka, distributed systems, and AI agents under failure.
[Visit the site](https://mostafatavassoli.com).

## Development

```bash
npm ci
npm run dev
```

Use Node.js 22.18+ and open [http://localhost:3000](http://localhost:3000).
The site uses Next.js, TypeScript, Tailwind CSS, and Markdown.

## Content

- **Post:** Add a Markdown file to `content/posts/` with title, date, format,
  summary, tags, and links. Findings also record the outcome and test limits;
  they can include an interactive replay. Browse `/writing` or `/findings`.
- **Project:** Add a Markdown file to `content/projects/` with title, summary,
  status, repository URL, tags, and display order.
- **Now:** Edit `content/now.md` and set `Updated: YYYY-MM-DD`.
- See the [content guide](docs/content-guide.md) for field examples and
  `src/data/upstream.ts` for upstream issue and fix status.

## Quality checks

```bash
npm run validate # also runs as part of lint in CI
npm run lint
npm run build
```

## Search and AI discovery

- Pages are prerendered as HTML with links, page-specific metadata, and canonical URLs. `src/lib/seo.ts` keeps canonical and share URLs aligned. The homepage names the site with `WebSite` structured data; posts use `BlogPosting` with an author link.
- `/robots.txt` allows all crawlers, including AI search and training crawlers, and points to `/sitemap.xml`. The sitemap lists the main pages, posts, and projects. `/feed.xml` is the RSS feed; `/llms.txt` is an optional reading map, not a Google ranking or indexing requirement.
- After deploying metadata changes, check `/sitemap.xml` in Search Console's **Sitemaps** report. For Google AI Overviews and AI Mode, **Settings → Search generative AI** should be set to **Include** (the default). Crawl access and markup do not guarantee indexing or citation.

## Deploy on Vercel

Import the GitHub repo with the **Next.js** preset and default build settings.
Vercel deploys changes to `main`.

The homepage **NEW** highlight expires after 14 days; **NOW** expires after 60.
Both are evaluated at build time. `daily-rebuild.yml` triggers Vercel at 03:17 UTC
using the `VERCEL_DEPLOY_HOOK` Actions secret and can also be run manually.
