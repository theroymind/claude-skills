---
paths:
  - "**/*.tsx"
  - "**/*.jsx"
  - "**/use*.ts"
  - "**/use*.js"
---

# React

How to write React components and hooks that render once per change and read as outline. Project's `CLAUDE.md` wins where it differs: its design system, data library and store decide concrete components, and its rules on those come first.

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

- **Extract for the reader.** Nesting, length and repeated JSX prompt a closer look. Keep table headings and plain cells together for a column move. Extract `EditableDocumentTitle` to keep focus, validation and cancellation together.
- **File placement.** Follow the project's convention, including one component per file where required. When the choice is open, keep related parts together if that makes the next edit easier to follow. Give a component its own file when it makes a responsibility easier to find.
- **Readable compositions.** A single caller and no new logic are fine. Extract `ForwardMessageComposer` when picker and formatting controls obscure the dialog. Keep the action list visible inside `<DialogFooter>`. A `<ForwardMessageDialogActions />` that only hides the list makes removing Save Draft harder.
- **Compound regions.** Prefer explicit parts with `children` over named slots such as `footer: ReactNode`, even for a fixed layout. The caller places header, body and footer. Each can own its spacing and dividers. Structure alone needs no context.
- **Caller content.** Write caller-chosen text and icons as children, as in `<Button onClick={save}><SaveIcon />Save</Button>`. Keep fixed copy and icon inside a specific action such as `ForwardButton`. Pass native attributes through so the caller writes `aria-label`, `aria-labelledby`, `placeholder` or `alt` directly. Avoid a custom `label` or `title` prop even for accessible names.
- **Simple values.** Inline a field the caller holds. An empty check, class name or option to omit `<ProductCard.Price />` cannot justify reading context just to print it. A part with an interaction, such as an author preview, can own a fixed label or accept a caller-chosen trigger as children.
- **Behaviour props.** Keep inputs to behaviour the component owns, such as `onKeyDown` on an input. Set `disabled` and `onClick` directly on the button. A layout taking `showSave`, `canSave` and `onSave` to configure a child button takes on an unrelated responsibility. Let the caller place the button.
- **Decide, then draw.** Component that picks which of several things shows from fetched data and state does not also draw them. Pure function returns named outcome (`nextStep(order, now)`), hook gathers data and returns that outcome with its actions, and one component `switch`es on it to display-only components that take data and callbacks. Dismissals and in-flight state live in hook.
- **Props say what component does**, not where caller is: `density="compact"`, not `isInSidebar`.
- **Conditional markup.** Keep simple branches inline. Name a branch when it makes the condition easier to read, as in `{isEmpty && <ListEmpty />}`.
- **Hooks or compound components over render props** and function children, which nest badly and hide structure.

## Where state lives

- **Direct wiring.** Keep state local or group it in a hook. When one editor wires a Save button and shortcut, both call the same `draft.save`. Guard invalid and pending writes there, even when the button is disabled.
- **Forwarding.** Judge each prop by the component's responsibility. Keep `ThreadPanel.onClose` even if a header calls it. Move a `currentUserId` used solely for edit eligibility to the owner of message editing. Try direct composition or an existing owner before adding context. Bundling unrelated props in `config` leaves the dependency intact. No path length dictates a provider.
- **Shared behaviour.** Lift state above its readers instead of exposing a ref handle (`useImperativeHandle`) or mirroring child state through `onValidChange`. When independently placed parts coordinate, put a provider at their narrowest common ancestor. Toolbar and footer Save controls read the nearest draft. Give each editor its own instance. Consider a store with selectors if frequent context updates are costly.
- **Surface rules.** When workflows share parts but differ in how they load, validate or save, let each provider supply those operations behind the same interface. `ContractDraftProvider` supplies approval checks and saving even on first use. Keep approval status and requests with contract parts. Similar hook wiring in `DocumentDraftProvider` is fine. Avoid a shared `mode` switch or `requiresApproval` flag.
- **Context exposes actions, not setters.** Value is state plus named actions (`addRow`, `clear`). Raw setter (`setIsLoading`) lets any consumer break what owner keeps true.

## Async UI

- **Render loading, failed and loaded on purpose.** `data?.rows ?? []` satisfies type, but empty table is not error message.
- **Empty state.** List that can be empty has empty state. Fixed array, such as set of tabs, does not.
- **Disable control that starts write** while write is in flight, and until inputs it needs are filled. Spinner alone doesn't block second click.
- **Declare `type` on buttons inside `<form>`**, and call `preventDefault()` in form's `onSubmit`. Default `type="submit"` reloads page, and jsdom doesn't navigate, so specs pass anyway.
- **Keys are stable ids.** Index key is wrong for any list that is filtered, sorted, paginated or edited, or whose rows hold state: state follows position, not item. With no id, derive one from content.
- **Window long lists** when rows routinely reach hundreds, or each row runs its own query or draws something heavy.

## Accessibility

- **Clickable things are buttons and links**, never `<div onClick>`. Element that truly can't be one needs `role`, `tabIndex={0}`, and Enter and Space handlers.
- **Name every control**: associated `<label>`, `aria-label` on icon-only button naming action not icon, `alt` on images (`alt=""` when decorative).
- **No ARIA that native HTML already says.** No `role="button"` on `<button>`, no `aria-label` repeating visible text, no `aria-hidden` on anything focusable. Bind `aria-expanded`, `aria-selected` and `aria-checked` to state. Point `aria-labelledby` at id that renders.

## Tests

- **Query interactive elements by role**: `getByRole("button", { name: /save/i })`. `getByText` on button passes when it is `div` no keyboard reaches. Use `ByText` for static copy, and `ByTestId` only where no accessible handle exists.
- **Render children real.** Mock only what can't mount in test environment, such as canvas or map. Seed data through network or data provider, not by mocking generated query hook.
- **Never mock unit under test**, including hook that holds all of component's logic.
- **Make each assertion able to fail** when named behaviour breaks. Not value captured before action, not what mock was configured to return, not synchronous check wrapped in `waitFor`.
- **Test what branches**: conditional rendering, handlers, derived values, hooks, error and empty paths. Component that only maps props to markup needs no spec.
