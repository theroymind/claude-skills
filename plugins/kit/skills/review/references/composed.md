# Composed

Ask what the caller should be able to change. A *case* selects behaviour or styling through a variant, strategy or lookup table. A *part* is a piece the caller can compose directly.

- **Flags.** Check which behaviours a boolean switches between. If the caller is choosing between distinct operations, expose those operations directly.
- **Repeated type switch.** Same branch on value's type (`__typename === 'Clerk'`, `case record when Clerk`) copied across files, each choosing different operation for same types, with `else` that assumes only other type. Propose one map feature owns, keyed by type, holding per-type operations.
- **Decides and draws.** Can you test a multi-input [display decision](../../../references/frontend-engineering.md#verify-the-interaction) without rendering? Moving only the fetch into a hook can leave the decision buried in markup.
- **Feature welded into part.** Optional feature (autocomplete list, picker, preview) whose state, key handling and markup sit inside another part, with prop that switches it off. Moving its state into hook still leaves it welded to host. Propose its own part that subscribes to value it needs, and that caller places or leaves out.
- **Growing options.** Options object gaining fields with each feature is part smuggled in as configuration.
- **Inheritance for reuse.** Subclass that exists to share code, not to be substituted. Propose holding shared piece, not extending it.
- **Reaching out.** Function that fetches its own dependencies (global, singleton, service locator, clock, filesystem) can't be composed with different one. Propose taking them as parameters.
- **Pure core, effects at edge.** Logic that interleaves computation with I/O, time or randomness can be neither tested in isolation nor reused. Propose separating decision from act.
- **Long functions.** Function that does sequence of distinct things reads as script. Each thing is part with name. Smell is comment that introduces each section.
- **Odd one out.** New entry beside existing ones (`case`, map or registry entry, route, union member) that doesn't follow their shape: other parameters, other naming, different length. Check whether the entry owns a different rule before proposing a match.

## UI composition

Read the [frontend engineering standard](../../../references/frontend-engineering.md) and applicable project rules and exceptions. Use the [caller sketch](../../../references/frontend-engineering.md#sketch-the-caller) to distinguish useful specialization from duplicated rules. Similar short layouts can preserve independent choices.

- Can the caller choose [content](../../../references/frontend-engineering.md#separate-behaviour-from-presentation) and place [regions](../../../references/frontend-engineering.md#compose-dialog-regions-explicitly)? Does a [field](../../../references/frontend-engineering.md#does-the-author-need-a-component) need a separate part?
- Does a region take a long list of fields where [one working instance](../../../references/frontend-engineering.md#decide-how-far-to-split) would do? In the other direction, does a part only wrap a tag, print a value or hide its own condition?
- Does a component hide a list row's contents, or take loose values only to print them? Row with no state or editing of its own reads better inside its `map`.
- Who builds each instance passed as one prop? Open its construction, even when caller matches approved sketch. Object literal or helper that gathers setters, lists and flags is old prop list behind one name. So is hook with long argument list. Propose hook that owns state and returns instance.
- Does the caller loop over a small fixed set of choices, or repeat the same control wiring for each? Propose one specific button, [placed once per choice](../../../references/frontend-engineering.md#let-each-file-explain-its-own-decisions).
- Does a shared component or its token name an app state, or does a component only [translate](../../../references/frontend-engineering.md#translate-app-meaning-at-the-edge) one into a variant? Propose generic variant and plain mapping function in feature.
- Do repeated classes, or condition between class strings, belong in shared variant?
- What does a [wrapper](../../../references/frontend-engineering.md#let-each-file-explain-its-own-decisions) clarify or hide? Follow project file conventions. Where placement is open, name the [edit](../../../references/frontend-engineering.md#keep-related-changes-easy-to-see) the split simplifies.
- Trace [forwarded inputs](../../../references/frontend-engineering.md#judge-forwarding-by-responsibility) and [shared actions](../../../references/frontend-engineering.md#start-with-explicit-behaviour). Does each part need the same instance? Would the fix add needless context, duplicate state or couple independent instances?
