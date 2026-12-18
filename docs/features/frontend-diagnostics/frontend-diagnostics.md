---
type: feature
status: in_progress
summary: "Move mechanical checks into deterministic tools and measure what still needs a reviewer."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T17:16:10Z
---

# Make frontend diagnostics worth reviewing

## Description

The original scan of the reworked composer produced 91 candidates, including 90 declaration counts. The default now reports only the broadcast setter. A reviewer needs evidence about the caller, the intermediate components and the final consumer. A line of matching text rarely provides that context.

The [portability audit](portability-audit.md) at `8fbd67e` found four regressions with unchanged static reports. Tests through real controls and hooks caught every regression. The [agreed review policy](tasks/align-scan-review.md) keeps project checks authoritative. Review and UI now ask which requirement, behaviour or future edit warrants a change. Projects choose component file placement. Scanner and lint settings are unchanged.

## Design

Diagnostics remain the first priority ahead of editor maintainability. The [comparison](comparison.md) and [inventory](../../../plugins/kit/templates/oxlint/README.md#scan-coverage) cover all 17 signals. The [first implementation and review](../../frontend-quality-handoff.md#review-and-verification) finished at `6b969b1`. Eric chose revision on 18 December. Project enforcement requires adoption of the [verification command](../../../plugins/kit/templates/oxlint/README.md#project-verification) and an independent CI job or hook.

**Agreed with Eric on 18 December.** Keep the five [frontend decisions](../frontend-guidance/tasks/settle-composition-examples.md#discussion). Prefer built-in Oxlint rules and small custom syntax rules for local gaps. Eric retired the shell fallback. Use the [advisory Oxlint pass](tasks/replace-shell-scan.md) for selected files. Keep project lint independent. Run project typecheck independently. Use a single project-owned required command for selected checks. Use the project compiler for a standalone advisory TSX experiment. Integration needs a separate decision.

## Sequence

1. [Reduce declaration noise](tasks/reduce-declaration-noise.md) and retain other fallback evidence.
2. [Calibrate local lint](tasks/calibrate-frontend-lint.md) against real inputs and counterexamples.
3. [Trial typed rules](tasks/evaluate-typed-lint.md) independently before changing defaults.
4. [Verify delivery](tasks/verify-frontend-delivery.md) using an explicit adoption pattern.
5. [Trace props](tasks/trace-forwarded-props.md) and [judge the paths](tasks/validate-prop-traces.md) against the diff and lint alone.
6. [Resolve spreads](tasks/resolve-prop-spreads.md) and [group routes](tasks/group-prop-routes.md) around the decision a reviewer needs to see.
7. [Reassessment](tasks/reassess-prop-traces.md) and [measured comparison](../../../plugins/kit/evals/results-summaries/revised-prop-traces.md) at `af1953e`. Keep routine integration open.
8. [Assessment](tasks/assess-enforcement-gaps.md) and [ranked follow-ups](enforcement-gaps.md). Leave typed lint opt-in.
9. [Replace shell scanning with Oxlint](tasks/replace-shell-scan.md).
10. [Compare promise warnings with runtime failures](tasks/audit-promise-handling.md). Leave formatting and lint policy with each project.
11. [Audit existing diagnostics](tasks/audit-frontend-diagnostics.md) against alternate implementations, local exceptions and observed failures.
12. [Align review and generation](tasks/align-scan-review.md) on the six previously restricted signals and remove the one-component-per-file grader.
13. [Test composer writes](tasks/test-composer-writes.md) through Send, Forward and Enter. At `8198f81` all eight cases passed on the rewrite and caught [six isolated regressions](tasks/test-composer-writes.md#reproduce-the-failures) that passed typecheck and plain template lint.
14. [Test asynchronous behaviour and shortcut cleanup](tasks/test-composer-async.md) in `dbe945a`. Sixteen tests caught eight isolated regressions and exposed three bugs in the rewrite. The [dependency comparison](tasks/test-composer-async.md#what-exhaustive-deps-adds) supports keeping lint separate from the behaviour tests.
15. [Test accessible names and keyboard operation](tasks/test-composer-accessibility.md) in `6758efe`. Thirteen Chrome tests caught 14 isolated regressions. The rewrite now names both pickers and returns focus on Escape. The [Oxlint comparison](tasks/test-composer-accessibility.md#what-oxlint-found) identified a missed Tab stop and warnings on working controls.

Next, test [hook ordering and list identity](portability-audit.md#highest-value-gaps). Exercise conditional renders and check which record keeps an edit after rows move. Then test malformed boundary data. Compare existing tools against failures and valid alternatives before changing scan rules or template severities.

Keep the advisory command separate. The [original sample](../../../plugins/kit/evals/results-summaries/composer-prop-traces.md) includes a useful delegation and an unrelated edit rule crossing the same panel. Neither path length nor a prop count decides ownership.

## Out of scope

Rewriting all scripts, imposing a Node dependency on Git workflows, mandatory prop-depth limits, Vue template support or automatic enforcement of architectural preferences.

## Acceptance criteria

- [x] Every scan check has a documented source of evidence and limits.
- [x] The advisory pass visits selected files or reports gaps, and project verification still runs.
- [x] The reworked composer produces fewer declaration candidates while planted problems remain visible.
- [x] Local lint retains real failures while clearing the reproduced conflicts.
- [x] Each typed rule has measured benefits, costs, exceptions and a proposed severity.
- [x] An adopting project can enforce the same required checks locally and in CI.
- [x] One command reproduces a real forwarded path and a clean example.
- [x] The revision preserves distinct sites, shows guards and qualifies spread evidence on real and synthetic cases.
- [x] Remaining deterministic checks have a ranked assessment with repeatable evidence.
- [x] Stricter promise checks have evidence for escaped rejections, existing handlers and unnecessary warnings.
- [x] The portability audit distinguishes required checks, advisory evidence, project preferences and human judgment. Each recommendation includes a risk, an alternative and a limitation.
- [x] Review the proposed dispositions and their effect on UI, review and project adoption with Eric.
- [x] Repeatable DOM tests check eligibility, duplicate sends, retry, pending edits and optional Forward notes through both buttons and Enter.
- [x] Repeatable DOM tests check response order, visible failures, owner changes, independent inputs and shortcut cleanup. Compare the results with `react/exhaustive-deps`.
- [x] Repeatable browser tests check accessible names, Tab order, activation, dismissal and form submissions. Compare the same controls with Oxlint.
- [ ] Hand check: Eric judges whether the revised prop traces justify routine build or review use.
