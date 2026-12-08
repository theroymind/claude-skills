---
type: feature
status: in_progress
summary: Kit treats Linear as an upstream joined by external id: implement moves the issue's state and links its request, and feature makes one task per sub-issue.
created_at: 2026-12-08T17:51:47Z
updated_at: 2026-12-08T17:51:47Z
---

# Upstream tracker

## Description

At work the Linear issue is the team's record and tix notes are your private plan for it. With this, kit treats Linear as an upstream joined by `external_id`. One file, `references/upstream.md`, maps upstream verbs to the `linear` CLI, and every verb is skipped for a note with no external id, so hobby repos never call it.

`implement` moves the issue to In Progress when its first task starts and to In Review at delivery, and attaches the merge request URL. It posts no comments. The provider and the team's state names come from `.tix/tracker-config.json`, which the Herdr panel already reads. When the ticket has sub-issues, `feature` makes one task per sub-issue, each with its own external ref, trailer and state moves. Notes are committed only when git tracks them.

The private vault itself is the `private-vault` feature in `go-tix`. Out of scope: a Linear backend for tix, creating Linear issues, comments, and providers other than Linear.

## Acceptance criteria

- [ ] Hand check: At work, `/kit:implement` moves the Linear issue to In Progress at start and to In Review at delivery.
- [ ] Hand check: At work, the merge request URL shows as a link on the Linear issue.
- [ ] Hand check: At work, `/kit:feature <Linear URL>` on an issue with sub-issues drafts one task per sub-issue.
- [ ] Hand check: At work, `/kit:feature` and `/kit:implement` make no commit that holds a note.
- [ ] Hand check: In mining-game, `/kit:implement` runs no `linear` command.
