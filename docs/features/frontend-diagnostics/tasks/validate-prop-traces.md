---
type: task
status: in_progress
feature: frontend-diagnostics
scope: small
review: none
depends_on: [trace-forwarded-props]
summary: "Check real paths, misses and cost before deciding whether to integrate the tracer."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T05:35:21Z
---

# Judge the tracer on both composer trees

## Description

Run the standalone tracer on the synthetic composer examples. Compare what a reviewer learns from the diff and lint alone with what the paths add. Use the [same trees and timing method](../comparison.md#cost-on-both-composer-trees). This evidence report needs Eric’s verdict and no code review.

## Files

- docs/frontend-quality-handoff.md
- plugins/kit/evals/results-summaries/

## Acceptance criteria

- [x] The report follows the original mute callback from Workspace to ChannelListItem.
- [x] The report explains what happened to the mute path after the rewrite.
- [x] Contrast the remaining currentUserId chain with the panel’s legitimate delegation of onClose. Judge by the consumer.
- [x] Record false positives, misses, incomplete paths, runtime and setup cost separately.
- [ ] Hand check: Eric decides whether to integrate, revise or retire the prototype.

## Verification

The automated evaluation is complete. The task remains in progress until Eric chooses whether to integrate, revise or retire the prototype.

[Evaluation and reproduction commands](../../../../plugins/kit/evals/results-summaries/composer-prop-traces.md#reproduce-c49cdbb). At c49cdbb, `node --test plugins/kit/scripts/trace-props.test.mjs` passed all four tests and `git diff --check` passed. Calibrated lint exited 1 before (66 errors across a 30-file run) and 0 after (90 files). Three launches per tree gave median additional trace costs of 325 / 323 ms with dependencies available.

Selecting `src/thread/ThreadPanel.tsx` kept the unchanged MessageList:29 edit read and legitimate Close delegation. Direct.tsx was clean. Both old mute sites are real but the DM guard hides one button. The new store action and native button spreads need source inspection. With 39 / 92 and 49 / 87 paths containing unknowns, the recommendation is to revise before routine use.

The [review repair](trace-forwarded-props.md#review-repair) at `6b969b1` preserved the full, ThreadPanel and Sidebar JSON outputs on both trees byte for byte. Three more full launches per tree took 332, 318, 315 ms before and 326, 325, 323 ms after, including JSON capture. Medians were 318 and 325 ms. All nine tracer tests passed. Neither tree hit the traversal limit. The human decision is unchanged.
