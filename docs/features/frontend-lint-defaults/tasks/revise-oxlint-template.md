---
type: task
status: todo
feature: frontend-lint-defaults
scope: medium
review: pending
depends_on: [assess-template-rules]
summary: "Apply the recorded decisions and test both permissive and strict project policies."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:48:30Z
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

- [ ] The template matches the disposition recorded for every rule.
- [ ] Each valid alternative produces its recorded result under the new settings.
- [ ] Each failing example produces the documented result under the selected policy.
- [ ] An explicit project error still blocks the same example after the default changes.
- [ ] Adoption instructions preserve existing rules, required checks and local exceptions.
- [ ] Typed lint stays optional.
- [ ] All configuration changes stay inside the template and disposable test projects.
