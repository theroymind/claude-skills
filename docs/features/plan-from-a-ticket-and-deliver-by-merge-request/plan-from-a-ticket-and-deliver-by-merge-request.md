---
type: feature
status: in_progress
summary: feature plans from an outside ticket without the intent questions, and implement delivers direct, by one merge request or by a stack.
created_at: 2026-12-08T02:33:37Z
updated_at: 2026-12-08T02:33:37Z
---

# Plan from a ticket and deliver by merge request

## Description

At work the Linear ticket already says who, why and what done looks like, and the team merges through GitLab. With this, `feature` takes a ticket that has criteria and skips the intent questions. It still talks through the approach, the types and modules, and how the work ships: one request or a stack. The feature note holds the ticket's title, external ref and criteria, and its description holds how it works and what was decided.

`implement` gets a Delivery section, chosen by a line in the project's `CLAUDE.md`. Direct is today's behaviour. Request lands tasks on the session's branch, trails commits with the ticket id, pushes, opens one request and never merges. Stack gives each task its own branch and request, each targeting the task it depends on. The feature is finished once the forge says every request merged, which the next `implement` run checks.

| Variant | Task lands on | Trailer | After feature review | Finished when |
|---|---|---|---|---|
| Direct (default) | session's branch | tix ref | push when `CLAUDE.md` says | hand checks closed |
| Request | session's branch | feature's external id | push, open one request, never merge | request merged |
| Stack | its own branch, forked from its dependency's branch | feature's external id | push each branch, open requests bottom first, never merge | every request merged |

The table is data that the steps read, with no second set of steps. Notes are deleted at finish, and that deletion is committed only when git tracks them. Out of scope: writing to Linear (sub-issues included), a Linear backend for tix, making the ticket branch, and `commit`'s rebase onto the default branch.

## Acceptance criteria

- [ ] Hand check: At work, `/kit:align <Linear URL>` asks about approach and architecture, and never who it is for or why.
- [ ] Hand check: At work, `/kit:orchestrate` on a one-request feature ends with one open GitLab merge request, unmerged.
- [ ] Hand check: At work, a stacked feature ends with one request per task, each targeting the one below.
- [ ] Hand check: Each commit in those requests carries `Ticket: <Linear id>`.
- [ ] Hand check: In mining-game, `/kit:orchestrate` still lands on `master` and pushes.
