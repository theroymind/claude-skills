---
type: task
status: completed
feature: frontend-lint-defaults
scope: medium
review: pending
depends_on: [audit-frontend-diagnostics]
summary: "Apply the audit’s rule recommendations, record deviations and test permissive and strict project policies."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T19:04:29Z
---

# Apply the audit to the optional Oxlint template

## Description

Apply the portability audit’s recommendation for each of the 16 template rules and write it in the decision record. A deviation from the audit needs a failing example and a valid alternative. Use disposable projects to exercise the defaults and explicit project restrictions. Review severity changes because some verification tests rely on a project choosing stricter rules.

## Files

- docs/features/frontend-lint-defaults/rule-decisions.md
- plugins/kit/templates/oxlint/.oxlintrc.json
- plugins/kit/templates/oxlint/kit-lint/rules.test.mjs
- plugins/kit/scripts/frontend-comparison.test.mjs
- plugins/kit/scripts/frontend-enforcement.test.mjs
- plugins/kit/scripts/verify-frontend.mjs
- plugins/kit/templates/oxlint/README.md

## Acceptance criteria

- [x] The decision record gives all 16 template rules a severity or removal with a reason.
- [x] Each deviation from the audit cites a failing example and a valid alternative.
- [x] The template matches the recorded decision for every rule.
- [x] Each cited example produces its recorded result under the new settings.
- [x] An explicit project error still blocks the same example after the default changes.
- [x] Adoption instructions preserve existing rules, required checks and local exceptions.
- [x] All configuration changes stay inside the template and disposable test projects.

## Evidence

[All 16 decisions](../rule-decisions.md) follow the audit. Offline Oxlint 1.98.0 reported three retained errors. On the changed cases it returned 0 with seven warnings by default and 1 with thirteen explicit project errors. The advisory output matched. Direct and wrapped flag diagnostics matched under both policies. The strict hook and landing rejected the flag until corrected.

The adoption guide preserves existing rules, exceptions and verification. Only the optional template and disposable fixture configs changed lint policy. All 39 requested script tests, 11 wrapper tests and 114 fresh-copy plugin tests passed without skips. `git diff --check` passed.
