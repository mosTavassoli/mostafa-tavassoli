# Content guide

## Add a field note

Add one Markdown file in `content/notes/` per note. The lowercase kebab-case
filename is its slug at `/notes/<slug>`; keep it stable after publication.

```yaml
---
title: "What happened at the failure boundary?"
date: "2026-12-01"
kind: finding
summary: "Describe the observation in one sentence."
outcome: inconclusive
limits: "Tested: versions, topology, and timing"
links:
  - { label: "Results", url: "https://example.com/results" }
---
```

- Every note needs a question title, quoted `YYYY-MM-DD` date, `finding` or
  `essay` kind, one-sentence summary, and a `links` list (`[]` if none).
- Findings need `outcome` (`reproduced`, `not-reproduced`, or `inconclusive`)
  and `limits`. Use Question, What I saw, What it means for your design, Limits,
  and Evidence in that order. Credit the fix author separately from the verifier.
- Set `featured: true` to put a finding on the home page. Use `failureLine`
  only for a reproduced failure; it is rendered in red under the question.
- Run `npm run validate` to check the front matter. CI also runs it via lint.
- Track upstream threads in `src/data/upstream.ts`; distinguish proposed,
  independently verified, merged, and released fixes.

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
