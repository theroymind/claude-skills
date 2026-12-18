---
type: feature
status: todo
summary: "A task that failed verification needs a passing gate before it can land."
created_at: 2026-12-18T03:25:01Z
updated_at: 2026-12-18T03:25:01Z
---

# Keep failed gates blocking on retry

## Description

A successful rebase moves the fork point even when the next command fails. The current landing script then accepts the rejected commit on retry. Keep the fast path for work the implementor already verified on an unchanged target.

## Design

Start from the four failures reproduced in `2d37c13`. Make each retry fail in the test before fixing the script. Use disposable Git repositories and the existing project command. Keep Git coordination portable across projects.

A small marker in the task’s private Git metadata can record outstanding verification. A new commit or another rebase must not clear it. Only a passing gate satisfies the outstanding check. Keep trusting the caller to choose the project command.

## Out of scope

Requiring gates where none were supplied initially, authenticating commands, changing Stack delivery, installing hooks, changing downstream projects or running paid evaluations.

## Acceptance criteria

- [ ] Each failed gate still blocks an unchanged retry with the same command.
- [ ] Omitting the command after failure leaves the target unchanged.
- [ ] A corrected task lands after its gates pass.
- [ ] Verified work on an unchanged target skips the extra run.
