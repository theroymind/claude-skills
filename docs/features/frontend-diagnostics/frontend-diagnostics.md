---
type: feature
status: todo
summary: "Measure scan noise and test whether a project-aware prop trace gives reviewers better evidence."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T03:26:08Z
---

# Make frontend diagnostics worth reviewing

## Description

The reworked composer produced 91 scan candidates, including 90 declaration counts. A reviewer needs evidence about the caller, the intermediate components and the final consumer. A line of matching text rarely provides that context.

## Design

Start with the [tooling comparison](../../frontend-quality-handoff.md#which-tool-should-do-the-work). Keep the shell entry point stable while testing better checks. Use the project’s compiler for types, lint rules for syntax, and a read-only Node experiment with TypeScript for cross-file questions. Compare each proposed change against the current scan and project lint.

Count missed cases and false positives separately. Keep a useful fallback for projects without kit-lint. Record incomplete analysis explicitly. Ask whether a component owns a decision before recommending a change.

## Out of scope

Rewriting all scripts, imposing a Node dependency on Git workflows, mandatory prop-depth limits, Vue template support or automatic enforcement of architectural preferences.

## Acceptance criteria

- [ ] Every existing scan check has a documented source of evidence and fallback.
- [ ] The reworked composer produces fewer declaration candidates while planted problems remain visible.
- [ ] One command reproduces a real forwarded path and a clean example.
- [ ] Hand check: Eric judges whether the prop traces justify adding them to routine reviews.
