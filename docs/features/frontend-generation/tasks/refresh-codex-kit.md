---
type: task
status: completed
feature: frontend-generation
scope: small
review: none
depends_on: [apply-composition-decisions]
summary: "Refresh the local Codex installation and verify the installed frontend guidance."
created_at: 2026-12-18T23:16:14Z
updated_at: 2026-12-18T23:21:25Z
---

# Refresh Kit in Codex

## Description

The [installation audit](../../kit-installation-audit/audit.md) found stale guidance. Follow the [local install instructions](../../../../README.md#install-kit-in-codex) and compare the installed files with the [guidance revision](apply-composition-decisions.md#files). File comparisons verify the refresh without a separate code review. Confirm actual use during the [next UI change](observe-frontend-change.md).

## Files

- docs/features/frontend-generation/tasks/refresh-codex-kit.md
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [x] `codex plugin marketplace list` resolves `theroymind` to this checkout.
- [x] `codex plugin add kit@theroymind` refreshes the local Codex installation.
- [x] The installed copies of all nine guidance files match their Git blobs at `f36f155`.
- [x] The handoff records the verified source revision and directs the next project change to a fresh Codex session.
- [x] Claude Code and project rule copies remain untouched.

## Verification

Eric ran `codex plugin add kit@theroymind`. The marketplace list resolved `theroymind` to `~/Development/claude-skills`. The command `codex plugin list --marketplace theroymind --json` reported Kit 1.0.0 installed and enabled from this checkout’s `plugins/kit`.

For each of the [nine guidance files](apply-composition-decisions.md#files), `git hash-object --no-filters` on the cached copy under `~/.codex/plugins/cache/theroymind/kit/1.0.0/` matched its blob at `f36f155`. All nine also matched the checkout byte for byte, including the previously missing frontend standard. Verification made no changes to Claude Code or project rules. The [observation](observe-frontend-change.md#observation) records which instructions the workers reported reading.
