---
type: task
status: done
feature: upstream-tracker
scope: small
review: none
depends_on: []
summary: feature and implement commit notes and ticks only when git tracks them.
created_at: 2026-12-08T17:51:47Z
updated_at: 2026-12-08T17:51:47Z
---

# Commit notes only when git tracks them

## Description

`feature` step 8 and `implement` step 4 commit notes without a condition. Make both follow the rule `artifacts.md` already states: write notes in an ignored folder and never stage them. A private vault at work then causes no failed commit. No review: three sentences of prose.

## Files

- plugins/kit/skills/feature/SKILL.md
- plugins/kit/skills/implement/SKILL.md

## Acceptance criteria

- [x] Step 8 of `feature` commits notes only when git tracks them.
- [x] Done when of `feature` passes with notes that git ignores.
- [x] Step 4 of `implement` commits ticks only when git tracks the notes.
