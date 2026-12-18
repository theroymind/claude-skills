---
type: feature
status: in_progress
summary: "Move mechanical checks into deterministic tools and measure what still needs a reviewer."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T05:22:27Z
---

# Make frontend diagnostics worth reviewing

## Description

The reworked composer produced 91 scan candidates, including 90 declaration counts. A reviewer needs evidence about the caller, the intermediate components and the final consumer. A line of matching text rarely provides that context.

## Design

This is the next priority ahead of editor maintainability. [Comparison complete](comparison.md). The [inventory](../../../plugins/kit/templates/oxlint/README.md#scan-coverage) covers all 17 checks, current gaps and proposed enforcement. The six boolean cases show why resolving a type and locating the component input are separate steps. Project checks still depend on which commands the caller supplies.

**Agreed with Eric on 18 December.** Keep the five [frontend decisions](../frontend-guidance/tasks/settle-composition-examples.md#discussion). Prefer built-in Oxlint rules and small custom syntax rules for local gaps. Keep a reduced advisory shell fallback. Retire overlaps only when the replacement ran on the relevant files. Run project typecheck independently. Use a single project-owned required command for selected checks. Use the project compiler for a standalone advisory TSX experiment. Integration needs a separate decision.

## Sequence

1. [Reduce declaration noise](tasks/reduce-declaration-noise.md) and retain other fallback evidence.
2. [Calibrate local lint](tasks/calibrate-frontend-lint.md) against real inputs and counterexamples.
3. [Trial typed rules](tasks/evaluate-typed-lint.md) independently before changing defaults.
4. [Verify delivery](tasks/verify-frontend-delivery.md) using an explicit adoption pattern.
5. [Trace props](tasks/trace-forwarded-props.md) and [judge the paths](tasks/validate-prop-traces.md) against the diff and lint alone.

**Awaiting Eric’s verdict.** [Measured results](../../../plugins/kit/evals/results-summaries/composer-prop-traces.md) favour revision. Filtering to the changed panel keeps its caller and the unchanged edit condition. Full output includes many unresolved button endpoints. Keep the standalone command advisory until a decision.

Count missed cases and false positives separately. Keep a useful fallback for projects without kit-lint. Record incomplete analysis explicitly. Ask whether a component owns a decision before recommending a change.

## Out of scope

Rewriting all scripts, imposing a Node dependency on Git workflows, mandatory prop-depth limits, Vue template support or automatic enforcement of architectural preferences.

## Acceptance criteria

- [x] Every existing scan check has a documented source of evidence and fallback.
- [x] The reworked composer produces fewer declaration candidates while planted problems remain visible.
- [x] Local lint retains real failures while clearing the reproduced conflicts.
- [x] Each typed rule has measured benefits, costs, exceptions and a proposed severity.
- [x] An adopting project can enforce the same required checks locally and in CI.
- [x] One command reproduces a real forwarded path and a clean example.
- [ ] Hand check: Eric judges whether the prop traces justify adding them to routine reviews.
