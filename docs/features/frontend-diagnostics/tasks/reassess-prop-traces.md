---
type: task
status: in_progress
feature: frontend-diagnostics
scope: medium
review: none
depends_on: [group-prop-routes]
summary: "Measure reviewer value against 6b969b1 and seek a separate integration decision."
created_at: 2026-12-18T05:40:30Z
updated_at: 2026-12-18T06:07:43Z
---

# Judge the revised evidence

## Acceptance criteria

- [x] Compare both trees on the full project, ThreadPanel and Sidebar against `6b969b1`. Measure output volume, incomplete coverage and repeated wall times separately.
- [x] Account for useful decisions, false positives and misses on the original sample and synthetic counterexamples. Check clean direct wiring.
- [x] Record limitations, runnable checks and a recommendation for build and review.
- [ ] Hand check: Eric judges whether the revised evidence warrants routine integration.

## Verification

[Comparison and runnable controls](../../../../plugins/kit/evals/results-summaries/revised-prop-traces.md) compare `af1953e` to `6b969b1`. The ten original source paths survived. The independent examples retained five of six expected destinations, missing the conditional object spread. Both native Close handlers and the two mute sites have source evidence. Direct wiring stayed clean.

Both independent reviews identified real defects. The original cases passed when independently repeated against the repairs. [Override regressions](resolve-prop-spreads.md#independent-review) and [guard sampling](group-prop-routes.md#independent-review) passed. Repeated full and filtered results were byte stable. No composer hit the traversal cap. [Final verification](../../../frontend-quality-handoff.md#review-and-verification) excludes worktree tests.

## Decision pending

Inspect the four consumers with `node plugins/kit/scripts/trace-props.mjs --review "$scratch/after/tsconfig.json" src/thread/ThreadPanel.tsx` after [setup](../comparison.md#reproduce-the-composer-measurements). Keep standalone use for targeted investigation, add a routine advisory step, revise further or retire. Recommend standalone use. The previous decision to revise did not authorize integration.
