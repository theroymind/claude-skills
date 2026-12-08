---
type: task
status: completed
feature: plan-from-a-ticket-and-deliver-by-merge-request
scope: medium
review: pending
depends_on: [land-tasks-on-sessions-branch]
summary: implement reads trailer, push and request rules from one Delivery table, with Direct and Request rows.
created_at: 2026-12-08T02:33:37Z
updated_at: 2026-12-08T02:33:37Z
---

# Add Delivery section to implement

## Description

Add a `## Delivery` section to `implement` holding the variants table, with Direct as the default. Steps 4 and 7 read trailer and push rules from it. Request delivery opens one request per feature and never merges. Review is due: it changes the flow every project runs.

## Files

- plugins/kit/skills/implement/SKILL.md
- plugins/kit/references/tix.md

## Acceptance criteria

- [x] `implement` has a `## Delivery` section with one table, with rows Direct and Request.
- [x] Delivery is Direct when `CLAUDE.md` names none.
- [x] With Request, each task commit carries `Ticket:` with the feature's external id.
- [x] With Request, `implement` pushes the branch after the feature review and opens one request.
- [x] `implement` opens the request with the command `CLAUDE.md` names, else the forge's CLI.
- [x] With Request, `implement` asks a choice when the session's branch is the default branch.
- [x] `implement` records the request's URL on the feature, with the verb listed in `tix.md`.
