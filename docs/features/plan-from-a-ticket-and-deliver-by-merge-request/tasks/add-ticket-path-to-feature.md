---
type: task
status: completed
feature: plan-from-a-ticket-and-deliver-by-merge-request
scope: medium
review: none
depends_on: []
summary: feature skips the intent questions for an outside ticket with criteria and still talks through approach and shipping.
created_at: 2026-12-08T02:33:37Z
updated_at: 2026-12-08T02:33:37Z
---

# Add ticket path to feature

## Description

Add a ticket path to `feature` for an outside ticket that already has acceptance criteria. The ticket settles intent, so the path skips Align and the intent questions. Talk it through still covers approach, architecture and how the work ships. No review: prose in two files.

## Files

- plugins/kit/skills/feature/SKILL.md
- plugins/kit/references/tix.md

## Acceptance criteria

- [x] Step 1 defines the ticket path: an outside ticket with acceptance criteria.
- [x] On the ticket path, step 2 is skipped.
- [x] On the ticket path, step 3 covers approach, types, modules, boundaries and variants.
- [x] When the project delivers by request, step 3 asks one choice: one request or a stack.
- [x] Notes defines the ticket's feature note: ticket title, external ref, ticket criteria.
- [x] The description of that note holds how it works and each decision made.
- [x] For a stack, each task is one request with at most one dependency.
