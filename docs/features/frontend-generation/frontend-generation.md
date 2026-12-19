---
type: feature
status: in_progress
summary: "Compare the real dialog commits with Eric’s preferred composition in a guided reading."
created_at: 2026-12-18T17:38:10Z
updated_at: 2026-12-19T00:06:20Z
---

# Make generated UI easier to change

## Description

Use the [observed UI change](tasks/observe-frontend-change.md#observation) to assess the first implementation and review separately. Can Eric see what each component owns and where the next edit belongs? What would he keep, change or reject? Did review help?

## Design

The trial used the [Codex refresh](tasks/refresh-codex-kit.md#verification) at `f36f155`. The project retains the baseline, first implementation, review repair and checks. Use the [six composition decisions](composition-decisions.md) to compare caller choices and encapsulation.

In the [guided reading](tasks/review-dialog-composition.md), show Eric the original caller and first implementation before the repairs. Reconstruct his preferred caller in rounds. Record his decisions separately from the earlier assessment. Keep source and private traces in the project.

One example can reveal a problem worth fixing. It cannot rank guidance versions. Revisit the [deferred benchmark](composition-benchmark.md#when-to-resume) only when a specific unanswered question justifies the cost.

## Out of scope

Benchmark preparation or runs, duplicate implementations, model comparisons, lint changes, and changes to project rules or other installations.

## Acceptance criteria

- [x] The recipe checks reject empty pages and disconnected forms but pass a working implementation.
- [x] Reports separate correctness, design, changeability and workflow compliance. Missing functionality fails the build evaluation.
- [x] The original guidance commits predate the weaving case.
- [x] The pilot record states whether the React case exposed a structural mistake in either condition.
- [x] Generation and review agree on the composition examples and their exceptions.
- [x] The rehearsal catches an omitted member and a bulk action that bypasses eligibility.
- [x] The [installed Codex guidance](tasks/refresh-codex-kit.md#verification) matches the revised checkout.
- [x] The trial record distinguishes available instructions from confirmed reads and identifies gaps.
- [x] The initial implementation and its check results remain identifiable after review.
- [ ] A brief account separates review findings from fixes Eric kept or declined.
- [ ] Hand check: Eric identifies what he would keep, change or reject in the initial implementation.
