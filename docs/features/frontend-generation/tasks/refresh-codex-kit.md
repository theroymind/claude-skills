---
type: task
status: todo
feature: frontend-generation
scope: small
review: none
depends_on: [apply-composition-decisions]
summary: "Refresh the local Codex installation and verify the installed frontend guidance."
created_at: 2026-12-18T23:16:14Z
updated_at: 2026-12-18T23:16:14Z
---

# Refresh Kit in Codex

## Description

The [installation audit](../../kit-installation-audit/audit.md) found stale guidance. Follow the [local install instructions](../../../../README.md#install-kit-in-codex) and compare the installed files with the [guidance revision](apply-composition-decisions.md#files). File comparisons verify the refresh without a separate code review. Confirm actual use during the [next UI change](observe-frontend-change.md).

## Files

- docs/features/frontend-generation/tasks/refresh-codex-kit.md
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [ ] `codex plugin marketplace list` resolves `theroymind` to this checkout.
- [ ] `codex plugin add kit@theroymind` refreshes the local Codex installation.
- [ ] The installed copies of all nine guidance files match their Git blobs at `f36f155`.
- [ ] The handoff records the verified source revision and directs the next project change to a fresh Codex session.
- [ ] Claude Code and project rule copies remain untouched.
