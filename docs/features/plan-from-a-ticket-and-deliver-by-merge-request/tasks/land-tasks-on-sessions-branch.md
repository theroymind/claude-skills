---
type: task
status: completed
feature: plan-from-a-ticket-and-deliver-by-merge-request
scope: small
review: none
depends_on: []
summary: land.sh fast-forwards the branch of the tree it is called from, not the repo's first worktree.
created_at: 2026-12-08T02:33:37Z
updated_at: 2026-12-08T02:33:37Z
---

# Land tasks on session's branch

## Description

Make `land.sh` fast-forward the branch of the tree it is called from. Today it takes the repo's first worktree, which is the wrong branch when the session runs in a ticket worktree. Task worktrees stay under the first worktree's `.claude/worktrees/`. No review: one short script.

## Files

- plugins/kit/skills/implement/land.sh
- plugins/kit/skills/implement/SKILL.md

## Acceptance criteria

- [x] Called from a linked worktree on branch B, `land.sh` fast-forwards B.
- [x] Called from the first worktree, `land.sh` fast-forwards that worktree's branch, as before.
- [x] `land.sh` finds the task worktree under the first worktree's `.claude/worktrees/` from either tree.
- [x] `land.sh` fails with a message when the calling tree is not on a branch.
- [x] The Worktrees section of `implement` says tasks land on the session's branch.
