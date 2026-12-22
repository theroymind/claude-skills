---
name: refactor
description: "Finds one structural problem in a whole repository, module or component tree, weighs at least two shapes, and hands the chosen one to align."
disable-model-invocation: true
argument-hint: [problem, module, component, or "find something"]
---

# Refactor

Ends in one decision, handed to `align` to plan: structural problem, shape that removes it, and what that shape gives up. Judge candidate by branches, modes, duplicate paths, pass-through layers and special-case rules it removes, never by line count: lines often go up once tests are written. Send cleanup inside one file to `build`.

## Steps

1. **Frame.** Pick scope from ask (Scope). When ask doesn't settle scope, ask as choice ([asking](../../references/asking.md)). When ask names no pain, ask as choice what hurts (Pain), with best guess from ask as recommended option. Done when scope is one of four in Scope, and goal is one sentence naming pain. For Open scope, goal may be "find system most worth improving".
2. **Survey.** Map scope as Scope says for it. Read architecture docs and import rules `CLAUDE.md` names for every module in scope. For named problem, skip to step 3 with its sites. Done when map in Scope for this scope is complete.
3. **Find problems.** Search for Signals that Pain points at, then for rest. Count each signal with search and cite every site as `file:line`. Done when every cluster, flow or tree in map has counted list of sites, or is dropped for having none.
4. **Shortlist, for Open scope.** Rank candidates by branches, pass-through layers and duplicate paths removed, weighted by churn. Show top three to five as review ([asking](../../references/asking.md)): one line each with scope, signal, site count and churn. Ask user to pick one. Done when user picked candidate; it becomes named problem for remaining steps.
5. **Find why it exists.** For strongest problem, or one user picked, read docs, rules and commits that introduced it. Problem made on purpose, such as cost avoided or constraint met, binds every shape in step 7. Done when you can state reason in one sentence, or have checked docs and history and found none.
6. **Drop what can't be checked.** Drop candidate when only manual check would verify change, such as clicking through running app, real hardware, or benchmark that opens window. For UI, check where an edit lands in source separately from testing behaviour. Keep reason for proposal.
7. **Shape alternatives.** Write at least two shapes that remove problem, drawn from [shapes](references/shapes.md). Each fixes problem in different place. [Compare them](#comparison), including where the same UI edit lands in each shape. Recommend shape that removes problem and also removes cost common path pays today. When no shape does both, recommend shape with fewest Adds. Rule out shape that cures split by making special case fully separate path: common path's bugs then show up only there. Done when every shape answers reason from step 5.
8. **Audit behaviour change.** For recommended shape, list every behaviour that changes (Audit). For each, say whether test covers it today. Done when every guard, move and reordered call has one line with coverage marked.
9. **Propose.** Show as review ([asking](../../references/asking.md)): goal, problem with its counted sites, why it exists, comparison table, recommendation, what it gives up, audit, and one line per dropped candidate saying why. For UI, show caller sketches alongside the comparison. End turn asking user to pick shape or push back. On pushback, add objection as constraint and go back to step 7.
10. **Hand off.** Load `align` with chosen shape as ask, carrying sites, what it gives up, and audit. For UI, include the chosen sketch and predicted edit. Carry this slice guidance for `breakdown`: characterization tests for uncovered audit lines are first slice, including each action no test would miss if it did nothing, and audit's riskiest item is next slice. Turn each audit line into criterion or test. When user wants to share shape with team first, load `pitch` with same material.

## Scope

- **Named problem.** Ask names problem, such as "unify two save paths" or "stop drilling user through Settings". Find its sites with search. Skip survey.
- **Component tree.** One UI hierarchy or call tree. Map who owns each piece of state, and every layer each value passes through. Map is complete when every prop or argument is traced from owner to each reader.
- **Module.** One module or concern, such as auth or billing. Fill [concern table](references/concern-table.md). Map is complete when every entry point has row and every cell is filled or marked empty.
- **Open.** Ask names no area, or is open, such as "find system to improve". Cover whole repository shallowly, then group top packages' files by feature. Rank files by churn with `git log --since=1.year --name-only`, and by size. Run search for every signal in Signals across repository. Map is complete when every package has its churn, size and signal counts.

## Pain

Pain picks which Signals to search first.

- **Change touches too many files.** Search Coupling and Splits. Run `git log --name-only` to find files that change together.
- **Same bug keeps coming back.** Search Gaps and redundancy, and Splits.
- **Nobody knows where code belongs.** Search Boundaries and Responsibility.
- **Hard to test.** Search Boundaries and Responsibility.

## Signals

- **Splits.** One concept built two ways. Every signal in Signals in code of [variants](../../references/variants.md): repeated type test, optional core field, twin constructors or flows, union of near-twins.
- **Support code for exception.** Fields and functions that exist only so special case can reach what common case has directly.
- **Rules for exception.** Lines in architecture docs that exist only to explain special case.
- **Coupling.** Prop or argument passed through layers that never read it. State owned far above its readers. Callback threaded down to reach one leaf. Files that always change together.
- **Gaps and redundancy.** Concern one flow handles and sibling flow skips, such as permission check or token expiry. Same concern built in two places with drifting rules.
- **Boundaries.** Import that breaks dependency rule `CLAUDE.md` names. Import cycle. Module reaching into another module's internals.
- **Responsibility.** File or type whose functions share no state. Function that mixes I/O with decisions, so decisions can't be tested alone. UI caller that hides its choices or buries them in another interaction's wiring.

## Comparison

For UI, [sketch the caller](../../references/frontend-engineering.md#sketch-the-caller) as it stands and for each alternative. Write each sketch as code in project's language, with every prop shown. Sketches belong to proposal: ask to write no code covers source files, not sketches. What does the caller own? Which parts work together? Pick one likely edit. Predict where it belongs from each sketch, then [trace the edit](../../references/frontend-engineering.md#judge-the-design-by-the-next-change). Explain what opening each extracted part teaches the reader. A part [named for what it shows](../../references/frontend-engineering.md#let-each-file-explain-its-own-decisions) can lead straight to the edit even if it adds a layer.

Before showing UI shape, check its sketch against [how far to split](../../references/frontend-engineering.md#decide-how-far-to-split). Rework shape that fails:

- Region takes one working instance, not list of its fields. Hook or module that holds its state returns it, and proposal lists its state and actions.
- Hook takes one or two instances, not long argument list.
- No component takes loose values only to print them, or instance and its action separately.
- Rows are written out where they are listed. Sketch shows one full row of each kind. Long page is cut by region.
- No value passes through part that doesn't use it, and no siblings repeat same instance.
- Provider takes named input, and caller shows conditions for optional parts.
- Every part owns behaviour, rule or shared styling.
- Provider and context are shown in full, and each value traces from route to region in one pass.
- Sketch has answer for each [boundary question](../../references/frontend-engineering.md#suggest-the-better-boundary). Show what you changed because of them, with reason.
- Frame, such as stage or footer, takes surface's own controls as children, so predicted move of control is one edit in caller.

When project rule forces shape that fails, show rule and conflict in proposal.

One row per shape, these columns:

| Shape | Runtime cost | Removes | Adds | Gives up |
|---|---|---|---|---|

- **Runtime cost.** What each mode or path pays after change, such as renders triggered, requests made, copies held or threads run. Set it against reason from step 5.
- **Adds.** New mode, flag, layer or indirection shape introduces. Shape that adds nothing usually moved problem, not removed it.
- **Gives up.** Behaviour or coverage user or test loses, with way to get it back elsewhere when there is one.

## Audit

List behaviour each kind of change can shift:

- **Removed guard.** Early return, nil check or `has_` branch that let special case skip work. Say what code does once nothing skips it: log that now grows unread, step that now runs mid-update, mutation that now reaches shared state.
- **Moved owner.** State or concern that moves. Say what now runs at different time or rate: render, fetch, initialisation order.
- **Shared step.** Flow that now passes through new shared step. Say what it now gets that it didn't: check that rejects, latency, error shape.

## Done when

User picked shape, and `align` has it as ask with its sites, what it gives up, and audit with coverage marked.
