---
type: task
status: todo
feature: frontend-diagnostics
scope: small
review: none
depends_on: [trace-forwarded-props]
summary: "Check real paths, misses and cost before deciding whether to integrate the tracer."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T03:26:08Z
---

# Judge the tracer on both composer trees

## Description

Run the standalone tracer on the synthetic composer examples. Compare its output against the known callers and record any uncertainty. This evidence report needs Eric’s verdict and no code review.

## Files

- docs/frontend-quality-handoff.md
- plugins/kit/evals/results-summaries/

## Acceptance criteria

- [ ] The report follows the original mute callback from Workspace to ChannelListItem.
- [ ] The report explains what happened to the mute path after the rewrite.
- [ ] The remaining currentUserId chain has a verdict based on its consumer.
- [ ] The record includes false positives, misses, runtime and setup cost.
- [ ] Hand check: Eric decides whether to integrate, revise or retire the prototype.
