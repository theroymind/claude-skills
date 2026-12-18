---
type: task
status: todo
feature: frontend-diagnostics
scope: medium
review: pending
depends_on: [assign-frontend-checks]
summary: "Measure the default scan on both composer trees while protecting useful evidence."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T04:47:12Z
---

# Reduce declaration noise without hiding findings

## Description

After the [architecture discussion](../../../frontend-quality-handoff.md#decisions-to-discuss-with-eric), compare against the [30 and 90 declaration counts](../comparison.md#cost-on-both-composer-trees). Consider an opt-in inventory of names and local relationships. A type, constant and function can serve one responsibility. Unrelated exports may need attention even in a short file. Keep the command interface and preserve unrelated findings on the same line.

The wrapper and landing controls currently use declaration text as evidence that the scan ran. Replace those incidental assertions with positive file coverage or a purposeful candidate if output changes. Preserve the gate failure and retry assertions. Record any intentional change to the 17-signal comparison.

## Files

- plugins/kit/scripts/scan.sh
- plugins/kit/scripts/check-frontend.test.mjs
- plugins/kit/scripts/frontend-comparison.test.mjs
- plugins/kit/scripts/frontend-enforcement.test.mjs
- plugins/kit/templates/oxlint/README.md
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [ ] The handoff reports comparable counts for both composer trees before and after the change.
- [ ] The reworked tree has fewer than 90 routine declaration candidates.
- [ ] Compare related declarations and unrelated exports with the same count. Keep the latter discoverable without a mandatory numerical threshold.
- [ ] The existing setter candidate remains visible on the reworked tree.
- [ ] Distinct checks on the same line survive.
- [ ] Tests preserve project diagnostics and exit status with the scanner enabled.
- [ ] The scan still runs without kit-lint or TypeScript. Document any evidence lost in this fallback.
