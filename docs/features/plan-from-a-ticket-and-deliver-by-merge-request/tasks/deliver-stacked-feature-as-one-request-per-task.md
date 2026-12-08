---
type: task
status: completed
feature: plan-from-a-ticket-and-deliver-by-merge-request
scope: medium
review: pending
depends_on: [add-delivery-section-to-implement]
summary: A stacked feature gives each task its own branch and request, each targeting the task it depends on.
created_at: 2026-12-08T02:33:37Z
updated_at: 2026-12-08T02:33:37Z
---

# Deliver stacked feature as one request per task

## Description

Add the Stack row to Delivery for a feature planned as a stack. Each task keeps its own branch, forked from its dependency's branch, and that branch becomes its request. A fix on a lower branch moves every branch above it, so `implement` rebases those before it pushes. Review is due: branch order carries edge cases.

## Files

- plugins/kit/skills/implement/SKILL.md
- plugins/kit/references/tix.md

## Acceptance criteria

- [x] The Delivery table has a Stack row.
- [x] A stacked task's worktree forks from its dependency's branch, else from the session's branch.
- [x] A stacked task's branch name starts with the session's branch name, unless `CLAUDE.md` names a pattern.
- [x] A stacked task is committed on its own branch and is never landed with `land.sh`.
- [x] After a fix on one branch, `implement` rebases each branch above it and runs the gates.
- [x] `implement` opens one request per task, bottom first, each targeting its dependency's branch.
- [x] `implement` records each request's URL on its task.
