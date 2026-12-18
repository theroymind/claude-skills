---
type: feature
status: in_progress
summary: "Use one set of decisions about ownership, composition and readability across frontend skills."
created_at: 2026-12-18T03:25:01Z
updated_at: 2026-12-18T04:13:13Z
---

# Align UI generation and review

## Description

A developer moving Save should be able to tell where validation lives and which files need to change. Today the UI skill, TSX rules and composition review can give different advice about that same edit.

## Design

Use the [frontend engineering standard](../../../plugins/kit/references/frontend-engineering.md) as the source of design decisions. Show Eric paired examples before changing the instructions. Keep framework syntax in language rules and project exceptions in project profiles.

Walk each example twice. First write the API the UI skill suggests. Then apply the review guidance to it. Check the proposed repair against the same standard. Record what still needs judgment.

## Out of scope

A mandatory state library, a universal prop count, a new Vue rule set, changes to installed skills or any paid evaluation.

## Acceptance criteria

- [ ] The same Save and forwarding examples receive consistent advice during generation and review.
- [ ] An accepted example and a counterexample explain each disputed rule.
- [x] Hand check: Eric confirms the choices for extraction, shared state and caller-supplied content.
