---
type: task
status: todo
feature: landing-retries
scope: medium
review: pending
depends_on: []
summary: "Replace the bypass reproduction with a regression test and fix the landing script."
created_at: 2026-12-18T03:25:01Z
updated_at: 2026-12-18T03:25:01Z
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

## Acceptance criteria

- [ ] The new retry assertions fail against the original script in disposable repositories.
- [ ] Each of the four failing fixtures reruns its supplied gate on retry.
- [ ] After failure, a missing gate blocks landing even after a correction commit.
- [ ] Each blocked attempt preserves the target commit and task worktree.
- [ ] Passing gates land the corrected commit and remove the task branch and worktree.
- [ ] The unchanged target control still skips the supplied gate.
- [ ] Landing guidance and the handoff record the new behaviour and both local suite results.
