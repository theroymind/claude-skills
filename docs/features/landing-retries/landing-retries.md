---
type: feature
status: completed
summary: "A task that failed verification needs a passing gate before it can land."
created_at: 2026-12-18T03:25:01Z
updated_at: 2026-12-18T03:51:17Z
---

# Keep failed gates blocking on retry

## Description

A successful rebase moves the fork point even when the next command fails. Previously this let a retry land the rejected commit. Keep outstanding verification separate from Git ancestry so already verified work on an unchanged target can still land without an extra run.

## Design

[land.sh](../../../plugins/kit/scripts/land.sh) marks verification pending in the task’s private Git directory before rebasing with a supplied command. The marker survives commits and rebases, stays out of the working tree and leaves other tasks independent. A passing gate clears it before the fast-forward. The caller still chooses the command.

The [regression tests](../../../plugins/kit/scripts/frontend-enforcement.test.mjs) cover the four failures from `2d37c13` and the case where a sibling task lands between retries. See the [verification record](../../frontend-quality-handoff.md#landing-retry-results).

## Out of scope

Requiring gates where none were supplied initially, authenticating commands, changing Stack delivery, installing hooks, changing downstream projects or running paid evaluations.

## Acceptance criteria

- [x] Each failed gate still blocks an unchanged retry with the same command.
- [x] Omitting the command after failure leaves the target unchanged.
- [x] A corrected task lands after its gates pass.
- [x] Verified work on an unchanged target skips the extra run.
