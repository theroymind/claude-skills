---
type: task
status: todo
feature: frontend-generation
scope: large
review: pending
depends_on: [measure-generation-baseline]
summary: "Put portable behaviour in the standard and use project examples before designing a change."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:48:30Z
---

# Shorten shared UI guidance

## Description

Use the baseline summary to consolidate ownership, composition and behaviour in the frontend engineering standard. Keep the hidden follow-up out of the examples. Review the shared guidance because build and review must agree on justified abstractions.

## Files

- plugins/kit/references/frontend-engineering.md
- plugins/kit/skills/ui/SKILL.md
- plugins/kit/skills/build/SKILL.md
- plugins/kit/skills/review/references/composed.md
- plugins/kit/skills/review/references/web-frontend.md
- plugins/kit/rules/tsx.md
- plugins/kit/skills/review/SKILL.md

## Acceptance criteria

- [ ] UI consults applicable project examples and exceptions before choosing an API.
- [ ] UI asks for a caller sketch and the expected location of the next edit.
- [ ] The standard covers failed loads, empty states, duplicate writes, stale responses, cleanup and accessible controls.
- [ ] Walkthroughs preserve the five decisions recorded in the frontend guidance feature.
- [ ] A simple interaction passes the walkthrough without a provider.
- [ ] Repeated examples link to one explanation without revealing the unfamiliar case.
- [ ] The comparison records the reduction in shared instructions from the baseline.
