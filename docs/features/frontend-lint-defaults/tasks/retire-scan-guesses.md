---
type: task
status: todo
feature: frontend-lint-defaults
scope: medium
review: pending
depends_on: [compare-generation-results, align-scan-review]
summary: "Remove standalone mode alerts and extra flag guesses while keeping stronger evidence."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:55:45Z
---

# Retire two scan heuristics

## Description

Remove standalone mode alerts and the extra `with*` and `no*` prefix guesses from the advisory scan. Keep the independent rule for `show*` and `hide*` flags. Wait for the generation comparison because UI runs the scan in every kit condition. Review overlapping rules because removing one detector can silence another.

## Files

- plugins/kit/scripts/scan/index.mjs
- plugins/kit/scripts/scan/oxlint.json
- plugins/kit/scripts/check-frontend.test.mjs
- plugins/kit/scripts/frontend-comparison.test.mjs
- plugins/kit/templates/oxlint/README.md

## Acceptance criteria

- [ ] An isolated `mode` or `kind` declaration produces no `mode-prop` alert.
- [ ] `withToolbar` and `noWrap` alone produce no `shape-flag` alert.
- [ ] Existing `show*` and `hide*` cases retain their expected `shape-flag` results.
- [ ] Repeated decisions retain their `repeated-switch` locations.
- [ ] Mirrored callbacks retain their `mirror-callback` locations.
- [ ] Coverage reporting still distinguishes excluded files from failed visits.
- [ ] The scan inventory matches the tested signals.
