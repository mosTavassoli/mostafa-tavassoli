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
  `verdict` (`failure-found`, `held`, or `inconclusive`), `limits`, and
  `outcomeText`: a plain-language result of at most 45 characters. The verdict
  sets the outcome marker color in Findings at a glance and other listings.
  Credit the fix author separately from the verifier.
- Use optional `featured: true` to pin a finding to the homepage boxes, which are
  otherwise chosen automatically (see Homepage boxes), `series` to name a series,
  and `project` to reference an existing project slug. `failureLine` is only
  for `failure-found`; it appears in red under the title.
- Findings may set `shortName` for Findings at a glance and `system` for the findings
  ledger at `/findings`; include the version when stated in the post. The ledger’s
  static system filters use `system` and the linked upstream project. Name the
  test platforms in `limits` only when the post states them. The first featured
  finding may set `caseFile` with three single-line
  strings: `before`, `after`, and `reproduce`. Use only recorded results and
  a reproduction command that belongs to the finding.
- Track upstream threads in `src/data/upstream.ts`; distinguish proposed,
  independently verified, merged, and released fixes. Keep the public status
  text and the dashboard's `kind`, `state`, and `fixVerified` fields in sync.
  `state` also decides the item's group under Upstream reports on `/findings`.
  The CV lists only items past `reported`.

## Writing rules

1. One post, one point. State that point in a one-sentence summary.
2. Answer the title's question in the first two lines of the body.
3. Give every finding a `## What to do` section with two to four concrete,
   imperative bullets that follow from evidence already in the post.
4. State the limits of every finding. Mark opinions with `My view:`.
5. Cut filler. Aim for 300–600 words for findings, with 600 as the ceiling;
   don't pad a shorter finding. Keep notes at 900 words or fewer and logs at
   100 or fewer.
6. Use plain words. Explain jargon once, at first use.
7. During an audit, preserve facts, numbers, versions, statuses, names, and
   links. Don't add claims to fill out a format.
8. Tag fenced code blocks with their language (for example `sql`, `java`,
   `sh`, or `yaml`). Use `text` for plain output.

## Add a static sequence diagram

Put each Mermaid source in `diagrams/<name>.mmd` (lowercase kebab case).
Use the shared `diagrams/mermaid.json` theme; reserve red for failures. Split
long sequences into stacked panels with short labels and check them at 390px.
On Linux, macOS, or Windows, start Docker with Linux containers and run
`npm run diagrams`. The script uses a version- and digest-pinned Mermaid CLI
image; Docker is only needed when authoring diagrams, not for lint or deploy.

Draw every diagram, including hand-made SVGs, with the dark palette. The build
makes the light version by swapping those colors in
`src/app/diagrams-light/[file]/route.ts`; add any new color there and check both.

Review the SVGs, then include the `.mmd`, `public/diagrams/<name>.svg`, and
`public/diagrams/diagrams.lock.json` together in the change. The lock records
the renderer image, SHA-256 hashes of the shared config and sources with LF
line endings, and SHA-256 hashes of the exact SVG bytes. Content validation
(`npm run lint` or `npm run validate`) fails if they no longer match. Do not edit
the SVG or lock by hand. When removing or renaming a source, also remove its old
SVG and rerun the renderer. Other static diagrams can still be hand-authored.

Embed each Mermaid panel on its own with the `"mermaid"` image title marker.
Describe the full sequence in its alt text. A separate, italic paragraph
immediately below the image becomes its caption:

```markdown
![Full sequence in words.](/diagrams/example.svg "mermaid")

*Visible caption.*
```

The site reads `diagrams/example.mmd` at build time and adds a collapsed
**View Mermaid source** disclosure after the figure and caption. Missing
sources fail validation. Do not copy the Mermaid text into Markdown. Leave
the marker off hand-made SVGs. No Mermaid JavaScript runs on the page, and
the source can be opened and selected with JavaScript disabled.

## Add a pattern box

Start a Markdown blockquote with `> **Pattern:**`, then use separate quoted
paragraphs for `**Guarantees / assumes:**`, `**Observed at the tested failure
point:**`, and `**Runnable test:**`. It renders as a labelled aside. Link to a
test pinned to the evidence revision.

## Add a failure replay

Findings and deep dives can include optional `replay` front matter. The player
appears after the header and waits for the reader to press Play or Step, or
choose a step in the failure trace. The trace starts open on wider screens and
collapsed on smaller screens. Keep the evidence and conclusions in the article
as well.

Optional `guess` inside `replay` turns tested scenarios into the homepage's guessing
game; the newest post that has it is used. Give it a `title`, `intro`, `question`,
`options`, and `rounds`. Each round has a `setup`, the `scenario` name, the first and
last step (`steps: [1, 3]`, ending in a result), and the `answer`. Only use results
the post reports.

```yaml
replay:
  title: "Failure replay"
  components:
    - { id: service, label: "Service", icon: service, kind: process }
    - { id: kafka, label: "Kafka", icon: apachekafka, kind: broker, topics: ["orders"] }
  scenarios:
    - name: "Publish"
      steps:
        - from: service
          to: kafka
          kind: move
          caption: "The service publishes an event."
          effects: [{ component: kafka, topic: "orders", add: event }]
          status:
            service: "request handled"
            kafka: { text: "1 message", tone: ok }
```

List components in left-to-right order with unique kebab-case IDs. Kinds are
`process`, `database` (may declare `tables`), and `broker` (may declare `topics`).
Icons are `service`, `relay`, `consumer`, `postgresql`, and `apachekafka`.
Each unique scenario name needs at least one `move`, `crash`, or `result` step.
Use `to` for the component being acted on and add `from` to a move for travel
between cards. Specify effects against a declared table (`add: row`) or topic
(`add: event`); event effects fill the broker's small message slots. The optional
step `status` maps component IDs to short strings or `{text, tone}`. Status text
persists until updated; `ok` highlights the update for one step, `fail` stays red,
and `neutral` (the default) is muted. A crash marks its target red and adds a
lightning badge until an update changes its status. Use `reset: true` on the first
step of a separate trial to clear accumulated state. A result can list `outcomes`
with text labels and an optional boolean `ok` for the chip accent.

## Shapes by format

- **Finding:** Question → Setup → Diagram → Key code → Results → Why it
  happens → What to do → Limits → Evidence. Lead the body with the answer.
- **Decision:** Context → Options → What I chose and why → What it cost →
  When I'd decide differently.
- **Deep dive:** Question → Mechanism (one diagram) → The trap → How to check
  your system.
- **Note:** Answer → Explanation or example → Takeaway.
- **Log:** Three to five factual sentences when there's that much to report.
  Link the release, PR, or other primary source.


## Add a project

Add a kebab-case Markdown file in `content/projects/` with `title`, `summary`,
`status` (`active`, `paused`, `archived`, or `folded`), an absolute HTTP(S) `repo` URL,
`tags`, and a positive integer `order` (lower numbers come first). Assign the
slug to a post’s `project` field to list it automatically on the project page.
Optional Markdown below the front matter appears as a short intro above those posts.
Until a project has an intro or a post, project lists link its name to the repository.
The CV’s Personal projects section uses `cvProjects` in `src/data/site.ts`.
The homepage and `/projects` feature active projects and group paused or archived
projects under “Earlier experiments.” For a folded project, name the successor
in the summary. Its detail URL stays live, but it does not appear in either list.

## Add a tag

Add the slug to `tags` and its display name to `tagLabels` in
`src/data/taxonomy.ts`. Unknown or duplicate tags fail validation. A static
filter page is generated for every tag, even before a post uses it.

Each tag also has an RSS feed at `/writing/tag/<tag>/feed.xml`. Use the
`postgresql` tag for posts specifically about PostgreSQL and use that feed
for Planet PostgreSQL; `databases` covers a broader set of posts.

## Update the homepage strip

Set `highlight: true` on a post to nominate it for NEW. The latest highlighted
post appears up to 14 days after publication; optional `highlightText` replaces
its title in the strip. Without one, NEW shows the newest post, release or merge of
the last 60 days by itself (`whatsNew` in `src/lib/recent-work.ts`).

Edit `content/now.md` for NOW. Start with a plain-text sentence and include an
`Updated: YYYY-MM-DD` line. The strip shows the first sentence up to 60 days
after that date; validation warns when it is older. `/now` always shows the
entire file, with the date under the title. Keep it scannable: short sections and
one- to three-sentence bullets, with details behind links.

Both limits use the UTC calendar date at build time. Vercel rebuilds on pushes
to `main`, and the daily GitHub Actions workflow triggers a rebuild at
03:17 UTC through the `VERCEL_DEPLOY_HOOK` repository secret.

Run `npm run validate` before publishing. CI also validates as part of lint.

## GitHub facts and upstream contributions

Facts and judgement are kept apart:

- **Facts update themselves.** The Upstream status check workflow runs
  `scripts/update-github-facts.mjs` every day at 02:47 UTC. It reads every GitHub
  issue and pull request linked from `src/data/upstream.ts`, posts, projects and
  `now.md`, plus the latest release of each project, and commits
  `src/data/github-facts.json` to `main` when something changed. Without changes it
  moves the "checked" date about once a week. Don't edit that file by hand.
- **Judgement is written by hand** in `src/data/upstream.ts`: the problem, whether a
  maintainer confirmed it, whether a fix was released or verified, and who wrote it.
  A merge is not a release, and verification needs its own evidence. Set
  `releasedIn` once a version contains the fix; it completes the progress line on
  `/findings` (`fixSteps` in `src/lib/upstream.ts`). Set `relatedProject` when one of
  my projects reproduced the problem or led to it; that project's page then lists it
  beside the latest version and results.

`src/lib/upstream.ts` combines the two. A merge moves an entry forward before anyone
edits it; a closed issue is shown as closed, never as fixed. This feeds the homepage
totals and boxes, `/findings`, `/projects`, the CV, the last two lists on `/now`, and
the small open, merged or closed labels beside links in posts. In posts, date any
sentence about a status ("On Dec 8, the fix was open") so it stays true.

Every Monday at 07:00 UTC the same workflow reports closes, reopens, merges, new
comments, and the number of new contributions missing from the site in one website
issue. After handling it, set `upstreamCheckedAt` to that UTC date. Run
`node scripts/check-upstream.mjs --dry-run` to see the report without writing to
GitHub. Keep `url` and `fixUrl` as plain quoted literals on their own lines.
Validation warns when the facts are older than 10 days, which means the job stopped.

## Homepage boxes

`src/lib/highlights.ts` picks the four boxes at build time from findings and merged
work. Merged or fixed counts most, then confirmed, then reported; new work gains
points that fade over 45 days; and each box about the same topic costs a point.
Set `featured: true` on a finding to pin it. Add `boxText` (at most 45 characters) to
an entry in `src/data/upstream.ts` to let merged work without its own post take part.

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
