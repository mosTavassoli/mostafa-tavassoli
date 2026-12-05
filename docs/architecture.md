# Website architecture

The website is a content-first Next.js application.

## Current decisions

- The App Router provides pages and metadata.
- `/`, `/notes`, and `/notes/[slug]` are prerendered from Markdown notes and
  typed data for upstream threads and professional highlights.
- The site uses server components, plain links, and system fonts. The
  event-stream motifs are static HTML and CSS.
- The website deploys as a conventional Next.js application without a database.
- No analytics or tracking is enabled initially.

## Change points

- A CMS can replace Markdown later if editing workflow becomes a real problem.
- Newsletter, services, and product pages can be added without restructuring existing content.
- Hosting is intentionally undecided; providers should be evaluated before deployment.

## Content safety

All work descriptions must be based on public, approved information. Technical writing must use generic examples and must not reconstruct confidential employer systems.
