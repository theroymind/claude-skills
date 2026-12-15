# Web frontend

Extra items `review` walks when change touches browser UI code: React, Vue, Angular or Svelte components, templates, and hooks, composables, services and stores they use. Each section joins lens of same name. Every candidate goes through Verify like any other. UI drawn by game or native engine is not covered here.

## Correct

- **Mirrored state.** Value that already lives in props or inputs, fetched data or URL, copied into local state (`useState`, `ref`, component field, signal) and kept in sync by effect, watcher or `ngOnChanges`. Copy is stale for one render after every change, and refetch overwrites what user typed. Propose deriving it where it's read: render body, `computed`, `computed()` signal or pipe. When user edits it, hold only draft and reset it from source's identity.
- **Failure shown as empty.** Loading or failed request rendered same as no data: total of `0`, empty list, blank field user can save. Propose rendering loading, failed and loaded on purpose, and keeping unknown as unknown until component that displays it. Money or count field never defaults to `0` in shared hook, composable, service or context.
- **Reload as refresh.** Page reload or full navigation standing in for refetch. It throws away user's other state and is only as fast as whole app's boot. Propose refetching query, or writing result into client cache or store.
- **Subscription without teardown.** Listener, interval, observable subscription or watcher started by component and never released when it unmounts or is destroyed: effect with no cleanup, `subscribe` with no `takeUntilDestroyed` or `async` pipe, `watch` or `addEventListener` with no matching stop in `onUnmounted`. Each mount adds another, and old ones write to state that is gone. Propose returning cleanup, or tying it to component's lifetime.

## Modular

- **Scattered state.** One feature's state and behaviour spread across many small hooks, composables, services or stores that each component wires together. Signs: component calling several of feature's hooks, hooks taking each other's return values as arguments, same set of calls repeated in sibling components. Component has become owner by accident, and every consumer repeats wiring. Name concept they share. Propose one hook or composable with small interface, or store scoped to feature and provided by its root component: zustand store in context, Pinia store, or Angular service provided at that component.
- **Import against layers.** Shared module or UI primitive that imports screen or app shell, or one screen that imports another. Propose moving what both use down to module, or passing it in from layer above.
- **Handle into sibling's state.** Method component exposes so caller can drive its state (`reset`, `validate`), through `useImperativeHandle`, `defineExpose`, `@ViewChild` or `bind:this`, or callback that copies child's state into parent. Propose provider above both. Don't propose passing sibling's button into child as prop or render prop.

## Performance

- **Query per row.** Row, card or list-item component that runs its own query makes one request per item its parent renders: N+1 split across files. Propose fetching fields in parent's list query, as fragment row declares, and passing each row its slice.
