---
type: feature
status: in_progress
summary: "Try revised Kit on one real UI change and assess the initial implementation and review separately."
created_at: 2026-12-18T17:38:10Z
updated_at: 2026-12-18T23:21:25Z
---

# Make generated UI easier to change

## Description

Try revised Kit on one UI change Eric already needs. Can he see what each component owns and where the next edit belongs? What would he keep, change or reject? Did review help?

## Design

Refresh Kit in Codex from the local checkout. Verify the installed guidance against `f36f155`. Use a fresh session in the project and respect its conventions. Apply the [six composition decisions](composition-decisions.md) to both generation and review. Keep the caller’s choices visible and encapsulate distracting detail.

Keep the initial diff and project check results available before review. Use the normal review to see which findings helped, which missed the mark and what changed. A clean review is a valid result. Keep code and traces in the project. A few anonymous observations suffice here.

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
- [ ] The trial record distinguishes available instructions from confirmed reads and identifies gaps.
- [ ] The initial implementation and its check results remain identifiable after review.
- [ ] A brief account separates review findings from fixes Eric kept or declined.
- [ ] Hand check: Eric identifies what he would keep, change or reject in the initial implementation.
