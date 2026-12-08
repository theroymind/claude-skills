---
type: task
status: completed
feature: plan-from-a-ticket-and-deliver-by-merge-request
scope: small
review: pending
depends_on: [deliver-stacked-feature-as-one-request-per-task]
summary: Each implement run checks the recorded requests and finishes the features whose every request merged.
created_at: 2026-12-08T02:33:37Z
updated_at: 2026-12-08T02:33:37Z
---

# Finish delivered feature once its requests merge

## Description

With Request or Stack delivery, a feature stays open until every request merges, so review comments can still become tasks. Step 1 of each `implement` run checks the recorded requests and finishes the merged features. Review is due with the two Delivery tasks, as one flow.

## Files

- plugins/kit/skills/implement/SKILL.md
- plugins/kit/skills/handcheck/SKILL.md
- CLAUDE_MD_TEMPLATE.md
- README.md

## Acceptance criteria

- [x] Step 1 of `implement` reads the state of each recorded request from the forge's CLI.
- [x] `implement` finishes each feature whose every request is merged.
- [x] Finish commits the deleted notes only when git tracks them.
- [x] Step 6 of `handcheck` finishes a feature as Delivery says.
- [x] `CLAUDE_MD_TEMPLATE.md` has one line that names the project's delivery.
- [x] `README.md` describes the ticket path and the three deliveries.
