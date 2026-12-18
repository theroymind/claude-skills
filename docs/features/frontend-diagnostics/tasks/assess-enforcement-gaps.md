---
type: task
status: in_progress
feature: frontend-diagnostics
scope: medium
review: none
depends_on: [group-prop-routes]
summary: "Test what the pinned tools can establish before changing fallback coverage or promise policy."
created_at: 2026-12-18T05:46:37Z
updated_at: 2026-12-18T05:50:40Z
---

# Rank the next deterministic checks

Use disposable copies with the [same dependencies](../comparison.md#reproduce-the-composer-measurements). Preserve project-owned gates, shell-only checks and raw project command diagnostics. Assessment can proceed while the revised tracer awaits a decision.

## Acceptance criteria

- [ ] Challenge lint success, actual file identity and per-file rule coverage with positive and negative controls.
- [ ] Exercise shell paths containing whitespace and incomplete reads. Distinguish missing evidence from a clean check.
- [ ] Measure explicit promise discards against caught, uncaught and deliberately handled cases and both composer trees.
- [ ] Rank mechanical opportunities, tradeoffs and the judgment left after each check. Record what needs a decision.
