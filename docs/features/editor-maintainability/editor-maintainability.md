---
type: feature
status: todo
summary: "Measure whether a generated editor stays understandable as Save moves and editing rules diverge."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T03:26:08Z
---

# Test generated code through the next edit

## Description

A good review score tells us little about the cost of changing generated code. Give a fresh session an existing implementation and one new request at a time. Judge the running behaviour, the diff and how easily a reader can locate the rule.

## Design

Start with a synthetic TSX editor and an observable save operation. Reuse the existing UI build case format. Keep follow-ups outside the initial prompt and working tree. Move Save to a toolbar, add a second editor, tighten validation for one editor, then add a shortcut.

Test the user-visible result at each step. Keep the same model and setup when comparing guidance revisions. Save the generated files and diffs locally. A sample solution verifies the tests but cannot prove anything about generation.

## Out of scope

Prescribing context or a store, grading file counts alone, changing real projects, paying for model runs or comparing different models.

## Acceptance criteria

- [ ] A clean checkout can run the editor checks locally after the documented setup.
- [ ] The checks detect invalid saves and writes to the wrong draft.
- [ ] An evaluation record traces each follow-up to tested behaviour and an actual diff.
- [ ] Hand check: Eric explains where validation lives and judges whether the code is easy to change.
