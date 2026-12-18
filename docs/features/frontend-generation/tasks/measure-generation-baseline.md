---
type: task
status: todo
feature: frontend-generation
scope: medium
review: pending
depends_on: [freeze-generation-comparison]
summary: "Compare current kit with no kit in Vue, then React, before editing guidance."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:48:30Z
---

# Record the generation baseline

## Description

Compare current kit with no kit using matching saved outputs or unpaid sessions under the frozen plan. Give each initial implementation to a fresh maintainer before optional review. Keep traces and follow-up diffs private until the repeat finishes. Review the comparison because a repair can hide a generation failure.

## Files

- plugins/kit/evals/results-summaries/frontend-generation/
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [ ] The record includes both baseline conditions in Vue first, then React.
- [ ] Each result records active instructions, executed checks, cost and all four assessment dimensions.
- [ ] The original implementation remains available separately from any review fixes.
- [ ] Each maintainer predicts the rule’s owner and affected callers before editing.
- [ ] Each follow-up links its diff to test results for changed and unaffected behaviour.
- [ ] The report separates editor rehearsal results from the unfamiliar case.
- [ ] Missing or mismatched runs leave the baseline incomplete.
