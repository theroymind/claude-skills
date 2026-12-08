---
type: task
status: completed
feature: split-feature-and-implement-into-stages
scope: large
review: pending
depends_on: []
summary: orchestrate takes the batch loop, modes and dispatch; implement builds one task in session; both read one landing reference.
created_at: 2026-12-08T18:22:24Z
updated_at: 2026-12-08T18:22:24Z
---

# Split implement into orchestrate and implement

## Description

Move the batch loop of `implement` into a new `orchestrate` skill with its modes, dispatch rules and scripts. `implement` becomes one task built in session with `build`. Both read one reference for worktree, land, gate and trailer rules, so those rules have one home. Review: ordering logic moves between files.

## Files

- plugins/kit/skills/orchestrate/SKILL.md
- plugins/kit/skills/orchestrate/dispatch.md
- plugins/kit/skills/orchestrate/await.sh
- plugins/kit/skills/implement/SKILL.md
- plugins/kit/references/landing.md
- plugins/kit/agents/implementor.md

## Acceptance criteria

- [x] `orchestrate` holds the pick, build, verify, commit, report and approve steps.
- [x] `orchestrate` holds Modes, and `dispatch.md` and `await.sh` sit in its folder.
- [x] `implement` builds one named task in session and dispatches no agent.
- [x] `references/landing.md` holds Worktrees, Gates and the fork, land and trailer columns of Delivery.
- [x] `land.sh` runs from the path `landing.md` names, for both skills.
- [x] `implementor.md` names `orchestrate` as its dispatcher.
