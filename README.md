# Mostafa Tavassoli — Personal website

Systems, tested and explained. Mostafa Tavassoli’s writing, experiments, projects, and CV. Kafka is the current focus.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS v4
- Markdown writing with `gray-matter` and `remark`

## Development

```bash
npm ci
npm run dev
```

Use Node.js 22.18+ and open [http://localhost:3000](http://localhost:3000).

## Content

- Pages: `src/app`
- Career, profiles, and canonical site URL: `src/data/site.ts`
- Upstream reports: `src/data/upstream.ts`
- Writing and logs: `content/posts/*.md`; projects: `content/projects/*.md`; current focus: `content/now.md`
- See the [content guide](docs/content-guide.md) for all content and taxonomy changes.
- `/writing` has static format and topic filters, `/feed.xml` is the RSS feed, and `/cv` has a one-page print layout.
- `/findings` lists tested systems, outcomes, limits, and upstream status, with static filters by system family.
- `/notes` and `/notes/<slug>` redirect permanently to their `/writing` equivalents; `/about` and `/work` redirect home.
- Agent guidance: `AGENTS.md`
- Architecture and content guidance: `docs`

## Quality checks

```bash
npm run validate # also runs as part of lint in CI
npm run lint
npm run build
```

## Deploy on Vercel

For a personal portfolio, [Vercel Hobby](https://vercel.com/docs/plans/hobby)
provides free hosting and a `*.vercel.app` address. A purchased domain is optional.

1. In Vercel, choose **Add New → Project** and import
   `mosTavassoli/mostafa-tavassoli` from GitHub.
2. Use the **Next.js** framework preset and leave the root directory and build
   settings at their defaults. No environment variables are required.
3. Choose **Deploy**. Vercel will show the assigned URL and automatically
   redeploy when `main` changes.

The NEW/NOW strip expires at build time. The daily GitHub Actions workflow
rebuilds at 03:17 UTC using the `VERCEL_DEPLOY_HOOK` repository secret; it can
also be run manually.
