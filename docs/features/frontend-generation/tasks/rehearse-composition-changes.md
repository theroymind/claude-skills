---
type: task
status: completed
feature: frontend-generation
scope: large
review: pending
depends_on: [apply-composition-decisions]
summary: "Exercise isolated and cumulative changes on the weaving board with browser checks in React and Vue."
created_at: 2026-12-18T22:12:14Z
updated_at: 2026-12-18T22:37:00Z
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

- [x] The original pilot remains reproducible.
- [x] Independent changes start from the original build. Each progressive change starts from the previous working result.
- [x] Both replays reject constant wool counts at five metres and crossed orders at unequal lengths.
- [x] Adding a fourth station after Order All catches an omitted member in display, totals or requests.
- [x] Both order paths enforce calibration under a documented batch policy.
- [x] React and Vue controls pass the same observable behaviour checks, including unaffected callers.
- [x] The record separates browser results from the reader’s predictions and evidence about the edit.

## Verification

The [paired results](../../../../plugins/kit/evals/results-summaries/frontend-generation/rehearsal/SUMMARY.md) follow the guidance checkpoint `f36f155`. The [reference author’s predictions](../../../../plugins/kit/evals/results-summaries/frontend-generation/rehearsal/predictions.md) are separate from the observed edits. No blind reader took part. The local follow-up draft became the [rehearsal prompts](../../../../plugins/kit/evals/sources/frontend-transfer/follow-ups.md).

Both offline replays passed 12 working snapshots, 207 orders and two additional repeat clicks per framework. Each rejected 19 compiled controls, including a correct preview with a stale five-metre payload, crossed individual and bulk quantities, three separate Oak omissions, two calibration bypasses and split calibration state. Order all skips an ineligible Birch and still orders every other member. The original pilot passed its separate 48 orders and controls.

Each framework passed 32 project checks and builds across the starter, working snapshots and broken controls. The host comparison checked matching request sequences and compared exported source diffs with their parents. The scan wrapper, frontend comparison and prop tracing regression suites passed 47 tests. Visual assessment and a fresh blind reader remain outside this rehearsal. Find the implementation with `git show ':/Ticket: rehearse-composition-changes'`.
