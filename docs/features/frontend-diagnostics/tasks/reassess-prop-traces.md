---
type: task
status: in_progress
feature: frontend-diagnostics
scope: medium
review: none
depends_on: [group-prop-routes]
summary: "Measure reviewer value against 6b969b1 and seek a separate integration decision."
created_at: 2026-12-18T05:40:30Z
updated_at: 2026-12-18T05:50:40Z
---

# Judge the revised evidence

## Acceptance criteria

- [ ] Compare both trees on the full project, ThreadPanel and Sidebar against `6b969b1`. Measure output volume, incomplete coverage and repeated wall times separately.
- [ ] Account for useful decisions, false positives and misses on the original sample and synthetic counterexamples. Check clean direct wiring.
- [ ] Record limitations, runnable checks and a recommendation for build and review.
- [ ] Hand check: Eric judges whether the revised evidence warrants routine integration.
