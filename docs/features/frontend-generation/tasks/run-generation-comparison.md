---
type: task
status: draft
feature: frontend-generation
scope: medium
review: pending
depends_on: [freeze-generation-comparison]
summary: "Run no kit, current kit and revised guidance together, React first, with fresh maintainers."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T23:16:51Z
---

# Run the three conditions in one batch

## Description

Keep runs [deferred](../composition-benchmark.md#when-to-resume) until the protocol is frozen. If resumed, use matching saved outputs or unpaid sessions, React first, then Vue. Give each fresh maintainer only the specified snapshot and current change. Review the run records because a repair or a mismatched input can invalidate the comparison.

## Files

- plugins/kit/evals/results-summaries/frontend-generation/
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [ ] All three conditions match the frozen inputs except for their assigned guidance, first in React, then in Vue.
- [ ] Live isolation checks pass for every condition before collection, including the condition without Kit.
- [ ] Each result records available instructions, confirmed reads, executed checks, cost and all four assessment dimensions.
- [ ] The original and each intermediate implementation remain available separately from any review fixes.
- [ ] Each maintainer predicts the rule’s owner and affected callers before editing.
- [ ] Each follow-up links its diff to test results for changed and unaffected behaviour.
- [ ] Missing or mismatched runs stay visible and leave that framework’s result incomplete.
