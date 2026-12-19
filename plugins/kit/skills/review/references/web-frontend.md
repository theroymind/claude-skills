# Web frontend

Extra items `review` walks when change touches browser UI code: React, Vue, Angular or Svelte components, templates, and hooks, composables, services and stores they use. Each section joins lens of same name. Every candidate goes through Verify like any other. UI drawn by game or native engine is not covered here.

## Correct

Follow the [interaction checks](../../../references/frontend-engineering.md#verify-the-interaction) through each entry point. Trace late responses, failed and empty loads, teardown and keyboard access. Check [instance isolation](../../../references/frontend-engineering.md#share-a-draft-across-independently-placed-parts) with two instances open.

- **Writes.** Would the tests catch two choices sending the same value by mistake, or the surface showing the wrong choices or order? If selection changes before submission or while pending, which item gets updated? Try a second click while pending. Check the requested number of writes and the failure path before recommending a lock or feedback.
- **Shortcuts.** [Move, duplicate or remove a control](../../../references/frontend-engineering.md#start-with-explicit-behaviour). Count calls per keypress. Do the hint and accessibility attribute follow the active binding?
- **Bulk actions.** Add a [member](../../../references/frontend-engineering.md#coordinate-a-collection). Trace its preview, total and outgoing request. Does the batch respect eligibility outside the visual provider?
- **Mirrored state.** Value that already lives in props or inputs, fetched data or URL, copied into local state (`useState`, `ref`, component field, signal) and kept in sync by effect, watcher or `ngOnChanges`. Copy lags its source until sync runs, and refetch overwrites what user typed. Propose deriving it where it's read: render body, `computed`, `computed()` signal or pipe. When user edits it, hold only draft and reset it from source's identity.
- **Unknown data.** Look upstream for defaults such as `0` or `[]` that erase request status before the view can display it.
- **Reload as refresh.** Page reload or full navigation standing in for refetch. It throws away user's other state and is only as fast as whole app's boot. Propose refetching query, or writing result into client cache or store.
- **Teardown.** Check framework cleanup as well as explicit unsubscribe calls, including Angular’s `takeUntilDestroyed` and `async` pipe.

## Modular

- **Scattered state.** Which [workflow rule](../../../references/frontend-engineering.md#give-business-rules-a-home) would have to change in multiple callers? Similar hook calls alone prove little.
- **Forwarded props.** Which edit would force an unrelated [intermediary](../../../references/frontend-engineering.md#judge-forwarding-by-responsibility) to change its API?
- **Import against layers.** Shared module or UI primitive that imports screen or app shell, or one screen that imports another. Propose moving what both use down to module, or passing it in from layer above.
- **Handle into sibling's state.** Trace `useImperativeHandle`, `defineExpose`, `@ViewChild`, `bind:this` and callbacks that copy child state out. Test [direct wiring](../../../references/frontend-engineering.md#start-with-explicit-behaviour) before proposing a [scoped provider](../../../references/frontend-engineering.md#scope-state-to-the-interaction).

## Performance

- **Query per row.** Row, card or list-item component that runs its own query makes one request per item its parent renders: N+1 split across files. Propose fetching fields in parent's list query, as fragment row declares, and passing each row its slice.
