---
type: task
status: todo
feature: frontend-generation
scope: large
review: pending
depends_on: [apply-composition-decisions]
summary: "Exercise isolated and cumulative changes on the weaving board with browser checks in React and Vue."
created_at: 2026-12-18T22:12:14Z
updated_at: 2026-12-18T22:12:14Z
---

# Rehearse changes to a working composition

## Description

Use the [benchmark plan](../composition-benchmark.md) and any local follow-up draft to extend the offline weaving replay. Test one change on its own and changes that build on previous edits. Review the browser controls because the original order sequence accepted incorrect quantities.

## Files

- plugins/kit/evals/sources/frontend-transfer/
- plugins/kit/evals/build-ui-transfer-react/
- plugins/kit/evals/build-ui-transfer-vue/
- plugins/kit/evals/results-summaries/frontend-generation/

## Acceptance criteria

- [ ] The original pilot remains reproducible.
- [ ] Independent changes start from the original build. Each progressive change starts from the previous working result.
- [ ] Both replays reject constant wool counts at five metres and crossed orders at unequal lengths.
- [ ] Adding a fourth station after Order All catches an omitted member in display, totals or requests.
- [ ] Both order paths enforce calibration under a documented batch policy.
- [ ] React and Vue controls pass the same observable behaviour checks, including unaffected callers.
- [ ] The record separates browser results from the reader’s predictions and evidence about the edit.
