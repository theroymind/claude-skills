---
type: task
status: todo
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

- [ ] `implement` has a `## Delivery` section with one table, with rows Direct and Request.
- [ ] Delivery is Direct when `CLAUDE.md` names none.
- [ ] With Request, each task commit carries `Ticket:` with the feature's external id.
- [ ] With Request, `implement` pushes the branch after the feature review and opens one request.
- [ ] `implement` opens the request with the command `CLAUDE.md` names, else the forge's CLI.
- [ ] With Request, `implement` asks a choice when the session's branch is the default branch.
- [ ] `implement` records the request's URL on the feature, with the verb listed in `tix.md`.
