---
type: feature
status: completed
summary: "Compare the real dialog commits with Eric’s preferred composition in a guided reading."
created_at: 2026-12-18T17:38:10Z
updated_at: 2026-12-19T02:37:39Z
---

# Make generated UI easier to change

## Description

Use the [observed UI change](tasks/observe-frontend-change.md#observation) to assess the first implementation and review separately. Can Eric see what each component owns and where the next edit belongs? What would he keep, change or reject? Did review help?

## Design

The trial used the [Codex refresh](tasks/refresh-codex-kit.md#verification) at `f36f155`. The project retains the baseline, first implementation, review repair and checks. Use the [six composition decisions](composition-decisions.md) to compare caller choices and encapsulation.

Eric confirmed [design C](tasks/review-dialog-composition.md#confirmed-design-c) after seven rounds. He found where to move an action in the first pass but struggled to identify the two sides and what they shared. He kept the alignment repair and revised the order repair by placing each control explicitly. A named comparison exposes the two sides and their shared timeline. The feature owns the current item and supplies a single action for keyboard and pointer input. The [implementation note](tasks/review-dialog-composition.md#implementation-note) compares the same edits across both commits and the approved sketch.

Eric expected the automated suites to catch every choice sending the same value. Both missed the planted error. [Checking the outgoing value for each choice](tasks/review-dialog-composition.md#round-7-tests) caught both wrong submissions. The checkout gained that guidance after the trial.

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
- [x] A brief account separates review findings from fixes Eric kept or declined.
- [x] Eric identified what to keep, change or reject and confirmed the combined design.
