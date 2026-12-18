---
type: task
status: todo
feature: frontend-model-comparison
scope: medium
review: pending
depends_on: [plan-model-comparison]
summary: "Evaluate the same changes across models and explain the limits of the evidence."
created_at: 2026-12-18T03:26:47Z
updated_at: 2026-12-18T03:26:47Z
---

# Compare results under the agreed conditions

## Description

Use saved outputs or runs expressly authorized for the agreed plan. The current request authorizes no paid calls. Keep raw traces private. Review the comparison because missing runs and different tool versions can distort the conclusion.

## Files

- plugins/kit/evals/results-summaries/
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [ ] Each result records the model, active kit revision, run count and cost.
- [ ] The report separates guidance changes from model changes.
- [ ] Behavioural results cite executable tests on generated files.
- [ ] Readability judgments cite the relevant follow-up diffs.
- [ ] Review accuracy includes both missed problems and incorrect findings.
- [ ] Held-out results appear separately from cases used for tuning.
- [ ] The report names missing observations and limits each conclusion to the evidence.
