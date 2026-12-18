---
type: task
status: todo
feature: frontend-diagnostics
scope: medium
review: pending
depends_on: [assign-frontend-checks]
summary: "Measure the default scan on both composer trees while protecting useful evidence."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T03:26:08Z
---

# Reduce declaration noise without hiding findings

## Description

Use the coverage inventory to reduce repetitive declaration reports. Keep evidence about files that mix responsibilities and preserve the current command interface. Review the behaviour because filtering can hide unrelated findings on the same line.

## Files

- plugins/kit/scripts/scan.sh
- plugins/kit/scripts/check-frontend.test.mjs
- plugins/kit/scripts/frontend-enforcement.test.mjs
- plugins/kit/templates/oxlint/README.md
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [ ] The handoff reports comparable counts for both composer trees before and after the change.
- [ ] The reworked tree has fewer than 90 routine declaration candidates.
- [ ] A fixture containing unrelated concepts still supplies evidence for review.
- [ ] The existing setter candidate remains visible on the reworked tree.
- [ ] Distinct checks on the same line survive.
- [ ] Tests preserve project diagnostics and exit status with the scanner enabled.
- [ ] The scan still runs without kit-lint.
