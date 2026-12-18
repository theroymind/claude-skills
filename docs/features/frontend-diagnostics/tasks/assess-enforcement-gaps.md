---
type: task
status: completed
feature: frontend-diagnostics
scope: medium
review: none
depends_on: [group-prop-routes]
summary: "Test what the pinned tools can establish before changing fallback coverage or promise policy."
created_at: 2026-12-18T05:46:37Z
updated_at: 2026-12-18T05:54:08Z
---

# Rank the next deterministic checks

Use disposable copies with the [same dependencies](../comparison.md#reproduce-the-composer-measurements). Preserve project-owned gates, shell-only checks and raw project command diagnostics. Assessment can proceed while the revised tracer awaits a decision.

## Acceptance criteria

- [x] Challenge lint success, actual file identity and per-file rule coverage with positive and negative controls.
- [x] Exercise shell paths containing whitespace and incomplete reads. Distinguish missing evidence from a clean check.
- [x] Measure explicit promise discards against caught, uncaught and deliberately handled cases and both composer trees.
- [x] Rank mechanical opportunities, tradeoffs and the judgment left after each check. Record what needs a decision.

## Verification

[Experiments and commands](../enforcement-gaps.md) cover two clean files with identical lint counts, nested configuration, inline exceptions, ignored inputs, path and read failures and four independent promise rules or settings. Each run retained all 66 / 0 original lint locations. The standalone promise controls passed typecheck. Strict floating caught the typing request in both versions and missed a concise arrow that discards a rejected promise. The shell-only control lost all three repeated comparisons with whitespace in the paths.

No rule or signal was removed. The highest priority is reliable shell coverage. Keep stronger promise handling opt-in pending agreement on exceptions.
