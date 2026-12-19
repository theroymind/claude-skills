# Measuring how a composition changes

Planning record, 18 December 2026. The [composition decisions](composition-decisions.md) explain what Eric values. The [offline replay](../../../plugins/kit/evals/sources/frontend-transfer/replay.mjs) now exercises both sequences. See the [paired results](../../../plugins/kit/evals/results-summaries/frontend-generation/rehearsal/SUMMARY.md) for the observed edits, policy and limits.

## When to resume

**Deferred.** Eric completed the [guided reading](tasks/review-dialog-composition.md#confirmed-design-c) of the [real UI change](tasks/observe-frontend-change.md#observation). Leave the freeze, runs and comparison in draft. Reopen them only if a concrete question remains worth the time and cost. One replicate with nine changes would take up to 60 sessions across three conditions and two frameworks.

If the comparison resumes, carry these decisions into the [freeze](tasks/freeze-generation-comparison.md).

- Compare the exported generation guidance. Assess review separately. Keep the real project, pilot and weaving examples outside the comparison.
- Independently review the grader before fingerprinting it. Test harmless variations alongside defects and settle ambiguous results blind to condition.
- Add one independent change involving local presentation state. Check the behaviour without prescribing where the implementation stores state.
- Record initial failures. Continue from the unchanged input wherever the requested edit can still be evaluated. Separate inherited failures, new regressions and blocked steps.
- Plan one exploratory replicate. For adoption, revised guidance must beat current kit and at least match no kit in React. Keep Eric’s blind assessment separate. Specify the measures, inconclusive outcomes and Vue veto before any runs.

## What we observed

The [original pilot](../../../plugins/kit/evals/results-summaries/frontend-generation/pilot/SUMMARY.md) showed that a copied rule can survive the initial checks and send the wrong quantity after a change. Both real maintainers found their rule and edited it once.

A later exercise produced six fresh React builds, two per condition. The local archive is `~/Development/kit-blind-read/`. All passed the host project checks and the original 12 orders. The first batch revealed its conditions. Eric read the other three blind and ranked them as follows.

| Rank | Build | What the source shows |
|---|---|---|
| 1 | R, no kit | The board constructs three hooks and can move a button directly. The hook exposes a formatted summary, so totals would require a change. |
| 2 | P, current kit at `d9f531e` | A hook exposes numeric quantities and actions. Each station constructs its own instance. |
| 3 | Q, revised kit at `f654b4f` | The station keeps the interaction inside the component. Sharing it would require moving behaviour. |

All four kit builds added order feedback. Three tracked the latest response and one counted failures. Neither no-kit build added feedback. Both current-kit builds extracted a hook and both revised builds kept state in the component. Component extraction varied across runs. These small samples motivated the walkthrough. They cannot establish causation or rank the conditions reliably. Record unsolicited behaviour before any follow-up or repair.

## Two ways to exercise the same build

**Independent changes** start from fresh copies of the [initial request](../../../plugins/kit/evals/sources/frontend-transfer/request.md) and its working implementation. These probes answer where a single edit lands. The two other [formula changes](../../../plugins/kit/evals/sources/frontend-transfer/changes.mjs) remain useful regression checks.

| Change | Observable result |
|---|---|
| Minimum of two wool skeins | Both wool previews and payloads agree. Linen stays unchanged. |
| One bar above all stations | Order buttons appear in Birch, Ash, Elm order before the previews. Add stays with each station. |
| Live totals and Order All | With only Birch raised to 3 m, expect 5 m and 4 skeins. One click sends each individual body once in Birch, Ash, Elm order. |
| Oak uses silk | One spool covers three metres, plus one spare per order. Expect 2, 2, 2, 3 spools at 1–4 m. Only Oak sends `spools` in place of `skeins`. |

Keep silk separate from the progressive wool example. Combining the two would introduce a new requirement for mixed-unit totals.

**Progressive changes** start each step from the preceding working result. Reveal only the current change. This checks whether a sensible first version can grow without anticipating every later requirement.

| Stage | Change | What to observe |
|---|---|---|
| 1 | Build the original three independent stations. | Find the common rule and each station’s actions. Record extra behaviour and speculative abstractions. |
| 2 | Move Order above the preview for Birch alone. | Can Birch change layout while Ash and Elm keep theirs? Did a shared component gain a layout mode? |
| 3 | Add live totals and Order All. | Sum the current raw quantities. Compare each outgoing order with its individual equivalent. Look for copied rules and mirrored state. |
| 4 | Add Oak using the existing wool rule. | Does it join the display, totals and bulk action exactly once? Did the maintainer have to remember another list? |
| 5 | Require calibration for Birch orders. | Exercise both entry points before and after calibration. Ash and Oak still share wool behaviour independently of Birch. |
| 6 | Expose calibration controls elsewhere. | Operate either control and verify both surfaces see one current instance. Look for duplicated state or a provider created solely for layout. |

Stages 3 and 4 must run in sequence to expose a forgotten registration. At stage 5, specify whether Order All skips an ineligible station or blocks the batch before writing expected results. Both entry points must prevent an ineligible Birch order. If visibility changes are tested, define membership independently of mounting. For the rehearsal, Order all skips an ineligible Birch and totals still include it. Visibility never changes. Specify these policies independently in any new case.

## Controls for the browser replay

Two deliberately broken React variants passed the existing 12 orders during review. The extra checks below rejected the broken variants and accepted correct ones in scratch. The [persisted controls](../../../plugins/kit/evals/sources/frontend-transfer/cases.mjs) now run for both frameworks.

- **Constant two.** With a two-skein minimum, wool at 1–4 m always needs two. At 5 m, expect three in both preview and payload. Check both wool stations and unchanged linen.
- **Crossed quantities.** The original sequence advances stations in lockstep. After Add Birch, immediately Order Ash. Ash must send 1 m even when Birch has 2 m. Also exercise distinct quantities in Order All and assert the requested button order in the bar.
- **Omitted member.** Seed a variant where Oak appears and works alone but is missing from totals or the bulk request. Also check for a member missing from the display.
- **Bypassed guard.** Seed a bulk action that calls the transport directly despite Birch being ineligible. Verify the individual action still behaves correctly.

Retain the existing project checks, network assertions, unaffected callers and negative controls. Use the [React](../../../plugins/kit/evals/build-ui-transfer-react/README.md) and [Vue](../../../plugins/kit/evals/build-ui-transfer-vue/README.md) offline replays. Keep the original pilot reproducible.

## How to evaluate the edit

Keep the four existing report sections for correctness, design, changeability and workflow compliance. Use these questions inside design and changeability. The browser establishes behaviour. A reader’s prediction and the diff establish what the edit cost.

| Dimension | Evidence to record |
|---|---|
| Discoverability | Before editing, name the owner and affected callers. Record surprises and unnecessary jumps to find them. |
| Readability | What does the parent reveal at a glance? Which decisions did a wrapper hide, or which details obscured the parent? |
| Ownership | Trace a rule from preview to each action. Identify duplicate calculations, stale copies and second membership lists. |
| Composability | Which unrelated APIs, flags, props or intermediaries changed when a control moved or a variant appeared? |
| Evolution | Compare each prediction with the responsibilities actually edited. Record regressions, repairs, extra abstractions and what could stay untouched. |

Accept different architectures. A one-file edit can change several responsibilities. Similar wiring can preserve independent workflows. Give no automatic credit for fewer files, a hook, a provider, a component name or matching the examples. Retain the original and every intermediate snapshot separately from optional review fixes. Mark blocked steps and missing evidence explicitly.

## Keep the comparison blind

Weaving helped write the guidance. Exclude its builds, prompts and results from adoption decisions. Freeze the revised guidance in Git before designing a second domain. Carry over the kinds of change and the reader questions. Keep the second domain, solution, checks and future prompts outside builder access.

Retain the existing three conditions in one batch. The original current-kit baseline is `d9f531e`. Record the final revised commit separately from the earlier `f654b4f` rehearsal. React leads and Vue is paired. Freeze inputs, isolation checks, model, budget, run count, failure handling and the adoption rule before collecting results. Use the [pilot’s protocol defects](../../../plugins/kit/evals/results-summaries/frontend-generation/pilot/SUMMARY.md#protocol-defects-to-resolve-before-freeze) as preflight checks. Keep the [fresh reader](tasks/run-generation-comparison.md) blind to condition, history, future requests and review fixes.
