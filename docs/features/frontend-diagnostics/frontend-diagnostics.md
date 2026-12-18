---
type: feature
status: in_progress
summary: "Move mechanical checks into deterministic tools and measure what still needs a reviewer."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T05:35:22Z
---

# Make frontend diagnostics worth reviewing

## Description

The original scan of the reworked composer produced 91 candidates, including 90 declaration counts. The default now reports only the broadcast setter. A reviewer needs evidence about the caller, the intermediate components and the final consumer. A line of matching text rarely provides that context.

## Design

Diagnostics remain the first priority ahead of editor maintainability. The [comparison](comparison.md) and [inventory](../../../plugins/kit/templates/oxlint/README.md#scan-coverage) cover all 17 signals. [Implementation, independent review and automated verification](../../frontend-quality-handoff.md#review-and-verification) are complete. Only the tracer verdict remains open. Project enforcement requires adoption of the [verification command](../../../plugins/kit/templates/oxlint/README.md#project-verification) and an independent CI job or hook.

**Agreed with Eric on 18 December.** Keep the five [frontend decisions](../frontend-guidance/tasks/settle-composition-examples.md#discussion). Prefer built-in Oxlint rules and small custom syntax rules for local gaps. Keep a reduced advisory shell fallback. Retire overlaps only when the replacement ran on the relevant files. Run project typecheck independently. Use a single project-owned required command for selected checks. Use the project compiler for a standalone advisory TSX experiment. Integration needs a separate decision.

## Sequence

1. [Reduce declaration noise](tasks/reduce-declaration-noise.md) and retain other fallback evidence.
2. [Calibrate local lint](tasks/calibrate-frontend-lint.md) against real inputs and counterexamples.
3. [Trial typed rules](tasks/evaluate-typed-lint.md) independently before changing defaults.
4. [Verify delivery](tasks/verify-frontend-delivery.md) using an explicit adoption pattern.
5. [Trace props](tasks/trace-forwarded-props.md) and [judge the paths](tasks/validate-prop-traces.md) against the diff and lint alone.

**Awaiting Eric’s verdict.** [Measured results](../../../plugins/kit/evals/results-summaries/composer-prop-traces.md) favour revision. Filtering to the changed panel keeps its caller and the unchanged edit condition. Full output includes many unresolved button endpoints. Keep the standalone command advisory until a decision.

If revision is selected, group repeated routes while preserving individual render sites, show relevant guards and distinguish confirmed reads from possible spread destinations. Compare the changed-file output with the same cases before considering integration. Neither path length nor a prop count decides ownership.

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
