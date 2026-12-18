---
type: task
status: todo
feature: frontend-diagnostics
scope: medium
review: pending
depends_on: [assign-frontend-checks]
summary: "Keep real violations visible without rejecting business data or local UI behaviour."
created_at: 2026-12-18T05:00:13Z
updated_at: 2026-12-18T05:00:13Z
---

# Calibrate local Oxlint rules

## Description

Use the [reproduced conflicts](../../../frontend-quality-handoff.md#composition-lint-audit) and [effects](../comparison.md#effects) as paired tests. Prefer built-ins when they cover the intended pattern. Review scope resolution and exceptions because narrowing a rule can hide a real violation. Keep project overrides intact.

## Files

- plugins/kit/templates/oxlint/
- plugins/kit/scripts/frontend-comparison.test.mjs
- plugins/kit/scripts/frontend-enforcement.test.mjs

## Acceptance criteria

- [ ] Real component inputs trigger the prop rules. Unrelated contract fields stay clear.
- [ ] A renamed React setter copying derived emptiness is detected. DOM focus, storage and fetch stay clear.
- [ ] Local dialog context passes. Configured data and layer imports still fail.
- [ ] Colour checks distinguish an anchor fragment from a colour.
- [ ] Handle guidance covers direct wiring and scoped providers. React aliases work.
- [ ] Both composer trees and the plugin tests show the effect of each change.
