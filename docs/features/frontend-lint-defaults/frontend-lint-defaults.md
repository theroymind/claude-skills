---
type: feature
status: in_progress
summary: "Apply the portability audit to the optional lint defaults without weakening project checks."
created_at: 2026-12-18T17:38:10Z
updated_at: 2026-12-18T19:04:29Z
---

# Simplify frontend diagnostics

## Description

Reviewers need help locating risky code. Projects decide which conventions block delivery.

## Design

The portability audit already recommends keep, downgrade, refine or delegate for the template’s rules. Apply those recommendations to the optional Oxlint template. Record each deviation with a failure and a valid alternative. The generation comparison’s projects do not use the template, so this work can start at any time. Preserve existing project configurations.

Retire standalone mode alerts and the extra `with*` and `no*` flag guesses after the generation comparison, because UI runs the scan in every kit condition. Keep evidence of repeated decisions and mirrored state. Use the wrapper tests to verify that project lint still runs independently.

## Out of scope

New detectors, Vue tooling, routine prop tracing, mandatory typed lint and further composer experiments.

## Acceptance criteria

- [x] The decision record gives each template rule’s severity or removal and marks each deviation from the audit.
- [ ] Regression tests distinguish retired signals from retained evidence.
- [ ] Project lint preserves its diagnostics and exit status when the advisory scan fails.
- [x] Adoption instructions preserve existing required checks and deliberate exceptions.
- [ ] The report identifies which diagnostics changed a review decision and where evidence is missing.
