---
type: task
status: completed
feature: split-feature-and-implement-into-stages
scope: large
review: pending
depends_on: [split-implement-into-orchestrate-and-implement]
summary: deliver holds feature review, hand checks, push or draft request, merge detection and finish, and orchestrate loads it.
created_at: 2026-12-08T18:22:24Z
updated_at: 2026-12-08T18:22:24Z
---

# Add deliver skill

## Description

Add `deliver`, which `orchestrate` loads once a feature has no task left. It holds the feature review, hand checks, push or request, merge detection and finish. With open hand checks and nobody to answer, it opens a draft request and leaves the ticket started. Review: state and ordering across forge and tracker.

## Files

- plugins/kit/skills/deliver/SKILL.md
- plugins/kit/skills/deliver/feature-review.md
- plugins/kit/skills/deliver/delivery.md
- plugins/kit/skills/orchestrate/SKILL.md
- plugins/kit/skills/handcheck/SKILL.md
- plugins/kit/references/upstream.md
- plugins/kit/agents/reviewer.md

## Acceptance criteria

- [x] `deliver` holds the push, request, URL and "finished when" columns of Delivery.
- [x] `deliver` runs the feature review, then walks hand checks with `handcheck`, then delivers.
- [x] With an open hand check, `deliver` opens the request as a draft.
- [x] `deliver` marks a draft request ready when its last hand check passes.
- [x] The ticket is set in review when its request is ready, not when the draft opens.
- [x] `deliver` checks recorded requests for merges and finishes each merged feature.
- [x] `orchestrate` loads `deliver` for each feature with no task left.
