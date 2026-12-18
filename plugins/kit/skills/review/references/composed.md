# Composed

Ask what the caller should be able to change. A *case* selects behaviour or styling through a variant, strategy or lookup table. A *part* is a piece the caller can compose directly.

- **Flags.** Check which behaviours a boolean switches between. If the caller is choosing between distinct operations, expose those operations directly.
- **Repeated type switch.** Same branch on value's type (`__typename === 'Clerk'`, `case record when Clerk`) copied across files, each choosing different operation for same types, with `else` that assumes only other type. Propose one map feature owns, keyed by type, holding per-type operations.
- **Decides and draws.** Component that works out which of several things shows (ternary chain, `if` ladder over fetched data and local state) and also draws them. Moving fetch into hook and each branch into its own component still leaves decision in JSX, untestable without rendering. Propose three layers: pure function from data to named outcome, hook that returns that outcome, and component that only maps outcome to display-only component.
- **Feature welded into part.** Optional feature (autocomplete list, picker, preview) whose state, key handling and markup sit inside another part, with prop that switches it off. Moving its state into hook still leaves it welded to host. Propose its own part that subscribes to value it needs, and that caller places or leaves out.
- **Growing options.** Options object gaining fields with each feature is part smuggled in as configuration.
- **Inheritance for reuse.** Subclass that exists to share code, not to be substituted. Propose holding shared piece, not extending it.
- **Reaching out.** Function that fetches its own dependencies (global, singleton, service locator, clock, filesystem) can't be composed with different one. Propose taking them as parameters.
- **Pure core, effects at edge.** Logic that interleaves computation with I/O, time or randomness can be neither tested in isolation nor reused. Propose separating decision from act.
- **Long functions.** Function that does sequence of distinct things reads as script. Each thing is part with name. Smell is comment that introduces each section.
- **Odd one out.** New entry beside existing ones (`case`, map or registry entry, route, union member) that doesn't follow their shape: other parameters, other naming, different length. Neighbours are the pattern. Read them, not only hunk, and propose matching new entry to them.

## UI composition

Read the [frontend engineering standard](../../../references/frontend-engineering.md) and the applicable language rule, such as [TSX](../../../rules/tsx.md). Check the call site and the proposed fix against the same next change.

- **Caller content.** If a primitive takes copy, icons or renderers as props, let the caller supply children in reading order. Keep native attributes such as `aria-label` explicit. A card configured with field overrides and visibility flags can become shared primitives composed at each site. A specific action such as `ForwardButton` can own fixed wording and behaviour.
- **Regions.** Prefer explicit compound parts over named slots even with one caller and a fixed layout. Replace `footer: ReactNode` or `#footer` with a visible `DialogFooter` and its actions. Keep spacing and dividers inside the part. Structure alone needs no provider.
- **Part that prints context.** If the only job is to print a field the caller holds, inline it or pass it as children. An empty check, class name or option to omit it adds little. A profile preview earns a part. Check that a caller-supplied trigger identifies the same person.
- **Wrappers.** Name the edit a wrapper helps or hinders. Keep `ForwardMessageComposer` when it makes the dialog readable by grouping picker, formatting and input, even with no new logic or reuse. Inline the list hidden by `ForwardMessageDialogActions` so removing Save Draft is a dialog edit.
- **Splitting.** Treat length, repetition and nesting as clues. Splitting headings from plain cells scatters a column move. Extracting `EditableDocumentTitle` keeps focus, validation and cancellation together. Follow the project's file conventions. Where placement is open, explain which edit moving the component would simplify.
- **Forwarding.** Trace the prop to its use. Keep a panel's `onClose` even if its header calls it. A layout passing Save props through to a button takes on an unrelated responsibility, even in one hop. Let the caller place the button and set `disabled` there. Bundling the props into `config` leaves the problem intact.
- **Shared behaviour.** Keep clear direct wiring. When independently placed parts need the same state and actions, scope a provider to that interaction. Check whether a proposed fix introduces a second owner, shares state between instances or forces a workflow's rules on unrelated callers.
