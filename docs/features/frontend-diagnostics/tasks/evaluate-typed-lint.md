---
type: task
status: completed
feature: frontend-diagnostics
scope: medium
review: pending
depends_on: [calibrate-frontend-lint]
summary: "Test floating promises and unsafe type assertions independently of project typecheck."
created_at: 2026-12-18T05:00:13Z
updated_at: 2026-12-18T05:10:56Z
---

# Evaluate type-aware Oxlint rules

## Description

Test both rules in disposable projects using the [pinned versions](../comparison.md#cost-on-both-composer-trees). Include genuine failures and reasonable exceptions. Review where the evidence supports blocking. Keep typed lint opt-in during this trial.

## Files

- plugins/kit/scripts/
- plugins/kit/templates/oxlint/README.md
- docs/features/frontend-diagnostics/typed-lint.md

## Acceptance criteria

- [x] Each rule detects its own planted failure and accepts a handled or checked case.
- [x] Mode, rule selection and missing helper controls distinguish skipped checks from successful checks.
- [x] Measurements separate setup, typecheck, each rule and the combined pass on both trees.
- [x] The report recommends a severity for each rule and documents exceptions.

## Verification

[Trial results, exceptions and reproduction](../typed-lint.md) use fresh copies of both trees and the calibrated template at `1ea1783`. Over three launches per command, combined lint added 7 / 3 errors and 18 / 15 ms median over plain lint. Both independent typechecks passed. The sample covers two related trees with warm filesystem caches. Explicit discards can hide rejections and unsafe assertions need context.

With the [pinned tools](../comparison.md#reproduce-the-composer-measurements) on PATH, run from the checkout root.

```sh
node --test plugins/kit/scripts/typed-lint.mjs
node --test plugins/kit/scripts/check-frontend.test.mjs plugins/kit/scripts/frontend-comparison.test.mjs
git diff --check
```

Passed 2 typed controls and 13 existing tests with zero skips. Diff check passed. The [standalone npm command](../../../../plugins/kit/templates/oxlint/README.md#optional-typed-lint) supplies the helper separately. Its absence fails setup. Omitting typed mode silently misses both planted rule violations. Keep both rules opt-in and run project typecheck independently.
