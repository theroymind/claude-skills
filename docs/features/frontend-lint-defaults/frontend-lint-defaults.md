---
type: feature
status: in_progress
summary: "Use the portability audit and observed reviews to simplify optional lint defaults without weakening project checks."
created_at: 2026-12-18T17:38:10Z
updated_at: 2026-12-18T19:04:29Z
---

# Simplify frontend diagnostics

## Description

Reviewers need help locating risky code. Projects decide which conventions block delivery.

## Design

After the generation comparison, use the portability audit and review findings to decide which rules belong in the optional Oxlint template. Test each proposed change against a failure and a valid alternative. Preserve existing project configurations.

Retire standalone mode alerts and the extra `with*` and `no*` flag guesses. Keep evidence of repeated decisions and mirrored state. Use the wrapper tests to verify that project lint still runs independently.

## Out of scope

New detectors, Vue tooling, routine prop tracing, mandatory typed lint and further composer experiments.

## Acceptance criteria

- [x] The decision record explains each template rule’s severity or removal.
- [ ] Regression tests distinguish retired signals from retained evidence.
- [ ] Project lint preserves its diagnostics and exit status when the advisory scan fails.
- [x] Adoption instructions preserve existing required checks and deliberate exceptions.
- [ ] The report identifies which diagnostics changed a review decision and where evidence is missing.
