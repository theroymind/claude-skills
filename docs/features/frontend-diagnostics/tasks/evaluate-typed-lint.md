---
type: task
status: todo
feature: frontend-diagnostics
scope: medium
review: pending
depends_on: [calibrate-frontend-lint]
summary: "Test floating promises and unsafe type assertions independently of project typecheck."
created_at: 2026-12-18T05:00:13Z
updated_at: 2026-12-18T05:00:13Z
---

# Evaluate type-aware Oxlint rules

## Description

Test both rules in disposable projects using the [pinned versions](../comparison.md#cost-on-both-composer-trees). Include genuine failures and reasonable exceptions. Review where the evidence supports blocking. Keep typed lint opt-in during this trial.

## Files

- plugins/kit/scripts/
- plugins/kit/templates/oxlint/README.md
- docs/features/frontend-diagnostics/typed-lint.md

## Acceptance criteria

- [ ] Each rule detects its own planted failure and accepts a handled or checked case.
- [ ] Mode, rule selection and missing helper controls distinguish skipped checks from successful checks.
- [ ] Measurements separate setup, typecheck, each rule and the combined pass on both trees.
- [ ] The report recommends a severity for each rule and documents exceptions.
