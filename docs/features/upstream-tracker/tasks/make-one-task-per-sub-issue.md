---
type: task
status: done
feature: upstream-tracker
scope: medium
review: none
depends_on: [add-upstream-verbs-and-call-them-from-implement]
summary: For a ticket with sub-issues, feature makes one task per sub-issue, each with its own external ref and trailer.
created_at: 2026-12-08T17:51:47Z
updated_at: 2026-12-08T17:51:47Z
---

# Make one task per sub-issue

## Description

Extend Ticket path in `feature`. When the ticket has sub-issues, step 5 makes one task per sub-issue and does not slice again. Each task holds its sub-issue's id and URL, and its commits carry that id as trailer. The team already split the work, so the tasks must match their split. No review: prose in three files.

## Files

- plugins/kit/skills/feature/SKILL.md
- plugins/kit/references/tix.md
- plugins/kit/skills/implement/SKILL.md

## Acceptance criteria

- [x] Ticket path reads the ticket's sub-issues with the read ticket verb.
- [x] For a ticket with sub-issues, step 5 makes one task per sub-issue.
- [x] Each such task holds its sub-issue's id and URL as external ref.
- [x] A sub-issue's blocked-by relation becomes a dependency between the two tasks.
- [x] The draft task row in `tix.md` carries `--external-id` and `--external-url`.
- [x] The Delivery table uses the task's external id as trailer when the task has one.
- [x] `implement` sets started for a task that has its own external id.
