---
type: feature
status: todo
summary: "Separate the effect of kit guidance from model differences, cost and installation drift."
created_at: 2026-12-18T03:26:47Z
updated_at: 2026-12-18T17:55:45Z
---

# Compare models on the same frontend changes

## Description

Use the generation comparison’s cases and a fresh domain to test whether the results transfer. Compare guidance revisions with one model first. Then hold the guidance fixed while changing the model.

## Design

Use the generation comparison and the installation audit to freeze the inputs, tools, evaluation criteria and budget. Keep one case outside the examples used to tune instructions. Check executable behaviour, the resulting diffs and reader feedback independently.

Prepare and validate the run plan offline. A plan is never permission to spend. Any paid agent or judge run needs a separate explicit decision on the exact cases and cost ceiling. Leave the comparison open while evidence is missing.

## Out of scope

An unrestricted evaluation run, paid calls under the current request, private project inputs, public results or choosing a default model from one example.

## Acceptance criteria

- [ ] The protocol fixes the inputs and changes one factor at a time.
- [ ] The comparison includes a domain held out from tuning.
- [ ] The report distinguishes behaviour, maintainability, reviewer accuracy and cost.
- [ ] Missing or inconclusive runs are visible.
