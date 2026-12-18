---
type: feature
status: in_progress
summary: "Teach kit to expose the decisions a caller owns and measure how generated React and Vue code evolves."
created_at: 2026-12-18T17:38:10Z
updated_at: 2026-12-18T22:37:00Z
---

# Make generated UI easier to change

## Description

Can a fresh reader tell what a component owns, find the next edit and make it without breaking other callers? Compare working implementations and record what Eric would keep or repair.

## Design

Apply the [composition decisions](composition-decisions.md) in generation and review. Make the decisions a caller owns visible. Encapsulate distracting detail. Judge each extraction by what a reader gains. Project conventions take precedence.

Use the [benchmark plan](composition-benchmark.md) to rehearse independent and progressive edits on weaving. Its builds informed the guidance. Reserve adoption decisions for a new domain created after the revised guidance is committed.

Pair React and Vue on the same request, hidden changes and browser checks. Freeze the protocol before running no kit, current kit and revised kit together. React decides adoption. A specified Vue regression can block it.

## Out of scope

Model comparisons, lint changes, downstream edits, attributing a result to one rule, and paid runs without separate approval of cases and cost.

## Acceptance criteria

- [x] The recipe checks reject empty pages and disconnected forms but pass a working implementation.
- [x] Reports separate correctness, design, changeability and workflow compliance. Missing functionality fails the build evaluation.
- [ ] Each run distinguishes available instructions from confirmed reads and records executed checks and gaps in evidence.
- [x] The original guidance commits predate the weaving case.
- [x] The pilot record states whether the React case exposed a structural mistake in either condition.
- [x] Generation and review agree on the composition examples and their exceptions.
- [x] The rehearsal catches an omitted member and a bulk action that bypasses eligibility.
- [ ] The revised guidance predates the new domain. React and Vue results exclude rehearsals and are reported separately.
- [ ] Each follow-up compares the reader’s prediction with the diff, regressions and unnecessary abstractions.
- [ ] The comparison applies the frozen decision rule to the revised guidance as a whole, including inconclusive results.
- [ ] Hand check: Eric compares anonymized working examples and identifies what he would keep or repair.
