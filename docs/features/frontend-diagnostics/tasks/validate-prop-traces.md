---
type: task
status: todo
feature: frontend-diagnostics
scope: small
review: none
depends_on: [trace-forwarded-props]
summary: "Check real paths, misses and cost before deciding whether to integrate the tracer."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T04:47:12Z
---

# Judge the tracer on both composer trees

## Description

Run the standalone tracer on the synthetic composer examples. Compare what a reviewer learns from the diff and lint alone with what the paths add. Use the [same trees and timing method](../comparison.md#cost-on-both-composer-trees). This evidence report needs Eric’s verdict and no code review.

## Files

- docs/frontend-quality-handoff.md
- plugins/kit/evals/results-summaries/

## Acceptance criteria

- [ ] The report follows the original mute callback from Workspace to ChannelListItem.
- [ ] The report explains what happened to the mute path after the rewrite.
- [ ] Contrast the remaining currentUserId chain with the panel’s legitimate delegation of onClose. Judge by the consumer.
- [ ] Record false positives, misses, incomplete paths, runtime and setup cost separately.
- [ ] Hand check: Eric decides whether to integrate, revise or retire the prototype.
