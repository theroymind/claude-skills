# Composed

Small agnostic parts, assembled at call site into thing needed, over one big part configured by flags. Test is **case or part**. *Case* is another value that selects behaviour: it belongs in variant, strategy or lookup table. *Part* is another region of work: it belongs in sibling that caller composes.

- **Flags.** Boolean parameter that switches which code runs is two functions welded together. Caller should call the one it means. Three boolean parameters is type that hasn't been named.
- **Repeated type switch.** Same branch on value's type (`__typename === 'Clerk'`, `case record when Clerk`) copied across files, each choosing different operation for same types, with `else` that assumes only other type. Propose one map feature owns, keyed by type, holding per-type operations.
- **Components configured by props.** UI component whose props shape what it renders: props that set region's text, pick which elements appear, or set child's state, such as button's `disabled`. Count props that shape output, not all props. When parts already exist, such as layout pieces component itself renders, wrapper is layer to delete: callers compose existing parts, and what wrapper added moves into them. Only when no parts exist, propose compound component. Detail is in framework's language rule, such as [tsx](../../../rules/tsx.md).
- **Growing options.** Options object gaining fields with each feature is part smuggled in as configuration.
- **Inheritance for reuse.** Subclass that exists to share code, not to be substituted. Propose holding shared piece, not extending it.
- **Reaching out.** Function that fetches its own dependencies (global, singleton, service locator, clock, filesystem) can't be composed with different one. Propose taking them as parameters.
- **Pure core, effects at edge.** Logic that interleaves computation with I/O, time or randomness can be neither tested in isolation nor reused. Propose separating decision from act.
- **Long functions.** Function that does sequence of distinct things reads as script. Each thing is part with name. Smell is comment that introduces each section.
- **Odd one out.** New entry beside existing ones (`case`, map or registry entry, route, union member) that doesn't follow their shape: other parameters, other naming, different length. Neighbours are the pattern. Read them, not only hunk, and propose matching new entry to them.
