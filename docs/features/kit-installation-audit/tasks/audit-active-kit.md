---
type: task
status: completed
feature: kit-installation-audit
scope: medium
review: pending
depends_on: []
summary: "Rehearse version drift and rule overrides in disposable projects, then record the active checks."
created_at: 2026-12-18T03:26:47Z
updated_at: 2026-12-18T18:04:02Z
---

# Compare source, installed skills and project copies

## Description

Compare the checkout to the installed UI and review skills where available. Use synthetic project copies to exercise rule precedence and the active check commands. Review the audit because a deliberate override can resemble a stale copy.

## Files

- docs/frontend-quality-handoff.md
- plugins/kit/templates/oxlint/README.md
- plugins/kit/skills/setup/SKILL.md

## Acceptance criteria

- [x] The procedure records source revision and installed content identifiers when available.
- [x] Fixtures distinguish matching, stale, missing and intentionally overridden rules.
- [x] The report identifies which language rule the agent would load.
- [x] A planted type error distinguishes compiler coverage from lint coverage.
- [x] The report distinguishes configured, executed and unavailable checks.
- [x] Before and after comparisons show no changes to installations or project inputs.
- [x] The shareable output contains no private project source or local absolute paths.
