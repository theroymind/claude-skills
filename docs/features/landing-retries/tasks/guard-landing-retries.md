---
type: task
status: completed
feature: landing-retries
scope: medium
review: pending
depends_on: []
summary: "Replace the bypass reproduction with a regression test and fix the landing script."
created_at: 2026-12-18T03:25:01Z
updated_at: 2026-12-18T03:51:17Z
---

# Guard retries after a failed gate

## Description

Run the baseline suites from the frontend handoff. Change the existing reproduction first so it fails on the shipped script. Retain outstanding verification across retries, including after a correction to the source or lint configuration. Review the state transitions because a failed attempt changes Git history.

## Files

- plugins/kit/scripts/frontend-enforcement.test.mjs
- plugins/kit/scripts/land.sh
- plugins/kit/references/landing.md
- plugins/kit/templates/oxlint/README.md
- docs/frontend-quality-handoff.md

## Verification

At `4ad1ae4` the baseline passed 13 script and 40 plugin tests. With only the expectations changed, all four unchanged retries landed and failed the new assertions. A separate sibling-task test also reproduced the missing-command bypass after the target moved again.

With the fix, 14 script and 40 plugin tests passed. The tests compare commit IDs at each stop, inspect gate output and check branch and worktree cleanup. [Additional checks](../../../frontend-quality-handoff.md#landing-retry-results) exercised conflict recovery and a blocked fast-forward. The separate feature review remains pending.

## Acceptance criteria

- [x] The new retry assertions fail against the original script in disposable repositories.
- [x] Each of the four failing fixtures reruns its supplied gate on retry.
- [x] After failure, a missing gate blocks landing even after a correction commit.
- [x] Each blocked attempt preserves the target commit and task worktree.
- [x] Passing gates land the corrected commit and remove the task branch and worktree.
- [x] The unchanged target control still skips the supplied gate.
- [x] Landing guidance and the handoff record the new behaviour and both local suite results.
