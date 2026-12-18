---
type: task
status: completed
feature: frontend-guidance
scope: small
review: none
depends_on: []
summary: "Compare concrete alternatives before changing the instructions."
created_at: 2026-12-18T03:25:01Z
updated_at: 2026-12-18T04:13:13Z
---

# Decide the composition examples with Eric

## Description

Show the current guidance beside short pairs of examples drawn from the standard. Explain which future edit each alternative makes easier. Record Eric’s verdict and its scope with the example. This is a design conversation, so no code review is due.

## Discussion

**1. Confirmed — wrappers and encapsulation.** Eric agreed that readability alone can justify a meaningful composition, even with one caller and no new state or behaviour. Keep [`ForwardMessageComposer`](../../../../plugins/kit/references/frontend-engineering.md#let-each-file-explain-its-own-decisions) so formatting changes stay together. Keep the action list visible in the dialog so removing Save Draft is a local edit. A wrapper such as `ForwardMessageDialogActions` would hide that choice. Apply this principle across frameworks when aligning generation and review.

**2. Confirmed — prop forwarding.** Eric agreed to [judge forwarding by responsibility](../../../../plugins/kit/references/frontend-engineering.md#judge-forwarding-by-responsibility) across frameworks. Keep `onClose` on [`ThreadPanel`](../../../../plugins/kit/evals/sources/composer/after/src/thread/ThreadPanel.tsx) even though it delegates the button. Move the use of `currentUserId` for edit eligibility to the owner of message editing. Path length can guide inspection. Replace the [three-component threshold](../../../../plugins/kit/rules/tsx.md#where-state-lives) when aligning the skills.

**3. Confirmed — named slots and compound components.** Eric prefers [explicit compound parts](../../../../plugins/kit/references/frontend-engineering.md#compose-dialog-regions-explicitly) even for a fixed dialog layout. Keep `DialogFooter` and its actions visible at the call site. When aligning the [UI skill](../../../../plugins/kit/skills/ui/SKILL.md#composition) and [TSX rules](../../../../plugins/kit/rules/tsx.md#components), account for the [template lint rule](../../../../plugins/kit/templates/oxlint/kit-lint/no-content-props.mjs) that flags a TSX `footer: ReactNode` prop by default.

**4. Confirmed — direct wiring and shared state.** Eric agreed to keep a button and a keyboard shortcut wired to the same local [Save action](../../../../plugins/kit/references/frontend-engineering.md#start-with-explicit-behaviour). Independently placed controls can [share the nearest draft](../../../../plugins/kit/references/frontend-engineering.md#share-a-draft-across-independently-placed-parts) through a provider scoped to one editor. Structural composition alone needs no provider.

**5. Confirmed — extraction and human readability.** Eric agreed to [keep headings and plain cells together](../../../../plugins/kit/references/frontend-engineering.md#keep-related-changes-easy-to-see) so reordering a column stays local. Extract `EditableDocumentTitle` when it owns focus, validation and cancellation. Treat size, repetition and nesting as clues. Keep one component per file in TSX once a component earns its place.

## Files

- plugins/kit/references/frontend-engineering.md
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [x] The forwarding dialog contrasts a useful composer extraction with a wrapper that hides available actions.
- [x] The Save examples contrast direct wiring with shared controls and isolated drafts.
- [x] The content examples distinguish caller choices from fixed presentation, including named slots.
- [x] Hand check: Eric selects or revises each proposed decision before skill edits begin.
- [x] The standard records each confirmed decision with its counterexample.
