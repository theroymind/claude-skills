---
type: task
status: todo
feature: frontend-diagnostics
scope: medium
review: pending
depends_on: []
summary: "Turn the six boolean examples into fixtures and map all 17 scan checks to the right tool."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T03:26:08Z
---

# Test which tool can answer each question

## Description

Extend the coverage inventory with the question each check can answer. Reproduce the handoff’s six examples in disposable projects. Review the results because a syntax match can misidentify the role of a field.

## Files

- plugins/kit/scripts/check-frontend.test.mjs
- plugins/kit/scripts/frontend-fixture.mjs
- plugins/kit/templates/oxlint/README.md

## Acceptance criteria

- [ ] Fixtures cover normal spacing, compact spacing, a line break, a comment, a type alias and unrelated data.
- [ ] Each fixture records the expected verdict separately from the current tool output.
- [ ] The inventory identifies the best available evidence for each of the 17 checks.
- [ ] Each proposed replacement identifies coverage lost without kit-lint or TypeScript.
- [ ] Tests distinguish an unavailable check from a clean result.
