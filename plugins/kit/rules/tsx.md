---
paths:
  - "**/*.tsx"
  - "**/*.jsx"
---

# React

Apply only to React components and hooks, including hooks without JSX. Other JSX runtimes have their own conventions. Project's `CLAUDE.md` wins where it differs: its design system, data library and store decide concrete components, and its rules on those come first.

## Effects are for what React can't see

- **Derive during render.** Compute value derivable from props and state in body. Don't copy it into state by effect: that copy renders twice and shows stale value for one frame. Step up to `useMemo` only when profile shows computation is expensive.
- **Reset on identity with `key`.** When all of component's state must reset as prop changes, parent renders it with `key={id}`. When only some state resets, store previous prop in state and compare during render: `if (items !== prevItems) { setPrevItems(items); setSelection(null); }`.
- **Run user actions in their handler**, not in effect keyed off flag handler sets. That effect also runs on mount, and again whenever anything else sets flag.
- **Effects subscribe**: window events, `matchMedia`, sockets, timers, observers. Read current value once before subscribing: it may have changed before effect committed. Return cleanup from every subscription.
- **Dependencies are primitives.** Object, array or function literal in dependency array is new every render, so effect runs every render, and loops when it sets state.
- **Ignore stale answers.** Hand-rolled fetch keyed off changing input needs `ignore` flag set in cleanup, or `AbortController`. Query libraries do this themselves.

## Memoization

- **None by default.** Use `useMemo` and `useCallback` only when value feeds another dependency array or memoized child, or when profile shows cost.
- **Stable props for memoized child.** Inline objects, arrays and arrow functions break its comparison every render. Hoist constants to module scope. Hold callbacks with `useCallback`.
- **Find missing memoization with profiler**, not by reading.

## Components

- **Extract for reader.** Extract when name clarifies responsibility or makes parent easier to read, even with one caller. Nesting, length and repeated JSX prompt closer look. Keep table's headings and plain cells together.
- **File placement.** Follow project's convention, including one component per file where required. When choice is open, keep related parts together if that makes next edit easier to follow.
- **Compound regions.** Prefer explicit parts with `children` over named slots such as `footer: ReactNode`, even for fixed layout. Caller places header, body and footer. Each owns its spacing. Structure alone needs no context.
- **Actions in caller.** Keep list of actions visible inside `<DialogFooter>`. `<ForwardDialogActions />` that only hides list makes removing one harder.
- **Fixed choices.** Write `<PriorityButton priority="High" />` once per choice, in order, instead of `priorities.map(...)` around `<Toggle>`. That button owns label, tone, `pressed`, `disabled` and handler. Use `map` for records from data.
- **One instance.** Pass one working instance with state and named actions: `<InvoiceEditor invoice={invoice} />`. Replace long prop list, loose options object and `{...spread}` with it. When several sibling parts need it, pass it once: `<InvoiceDraft.Provider draft={draft}>`. Return it from hook that holds state (`useInvoiceDraft`). Object literal or helper that gathers old props is same prop list. So is hook with long argument list: pass it one or two instances.
- **How far to split.** Name group caller never arranges separately (`<InvoiceDraft.BillingAddress />`). List surface's own actions, as children of frame that holds them. One prop may name choice (`priority="High"`). Split further when controls sit apart, layouts differ or second consumer arrives.
- **Rows in list.** Write row's contents inside its `map`, from small parts that do work, not `<InvoiceRow invoice={invoice} onOpen={open} />`. Make row component when it holds state or editing. When page gets long, cut by region of screen, rows included.
- **Page of regions.** Write page as short list of regions, each in own file. When most regions need same records, filters or actions, put one provider around whole page instead of same prop on each region or provider for some. Provider holds loaded source, shared filters and actions, not value prepared per region. It shows loading and failure once. Region that loads on its own stays outside that check.
- **One data path.** Provider takes route's inputs and calls loading hook itself. Page and regions take no props and read context. Keep totals in hook over that context, not in provider.
- **State beside actions.** Consider grouping larger context value as `{ state, actions }`, so call site shows which reads and which acts: `actions.open(invoice)`. Keep one context until profile shows re-render cost.
- **Variants.** When same classes repeat, or condition picks between class strings, move look into variant of shared component. `<PanelItem>` replaces repeated `className="space-y-2 border-t pt-3"`.
- **Generic shared parts.** Shared component names UI states (`success`, `warning`, `neutral`), never app's (`paid`, `overdue`). Feature maps its status with plain function: `<StatusBadge variant={invoiceVariant(invoice.status)}>`. Skip `InvoiceStatusBadge` that only translates.
- **Values to print.** `<Heading date={date} total={total} overdue={overdue} />` belongs inline, or takes one thing it describes. Pass instance that carries its own action instead of `draft` beside `onResume`.
- **Optional part.** Write `{draft.isTaxable && <TaxRatePicker />}` in caller. Part doesn't hide itself.
- **Caller content.** Write text and icons caller chooses as children: `<Button onClick={save}><SaveIcon />Save</Button>`. Keep fixed copy and icon inside specific action such as `ForwardButton`. Pass native attributes through, including `aria-label`, `aria-labelledby`, `placeholder` and `alt`.
- **Simple values.** Inline field caller holds. `<ProductCard.Price />` that reads context only to print value adds lookup.
- **Behaviour props.** Set `disabled` and `onClick` directly on single button. When sibling choices repeat same wiring, move it into one specific button. Layout that takes `showSave`, `canSave` and `onSave` to configure child button has taken on unrelated job. Let caller place button.
- **Decide, then draw.** When several inputs decide what shows, pure function returns named outcome (`nextStep(order, now)`), hook gathers inputs and returns outcome with its actions, and component `switch`es on it.
- **Props say what component does**, not where caller is: `density="compact"`, not `isInSidebar`.
- **Conditional markup.** Keep simple branches inline. Name a branch when it makes the condition easier to read, as in `{isEmpty && <ListEmpty />}`.
- **Hooks or compound components over render props** and function children, which nest badly and hide structure.

## Where state lives

- **Direct wiring.** Start with local state or custom hook, passed as props. Second button in same component takes same props and needs no provider.
- **Guarded action.** Button and shortcut call same `draft.save`. Check validity and pending state there, even when button is disabled. Bind shortcut once, in action's owner.
- **Forwarded props.** Keep `ThreadPanel.onClose` even when header calls it. Move `currentUserId` used only for edit eligibility to owner of message editing. Bundling props in `config` leaves dependency in place. Number of layers alone never calls for context.
- **Shared behaviour.** When parts caller places separately need same state, put provider at their narrowest common ancestor. Two instances stay independent. Never expose state through `useImperativeHandle` or mirror it out through `onValidChange`. Consider store with selectors when frequent context updates are costly.
- **Same instance.** Calling custom hook twice creates two states. When batch action and descendants share draft, create it in caller and pass it into provider.
- **Surface rules.** When workflows share parts but load, validate or save differently, give each its own provider behind same interface. Avoid shared `mode` switch or `requiresApproval` flag.
- **Context exposes actions, not setters.** Value is state plus named actions (`addRow`, `clear`). Raw setter (`setIsLoading`) lets any consumer break what owner keeps true.

## Async UI

- **Render loading, failed and loaded on purpose.** `data?.rows ?? []` satisfies type, but empty table is not error message. List that can be empty has empty state.
- **Block second write** while first is in flight, show it on control, and allow retry after failure. Skip lock when requirement is one request per click.
- **Read latest after `await`.** Handler keeps values from render that created it. Before next save, read from owner of state, such as store or query cache.
- **Declare `type` on buttons inside `<form>`**, and call `preventDefault()` in form's `onSubmit`. Default `type="submit"` reloads page, and jsdom doesn't navigate, so specs pass anyway.
- **Keys are stable ids.** Index key is wrong for any list that is filtered, sorted, paginated or edited, or whose rows hold state: state follows position, not item. With no id, derive one from content.
- **Window long lists** when rows routinely reach hundreds, or each row runs its own query or draws something heavy.

## Accessibility

Use native controls with accessible names and visible focus. Associate labels with `htmlFor`. A custom button needs `role="button"`, `tabIndex={0}` and Enter and Space handlers. Prefer native HTML. Avoid redundant ARIA, bind state attributes to live values and check that labelled IDs render. Never hide focusable elements from assistive technology. Use `alt=""` for decorative images.

## Tests

- **Query interactive elements by role**: `getByRole("button", { name: /save/i })`. `getByText` on button passes when it is `div` no keyboard reaches. Use `ByText` for static copy, and `ByTestId` only where no accessible handle exists.
- **Render children real.** Mock only what can't mount in test environment, such as canvas or map. Seed data through network or data provider, not by mocking generated query hook.
- **Never mock unit under test**, including hook that holds all of component's logic.
- **Make each assertion able to fail** when named behaviour breaks. Not value captured before action, not what mock was configured to return, not synchronous check wrapped in `waitFor`.
- **Test each action through its control.** Test fails when action does nothing, including close, retry and dismiss.
- **Test what branches**: conditional rendering, handlers, derived values, hooks, error and empty paths. Component that only maps props to markup needs no spec.
