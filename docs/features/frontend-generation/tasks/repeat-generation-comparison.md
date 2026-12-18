---
type: task
status: todo
feature: frontend-generation
scope: medium
review: pending
depends_on: [scope-react-guidance]
summary: "Replay the frozen cases with fresh maintainers and preserve the initial results."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:48:30Z
---

# Repeat with shorter guidance

## Description

Repeat the baseline protocol with only the guidance revision changed. Use matching saved outputs or unpaid sessions and keep raw traces private. Review the run records because different inputs or review fixes can invalidate a comparison.

## Files

- plugins/kit/evals/results-summaries/frontend-generation/

## Acceptance criteria

- [ ] Each repeat matches its baseline inputs except for the recorded guidance revision.
- [ ] Each run distinguishes confirmed instruction reads from available copies.
- [ ] The report separates original results from optional review fixes.
- [ ] Fresh maintainers predict the rule’s owner before receiving any expected answer.
- [ ] Each follow-up records the actual diff and all behaviour results.
- [ ] Missing or mismatched runs remain visible and cannot count as passing evidence.
- [ ] Repeat results identify each condition, input revision, cost and commands run.
