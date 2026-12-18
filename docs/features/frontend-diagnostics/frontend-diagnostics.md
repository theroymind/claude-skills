---
type: feature
status: in_progress
summary: "Move mechanical checks into deterministic tools and measure what still needs a reviewer."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T04:47:12Z
---

# Make frontend diagnostics worth reviewing

## Description

The reworked composer produced 91 scan candidates, including 90 declaration counts. A reviewer needs evidence about the caller, the intermediate components and the final consumer. A line of matching text rarely provides that context.

## Design

This is the next priority ahead of editor maintainability. [Comparison complete](comparison.md). The [inventory](../../../plugins/kit/templates/oxlint/README.md#scan-coverage) covers all 17 checks, current gaps and proposed enforcement. The six boolean cases show why resolving a type and locating the component input are separate steps. Project checks still depend on which commands the caller supplies.

**Next decision.** Discuss the [recommended split and migration](../../frontend-quality-handoff.md#which-tool-should-do-the-work) with Eric before a scanner rewrite or tracer. The proposed order is to reduce declaration noise, calibrate existing lint and test typed rules, then measure a standalone project analysis against reading the same changes without it. No change to default checks has been approved.

Count missed cases and false positives separately. Keep a useful fallback for projects without kit-lint. Record incomplete analysis explicitly. Ask whether a component owns a decision before recommending a change.

## Out of scope

Rewriting all scripts, imposing a Node dependency on Git workflows, mandatory prop-depth limits, Vue template support or automatic enforcement of architectural preferences.

## Acceptance criteria

- [x] Every existing scan check has a documented source of evidence and fallback.
- [ ] The reworked composer produces fewer declaration candidates while planted problems remain visible.
- [ ] One command reproduces a real forwarded path and a clean example.
- [ ] Hand check: Eric judges whether the prop traces justify adding them to routine reviews.
