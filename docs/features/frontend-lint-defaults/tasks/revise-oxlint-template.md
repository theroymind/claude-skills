---
type: task
status: completed
feature: frontend-lint-defaults
scope: medium
review: pending
depends_on: [assess-template-rules]
summary: "Apply the recorded decisions and test both permissive and strict project policies."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T19:04:29Z
---

# Revise the optional Oxlint template

## Description

Apply the documented rule decisions to the optional template. Use disposable projects to exercise the defaults and explicit project restrictions. Review severity changes because some verification tests rely on a project choosing stricter rules.

## Files

- plugins/kit/templates/oxlint/.oxlintrc.json
- plugins/kit/templates/oxlint/kit-lint/rules.test.mjs
- plugins/kit/scripts/frontend-comparison.test.mjs
- plugins/kit/scripts/frontend-enforcement.test.mjs
- plugins/kit/scripts/verify-frontend.mjs
- plugins/kit/templates/oxlint/README.md

## Acceptance criteria

- [x] The template matches the disposition recorded for every rule.
- [x] Each valid alternative produces its recorded result under the new settings.
- [x] Each failing example produces the documented result under the selected policy.
- [x] An explicit project error still blocks the same example after the default changes.
- [x] Adoption instructions preserve existing rules, required checks and local exceptions.
- [x] Typed lint stays optional.
- [x] All configuration changes stay inside the template and disposable test projects.

## Evidence

[All 16 decisions](../rule-decisions.md) follow the audit. Offline Oxlint 1.98.0 reported three retained errors. On the changed cases it returned 0 with seven warnings by default and 1 with thirteen explicit project errors. The advisory output matched. Direct and wrapped flag diagnostics matched under both policies. The strict hook and landing rejected the flag until corrected.

The adoption guide preserves existing rules, exceptions and verification. Only the optional template and disposable fixture configs changed lint policy. All 39 requested script tests, 11 wrapper tests and 114 fresh-copy plugin tests passed without skips. `git diff --check` passed.
