---
type: task
status: todo
feature: frontend-model-comparison
scope: small
review: none
depends_on: [compare-generation-results]
summary: "Prepare an offline comparison plan and get a decision before any model runs."
created_at: 2026-12-18T03:26:47Z
updated_at: 2026-12-18T17:55:45Z
---

# Freeze the comparison and its budget

## Description

Use the generation comparison and [installation audit](../../kit-installation-audit/audit.md) to define comparable runs. Include a held-out example and account for judge costs. This plan needs Eric’s decision and no code review. Do not invoke the model runner.

## Files

- docs/frontend-quality-handoff.md
- plugins/kit/evals/results-summaries/

## Acceptance criteria

- [ ] The plan names the source revision, active rules, model identifiers, scaffold and run count.
- [ ] One comparison changes guidance with the same model.
- [ ] Another comparison changes only the model.
- [ ] The plan names a held-out domain and lists the evidence to collect.
- [ ] An offline check confirms the selected inputs exist without invoking the runner.
- [ ] Hand check: Eric approves the specific cases, models and spending limit before execution.
