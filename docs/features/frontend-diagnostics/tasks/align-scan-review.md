---
type: task
status: completed
feature: frontend-diagnostics
scope: small
review: none
depends_on: [audit-frontend-diagnostics]
summary: "Require a project rule or a concrete consequence for a frontend scan finding."
created_at: 2026-12-18T16:08:00Z
updated_at: 2026-12-18T16:12:37Z
---

# Decide when a scan match warrants a change

## Decision

Eric agreed to the [portability recommendations](../portability-audit.md#decisions-before-changing-defaults). [Review](../../../../plugins/kit/skills/review/SKILL.md#extra-lenses) and [UI](../../../../plugins/kit/skills/ui/SKILL.md#done-when) inspect every candidate. Name the project requirement it violates, the behaviour at risk or the next edit it complicates. Otherwise explain why the code can stay. Group duplicates by cause and dismissals by reason. Preserve project errors and report gaps in coverage.

Follow [project file conventions](../../../../plugins/kit/rules/tsx.md#components). Extraction can clarify a responsibility even when the parts stay together. The [composer case](../../../../plugins/kit/evals/review-ui-composer-modes/case.yaml) dropped the `one-component-per-file` regex. It rewarded both “Dismissed several-components” and a split justified only by counting components. Neither response explains who should own the reply toolbar.

## Six review decisions

The scan matched both examples in each row across 12 temporary files that passed typecheck. These are manual judgments where the project permits either form. A required project rule still applies.

| Signal | Reason to keep the code | Reason to act |
|---|---|---|
| `several-components` | The dialog body and actions describe one layout. | Changing invoice approval requires editing both a shared button and shortcut hint. Let both read one eligibility decision. Splitting files alone leaves the duplication. |
| `enum` | Iterating an established string enum gives the expected choices. | Iterating a two-member numeric enum returned four entries including reverse mappings. List the intended choices explicitly. |
| `non-null` | A synchronous `Map.has` guards the same key in a map of strings. | Trimming a nullable value threw on null. Handle missing input first. |
| `any` | A legacy adapter checks that the name is a string before trimming it. | An unchecked numeric name threw on trim. Validate the field at the boundary. |
| `index-key` | Three decorative spans have fixed positions. | After reordering editable rows, A’s edit appeared on B. Key by record ID. |
| `click-on-static` | Clicking the backdrop supplements a focusable Close button. | A standalone clickable div could neither take focus nor respond to Enter. Use a named button. |

In the original composer, [Forward](../../../../plugins/kit/evals/sources/composer/before/src/forward/ForwardDialog.tsx) copies emptiness into its disabled state, making an optional note mandatory. In the rewrite, the [provider](../../../../plugins/kit/evals/sources/composer/after/src/forward/ForwardComposerProvider.tsx) checks the recipient. In separate DOM mounts a click and Enter each sent once with a target and no note. Enter sent nothing without a target. The remaining [thread setter](../../../../plugins/kit/evals/sources/composer/after/src/thread/ThreadComposer.tsx) takes the checkbox value directly. No broken transition justified wrapping it.

## Verification

- In a [scratch template copy](../comparison.md#reproduce-the-composer-measurements), put two exported function components returning JSX in `src/Dialog.tsx`. Run `bash "$kit/scripts/check-frontend.sh" src/Dialog.tsx -- oxlint -f json src/Dialog.tsx` with `react/no-multi-comp` at `error`, then `off`. The scan reported the same one candidate. The wrapper matched standalone lint diagnostics and exit status both times (one error and exit 1, then zero errors and exit 0).
- Parsed the case YAML and compared it with `65eea9a`. All 14 remaining graders and case settings matched. Historical scores include the removed grader.
- [Selected checks](../../../frontend-quality-handoff.md#verify-enforcement) passed all 62 script and 114 plugin tests without skips. Both composers and the tracer fixture passed typecheck. The original and reworked scan totals stayed at 76 and 1, template errors at 66 and 0. The [five audit tests](audit-frontend-diagnostics.md#run-the-behaviour-checks) passed in a disposable copy of the rewrite.
- The paired examples and DOM probes were scratch checks. No paid model run, worktree tests, downstream project or installed skill changes. Agent compliance remains unmeasured.
