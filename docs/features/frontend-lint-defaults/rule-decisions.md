# Optional Oxlint defaults

All 16 decisions follow the [portability audit](../frontend-diagnostics/portability-audit.md). No deviations. Delegated rules stay available but off. Refinements keep the syntax match as a warning and narrow what a reviewer can conclude from it. The shared detectors and scan stay unchanged.

## Evidence

[Disposable projects](../../../plugins/kit/scripts/frontend-comparison.test.mjs) ran Oxlint 1.98.0 with the shipped configuration. The first two files produced three errors and exit 1. The other ten files together produced seven warnings and exit 0. Requiring all thirteen changed rules on those same ten files produced thirteen errors and exit 1, with identical advisory scan output. Each row names the input and the default result. Behavioural examples come from the [audit controls](../frontend-diagnostics/tasks/audit-frontend-diagnostics.md).

| Rule | Default | Tested input and reason |
|---|---|---|
| `jsx-a11y/no-static-element-interactions` | error | Action’s clickable Save div lacks control semantics. Keep the click filter and prefer a native button. |
| `jsx-a11y/click-events-have-key-events` | error | The same Save div has no keyboard handler. Verify activation and focus together since an empty handler can pass. |
| `typescript/no-explicit-any` | error | Name reads and trims a field through explicit `any`. A numeric name threw in the audit. Validate unknown input. |
| `react/no-array-index-key` | warn | Rows keys editable inputs by position. Sorting moved an edit to the wrong record in the audit. Fixed decorations never reorder. |
| `typescript/no-non-null-assertion` | warn | Name calls `input!.trim()` on a nullable string. Null threw, but a guarded map lookup can have a known value. |
| `kit/no-text-props` | warn | Invoice renders a string title. It can be domain data. Check who owns the copy. |
| `kit/no-content-props` | warn | Invoice sums numeric `lineItems`. A suffix alone cannot identify a layout slot. |
| `kit/no-flag-props` | warn | Invoice’s `showNegative` changes the sign displayed. Trace what the flag controls. |
| `kit/no-imperative-handle` | warn | Focus exposes only focus. Inspect the operation before inferring a caller can bypass state transitions. |
| `kit/no-derived-state` | warn | Draft resets editable state when the name changes. Check reset intent before removing an effect. Mirroring pure emptiness caused a stale commit in the audit. |
| `react/no-multi-comp` | off | Dialog keeps Body and Footer together. File placement follows project convention. |
| `kit/no-raw-colour` | off | Link’s `#abc` is a fragment stored in a variable. Establish palette policy and approved paths first. |
| `kit/no-inline-spacing` | off | Link already uses `var(--space-2)`. The design system decides whether inline tokens are allowed. |
| `kit/no-enum` | off | Status declares a string enum. TypeScript projects may deliberately expose this API. |
| `kit/ui-boundary` | off | UI User imports only a type from `../api`. Projects decide whether type dependencies count. |
| `kit/layers` | off | A module re-exports a page. Direction requires a project layer map. |

[Enforcement tests](../../../plugins/kit/scripts/frontend-enforcement.test.mjs) compare complete diagnostic objects from direct and wrapped lint. The same `showToolbar` prop warns with status 0 by default and fails with status 1 when required, blocking the hook and rebased landing until corrected. [Verification tests](../../../plugins/kit/scripts/verify-frontend.mjs) also run the same enum through passing and blocking project configurations.
