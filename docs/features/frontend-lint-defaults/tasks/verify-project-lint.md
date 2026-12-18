---
type: task
status: todo
feature: frontend-lint-defaults
scope: medium
review: pending
depends_on: [retire-scan-guesses, revise-oxlint-template]
summary: "Compare wrapper diagnostics and exit codes with direct lint after both changes."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:55:45Z
---

# Verify independent project lint

## Description

Run the wrapper and standalone lint against the same disposable projects. Reuse existing failure controls and add only missing cases. Review combined failures because an unavailable scan must never hide a project error.

## Files

- plugins/kit/scripts/check-frontend.test.mjs
- plugins/kit/scripts/verify-frontend.mjs
- plugins/kit/templates/oxlint/README.md
- docs/features/frontend-lint-defaults/rule-decisions.md
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [ ] Passing project lint retains its exit status with an unavailable scan.
- [ ] Failing project lint retains its diagnostics and exit status when the scan fails or remains incomplete.
- [ ] A project lint startup failure remains visible alongside scan results.
- [ ] A project without the optional template can still run its required checks.
- [ ] Required compiler, test and build failures still block verification independently.
- [ ] The report links each result to its command and records coverage gaps.
- [ ] The decision record identifies which diagnostics changed a review decision and where evidence is missing.
