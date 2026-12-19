---
type: task
status: draft
feature: frontend-generation
scope: small
review: none
depends_on: [review-dialog-composition]
summary: "Check whether the next UI refactor makes edits predictable and tests distinct decisions before review."
created_at: 2026-12-19T02:52:36Z
updated_at: 2026-12-19T02:52:36Z
---

# Observe the next UI refactor

## Description

Use the next planned UI refactor in a fresh Codex session in the project. Give Kit the ordinary brief. Keep this checklist out of the prompt. Record the actual skills and project rules used, distinguishing confirmed reads from available files.

1. Save the proposal, first implementation and check results before review. Did [Refactor](../../../../plugins/kit/skills/refactor/SKILL.md#comparison) compare the same edit across the current caller and alternatives? Did the chosen sketch reach planning?
2. Show Eric the first caller before explaining it or showing review feedback. Ask which parts work together and where he would make a different, plausible edit. Compare his prediction with the source. Record which names helped and which files he had to open.
3. If several controls submit distinct decisions, inspect the first tests before prompting for coverage. In a disposable copy, make every choice send the first value. Run the same tests on unchanged and faulty code. Record which wrong submissions they catch. Mark the question open when the change has no such choices.
4. Record review repairs separately. Repeat the edit and applicable checks on the repaired version. Keep project names, code and traces in the project.

## Starting point

The [first trial](observe-frontend-change.md#observation) used `f36f155`. The [seven rounds](review-dialog-composition.md#confirmed-design-c) informed the video review example at `e555ae9`. A later edit folded that example into the [forwarding dialog](../../../../plugins/kit/references/frontend-engineering.md#let-each-file-explain-its-own-decisions). This revision includes the [independent request checks](../../../../plugins/kit/references/frontend-engineering.md#verify-the-interaction) added in `3295a42`.

**Codex refresh.** The local marketplace pointed at this checkout. After `codex plugin add kit@theroymind`, Codex listed Kit 1.0.0 as installed and enabled. The [nine guidance files](apply-composition-decisions.md#files) plus `skills/refactor/SKILL.md` matched the Git blobs at `e555ae9` in both the checkout and Codex cache. Claude Code and project copies were untouched.

**Offline checks.** Both [rule selection paths](../../../../plugins/kit/evals/sources/rule-selection/README.md) and all 24 [composer write and async tests](../../frontend-diagnostics/tasks/test-composer-async.md#run) passed. A temporary React and jsdom harness rendered the two example snippets with stand-in components. All three choices sent the expected value for B after switching from A. Selecting C during the save left the update on B. Independent checks caught both wrong values when all buttons sent Approve and caught an update redirected to C. One keypress called Report once with zero, one or two buttons. Disabling reporting removed the binding and hints. These checks exercised the sketch with simulated actions. Whether Kit generates those tests unprompted remains open.

## Files

- docs/features/frontend-generation/tasks/observe-ui-refactor.md
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [ ] Record the guidance version and whether the proposal and plan included the caller sketches and predicted edit.
- [ ] Compare Eric's prediction with the first implementation before explaining the design.
- [ ] Record which distinct writes the initial tests protect, or why the question remains open.
- [ ] Separate review repairs and their results from the initial evidence.
