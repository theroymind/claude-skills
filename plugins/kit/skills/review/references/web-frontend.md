# Web frontend

Extra items `review` walks when change touches browser UI code: React, Vue, Angular or Svelte components, templates, and hooks, composables, services and stores they use. Each section joins lens of same name. Every candidate goes through Verify like any other. UI drawn by game or native engine is not covered here.

## Correct

- **Bypassed action.** Trace every way to save, including shortcuts. A disabled button alone leaves other paths open. Check that the same action guards invalid and pending writes. With two editors open, follow each control to its own draft and pending state.
- **Mirrored state.** Value that already lives in props or inputs, fetched data or URL, copied into local state (`useState`, `ref`, component field, signal) and kept in sync by effect, watcher or `ngOnChanges`. Copy is stale for one render after every change, and refetch overwrites what user typed. Propose deriving it where it's read: render body, `computed`, `computed()` signal or pipe. When user edits it, hold only draft and reset it from source's identity.
- **Failure shown as empty.** Loading or failed request rendered same as no data: total of `0`, empty list, blank field user can save. Propose rendering loading, failed and loaded on purpose, and keeping unknown as unknown until component that displays it. Money or count field never defaults to `0` in shared hook, composable, service or context.
- **Reload as refresh.** Page reload or full navigation standing in for refetch. It throws away user's other state and is only as fast as whole app's boot. Propose refetching query, or writing result into client cache or store.
- **Subscription without teardown.** Listener, interval, observable subscription or watcher started by component and never released when it unmounts or is destroyed: effect with no cleanup, `subscribe` with no `takeUntilDestroyed` or `async` pipe, `watch` or `addEventListener` with no matching stop in `onUnmounted`. Each mount adds another, and old ones write to state that is gone. Propose returning cleanup, or tying it to component's lifetime.

## Modular

- **Scattered state.** When consumers each wire the same hooks, composables or services together, identify the responsibility they repeat. Give it one owner with a small interface. Keep direct wiring when one owner already connects its controls clearly.
- **Workflow rules.** A business rule can need an owner on first use. A contract provider can enforce approval and saving behind the same draft interface as ordinary documents. Keep approval status and requests with contract parts. Similar hook calls in the two providers are fine. A common `requiresApproval` flag would spread the contract rule.
- **Forwarded props.** Ask which change would force the intermediary's API to change. Moving Close to the footer preserves `ThreadPanel.onClose`. Allowing moderators to edit messages should leave the panel alone. If it forwards `currentUserId` solely for that decision, let the owner of editing resolve the user. Path length alone warrants neither a finding nor context.
- **Import against layers.** Shared module or UI primitive that imports screen or app shell, or one screen that imports another. Propose moving what both use down to module, or passing it in from layer above.
- **Handle into sibling's state.** Trace `useImperativeHandle`, `defineExpose`, `@ViewChild`, `bind:this` and callbacks that copy child state out. Lift state to the nearest common owner. A button and shortcut wired in one editor can call `draft.save` directly. For independently placed controls, put a provider above the readers within each interaction, such as the forwarding dialog including its footer. Expose named actions and keep the recipient local to forwarding.

## Performance

- **Query per row.** Row, card or list-item component that runs its own query makes one request per item its parent renders: N+1 split across files. Propose fetching fields in parent's list query, as fragment row declares, and passing each row its slice.
