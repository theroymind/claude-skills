---
type: feature
status: completed
summary: "Use one set of decisions about ownership, composition and readability across frontend skills."
created_at: 2026-12-18T03:25:01Z
updated_at: 2026-12-18T04:26:11Z
---

# Align UI generation and review

## Description

A developer moving Save should be able to find its validation and see which files need to change. Generation and review should give the same advice about that edit.

## Design

The [frontend engineering standard](../../../plugins/kit/references/frontend-engineering.md) records the [five decisions Eric confirmed](tasks/settle-composition-examples.md#discussion). Framework syntax belongs in language rules and project exceptions in project profiles.

The [alignment task](tasks/align-ui-and-review.md#verification) applied those decisions to generation and review. The [walkthrough](../../frontend-quality-handoff.md#generation-and-review-walkthrough) checks each proposed repair against the next change. The [lint audit](../../frontend-quality-handoff.md#composition-lint-audit) records where the template still needs a reviewer’s judgment.

## Out of scope

A mandatory state library, a universal prop count, a new Vue rule set, changes to installed skills or any paid evaluation.

## Acceptance criteria

- [x] The same Save and forwarding examples receive consistent advice during generation and review.
- [x] An accepted example and a counterexample explain each disputed rule.
- [x] Hand check: Eric confirms the choices for extraction, shared state and caller-supplied content.
