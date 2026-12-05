# Content guide

## Add a post

Add one Markdown file in `content/posts/` per post. Its lowercase kebab-case
filename is its slug at `/writing/<slug>`; keep it stable after publication.
The file updates the writing index, filters, RSS, and share image automatically.

```yaml
---
title: "What happened at the failure boundary?"
date: "2026-12-01"
format: finding
summary: "Describe the observation in one sentence."
tags: [distributed-systems, testing]
outcome: inconclusive
verdict: inconclusive
limits: "Tested: versions, topology, and timing"
links:
  - { label: "Results", url: "https://example.com/results" }
---
```

- Every post needs a title, quoted `YYYY-MM-DD` date, one-sentence summary,
  at least one taxonomy tag, a body, a `links` list (`[]` if none), and a
  `format`: `finding`, `deep-dive`, `decision`, `note`, or `log`.
- Findings also need `outcome` (`reproduced`, `not-reproduced`, or `inconclusive`),
  `verdict` (`failure-found`, `held`, or `inconclusive`), and `limits`. The
  verdict describes what the result means and sets the bar color in The Stream.
  Use Question, What I saw, What it means for your design, Limits, and Evidence.
  Credit the fix author separately from the verifier.
- Use optional `featured: true` to feature a post, `series` to name a series,
  and `project` to reference an existing project slug. `failureLine` is only
  for `failure-found`; it appears in red under the title.
- Track upstream threads in `src/data/upstream.ts`; distinguish proposed,
  independently verified, merged, and released fixes.

## Add a log

Use the same post schema with `format: log`. A brief factual body and one
sentence of summary are enough. Link the release, PR, or other primary source.

## Add a project

Add a kebab-case Markdown file in `content/projects/` with `title`, `summary`,
`status` (`active`, `paused`, or `archived`), an absolute HTTP(S) `repo` URL,
`tags`, and a positive integer `order` (lower numbers come first). Assign the
slug to a post’s `project` field to list it automatically on the project page.

## Add a tag

Add the slug to `tags` and its display name to `tagLabels` in
`src/data/taxonomy.ts`. Unknown or duplicate tags fail validation. A static
filter page is generated for every tag, even before a post uses it.

## Update Now

Edit `content/now.md`. The first Markdown paragraph appears on the homepage;
`/now` shows the entire file. Include an `Updated: YYYY-MM-DD` line.

Run `npm run validate` before publishing. CI also validates as part of lint.

## Main audiences

- Engineers interested in backend and distributed systems
- Platform and infrastructure engineers
- Potential collaborators and open-source contributors
- Future employers or consulting clients

## Content pillars

1. Backend reliability and database performance
2. Distributed-system failure modes
3. Kubernetes, AWS, and platform engineering
4. Cloud-native and AI-agent security
5. Open-source project decisions and lessons

## Publishing checklist

- Is the article based on public or independently created material?
- Does it contain a concrete lesson or reproducible example?
- Are uncertainty and limitations clear?
- Does it avoid confidential names, diagrams, data, and implementation details?
- Is the title descriptive rather than sensational?
- Are code samples safe and free of credentials?
