---
type: task
status: completed
feature: frontend-generation
scope: small
review: none
depends_on: [refresh-codex-kit]
summary: "Observe one planned UI change before and after normal review."
created_at: 2026-12-18T23:16:14Z
updated_at: 2026-12-19T02:52:36Z
---

# Observe one real UI change

## Description

Use installed Kit for Eric’s next planned UI change in a fresh Codex session in the project. Keep the initial diff or commit there before Kit reviews it. The normal project review supplies the evidence. Add only a few anonymous lines here about the implementation and review.

## Files

- docs/features/frontend-generation/tasks/observe-frontend-change.md
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [x] The session distinguishes available skills and project rules from confirmed reads, with unknowns explicit.
- [x] The project retains the initial diff or commit and the results of its usual checks.
- [x] The review note records useful findings, rejected suggestions and actual repairs, including when there were none.
- [x] Project identifiers, source, diffs and private traces stay in the originating project.

## Observation

**Inputs.** The [nine installed files](refresh-codex-kit.md#verification) matched `f36f155`. The launch record confirms Codex with `gpt-6.2-sol` at medium effort. Workers reported reading the shared standard, their Kit roles, project instructions, review profile and local TypeScript and React rules. Individual reads were self-reported. The older React copy prescribed size thresholds. Project lint rejected a local data field as a text prop. Renaming it satisfied lint. The current Kit template accepted the original.

**Initial implementation.** The dialog exposed its actions and reused existing state and save rules. The predicted button move carried an unwanted margin. Reordering the local choices left the visible order unchanged. Both the initial and repaired commits passed 285 unit tests, 15 browser paths and project checks. Two settled captures matched the baseline at one viewport.

**Review.** Both suggested repairs landed. The caller gained control of order and alignment. Repeating both edits succeeded. No repair was rejected. A pre-existing identity mismatch can direct a write to an old item. It remains a project follow-up.

**Independent checks.** In scratch, sending the first choice for every button passed both suites. Three request checks caught both incorrect writes and passed on the real code. Removing one button left its shortcut active. Moving the binding into the button also changed behaviour for an invalid input normally rejected on import. Eric later chose [one registration for the interaction](review-dialog-composition.md#round-5-shortcut-ownership).

**Interpretation.** Review improved two concrete edits. The brief explicitly asked for easier rearrangement, and the project already had useful boundaries. This run cannot establish a generation advantage. Eric completed the [guided reading](review-dialog-composition.md#confirmed-design-c) and confirmed the preferred composition separately from the observed results.

**Kit follow-up.** After the run, `3295a42` added [distinct write checks](../../../../plugins/kit/references/frontend-engineering.md#verify-the-interaction) and [shortcut removal checks](../../../../plugins/kit/references/frontend-engineering.md#start-with-explicit-behaviour). The [web review](../../../../plugins/kit/skills/review/references/web-frontend.md#correct) points to both. The [later Codex refresh](observe-ui-refactor.md#starting-point) included both changes and left the project untouched.
