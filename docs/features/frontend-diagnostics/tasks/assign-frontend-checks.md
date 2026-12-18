---
type: task
status: completed
feature: frontend-diagnostics
scope: medium
review: done
depends_on: []
summary: "Turn the six boolean examples into fixtures and map all 17 scan checks to the right tool."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T05:35:21Z
---

# Test which tool can answer each question

## Description

Extend the coverage inventory with the question each check can answer. Reproduce the handoff’s six examples in disposable projects. Review the results because a syntax match can misidentify the role of a field.

## Files

- plugins/kit/scripts/check-frontend.test.mjs
- plugins/kit/scripts/frontend-comparison.test.mjs
- plugins/kit/scripts/frontend-fixture.mjs
- plugins/kit/templates/oxlint/README.md
- docs/features/frontend-diagnostics/comparison.md
- docs/features/frontend-diagnostics/frontend-diagnostics.md
- docs/features/frontend-diagnostics/tasks/reduce-declaration-noise.md
- docs/features/frontend-diagnostics/tasks/trace-forwarded-props.md
- docs/features/frontend-diagnostics/tasks/validate-prop-traces.md
- docs/frontend-quality-handoff.md

## Verification

[Fixtures and results](../comparison.md) reproduce all six cases and compare an imported props type with a missing import. The checker resolves aliases, but only the query limited to a known component parameter excludes the data record. The [inventory](../../../../plugins/kit/templates/oxlint/README.md#scan-coverage) distinguishes existing lint from proposed gates and advisory evidence. The fallback test exercises all 17 check names. Missing lint, a broken config, a missing compiler and unresolved types are distinct from a completed clean check.

[All 21 script and 40 plugin tests passed](../../../frontend-quality-handoff.md#verify-enforcement). The [recommendation](../../../frontend-quality-handoff.md#agreed-architecture) was accepted on 18 December. The comparison itself left production tools and settings unchanged. The [diagnostics review](../../../frontend-quality-handoff.md#review-and-verification) covered this baseline and subsequent changes.

## Acceptance criteria

- [x] Fixtures cover normal spacing, compact spacing, a line break, a comment, a type alias and unrelated data.
- [x] Each fixture records the expected verdict separately from the current tool output.
- [x] The inventory identifies the best available evidence for each of the 17 checks.
- [x] Each proposed replacement identifies coverage lost without kit-lint or TypeScript.
- [x] Tests distinguish an unavailable check from a clean result.
