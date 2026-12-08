---
type: task
status: completed
feature: split-feature-and-implement-into-stages
scope: medium
review: none
depends_on: [add-align-and-spec-skills]
summary: breakdown turns a feature doc into tasks with two new slicing rules, and feature is deleted.
created_at: 2026-12-08T18:22:24Z
updated_at: 2026-12-08T18:22:24Z
---

# Add breakdown and remove feature

## Description

Add `breakdown` with the slicing, sizing and task wording rules of `feature`, then delete `feature`. `breakdown` reads a feature doc as its only contract, so it runs in a fresh session too. The stack question moves here from the talk-through. No review: prose moved between files.

## Files

- plugins/kit/skills/breakdown/SKILL.md
- plugins/kit/skills/feature/SKILL.md
- plugins/kit/skills/handcheck/SKILL.md
- plugins/kit/skills/refactor/SKILL.md
- plugins/kit/skills/pitch/SKILL.md

## Acceptance criteria

- [x] `breakdown` holds Slicing, Task sizing and the task rules of Notes.
- [x] Slicing has a rule that puts prefactoring first.
- [x] Slicing has a rule for a wide refactor: expand, migrate in batches, contract.
- [x] `breakdown` maps one task per sub-issue when the feature's ticket has sub-issues.
- [x] `breakdown` asks one request or a stack when the project delivers by request.
- [x] `skills/feature/` is deleted.
- [x] `handcheck` and `refactor` name `breakdown` or `align` where they named `feature`.
- [x] `pitch` skips its research step when it runs after `align`.
