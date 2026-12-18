---
type: task
status: todo
feature: frontend-generation
scope: medium
review: pending
depends_on: [freeze-generation-comparison]
summary: "Run no kit, current kit and revised guidance together, React first, with fresh maintainers."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:55:45Z
---

# Run the three conditions in one batch

## Description

Run all three conditions under the frozen plan in one batch, so a model change between runs cannot explain a difference. Use matching saved outputs or unpaid sessions, React first, then Vue. Give each initial implementation to a fresh maintainer before optional review. Review the run records because a repair or a mismatched input can invalidate the comparison.

## Files

- plugins/kit/evals/results-summaries/frontend-generation/
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [ ] The record includes all three conditions in React, then in Vue.
- [ ] Each run matches the frozen inputs except for its recorded kit condition.
- [ ] Each result records confirmed instruction reads, executed checks, cost and all four assessment dimensions.
- [ ] The original implementation remains available separately from any review fixes.
- [ ] Each maintainer predicts the rule’s owner and affected callers before editing.
- [ ] Each follow-up links its diff to test results for changed and unaffected behaviour.
- [ ] Missing or mismatched runs stay visible and leave that framework’s result incomplete.
