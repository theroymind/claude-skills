---
type: task
status: in_progress
feature: frontend-guidance
scope: small
review: none
depends_on: []
summary: "Compare concrete alternatives before changing the instructions."
created_at: 2026-12-18T03:25:01Z
updated_at: 2026-12-18T03:53:48Z
---

# Decide the composition examples with Eric

## Description

Show the current guidance beside short pairs of examples drawn from the standard. Explain which future edit each alternative makes easier. Record Eric’s verdict and its scope with the example. This is a design conversation, so no code review is due.

## Discussion

**Open — wrappers and encapsulation.** The [standard](../../../../plugins/kit/references/frontend-engineering.md#let-each-file-explain-its-own-decisions) keeps the action list visible in the dialog and groups the recipient, note and formatting controls when they obscure it. The [TSX wrapper ban](../../../../plugins/kit/rules/tsx.md#components) and [review repair for configured components](../../../../plugins/kit/skills/review/references/composed.md) can push a reader to inline both groups.

The question for Eric is whether a component that only assembles existing parts can earn its place on readability alone, even with one caller and no new state. Try adding a formatting option, then removing Save Draft. Which file should change for each edit? No new verdict recorded yet.

Next discuss prop forwarding, named slots, shared state and extraction, one at a time.

## Files

- plugins/kit/references/frontend-engineering.md
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [ ] The forwarding dialog contrasts a useful composer extraction with a wrapper that hides available actions.
- [ ] The Save examples contrast direct wiring with shared controls and isolated drafts.
- [ ] The content examples distinguish caller choices from fixed presentation, including named slots.
- [ ] Hand check: Eric selects or revises each proposed decision before skill edits begin.
- [ ] The standard records each confirmed decision with its counterexample.
