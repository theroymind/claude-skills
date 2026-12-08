---
type: task
status: done
feature: upstream-tracker
scope: medium
review: pending
depends_on: []
summary: upstream.md maps upstream verbs to linear commands, and implement sets started, links the request and sets in review.
created_at: 2026-12-08T17:51:47Z
updated_at: 2026-12-08T17:51:47Z
---

# Add upstream verbs and call them from implement

## Description

Add `references/upstream.md` with one table of verbs and their `linear` commands. `implement` calls set started at step 1 and, in `delivery.md`, link request and set in review after it opens a request. State names come from `states` in `.tix/tracker-config.json`, because each Linear team names its states. Review is due: these are the first writes kit makes outside the repo.

## Files

- plugins/kit/references/upstream.md
- plugins/kit/skills/implement/SKILL.md
- plugins/kit/skills/implement/delivery.md
- plugins/kit/skills/tracker-snapshot/SKILL.md

## Acceptance criteria

- [x] `upstream.md` maps read ticket to `linear issue view ID --with relations,children --json`.
- [x] `upstream.md` maps set started and set in review to `linear issue edit ID --state S`.
- [x] `upstream.md` maps link request to `linear issue edit ID --link URL`.
- [x] `upstream.md` says each verb is skipped for a note with no external id.
- [x] `upstream.md` holds no verb that posts a comment.
- [x] Step 1 of `implement` sets started for each feature it starts.
- [x] `delivery.md` links the request and sets in review after it opens a request.
