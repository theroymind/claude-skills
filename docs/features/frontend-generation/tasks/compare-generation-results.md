---
type: task
status: todo
feature: frontend-generation
scope: medium
review: pending
depends_on: [repeat-generation-comparison]
summary: "Compare predictions, repairs and regressions across all three conditions."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:48:30Z
---

# Decide which guidance helps

## Description

Compare the three conditions within each framework using the frozen rubric. Prepare anonymized working examples for Eric’s feature hand check. Review the conclusions because a difference in style alone cannot establish easier maintenance.

## Files

- plugins/kit/evals/results-summaries/frontend-generation/
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [ ] Each framework has separate results for correctness, design, changeability and workflow compliance.
- [ ] Each prediction is checked against the actual owner and follow-up diff.
- [ ] The comparison identifies unrelated interface changes, duplicated rules and unnecessary abstractions.
- [ ] Each regression, repair or scan finding that affected a decision links to its evidence.
- [ ] The report identifies improvements that appeared only after review.
- [ ] Eric can compare anonymous working examples without seeing which condition produced them.
- [ ] Recommendations distinguish guidance to keep, revise or drop from inconclusive results.
