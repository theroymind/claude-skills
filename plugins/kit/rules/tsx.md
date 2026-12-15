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

- **One component per file**, small parts of primitive and helper only one page uses (loading or failed state) included.
- **One job.** Describe component in one sentence without "and". Length alone is not the test: long table that renders table is fine.
- **Split when JSX stops reading as outline**: nesting past four levels, five or more styled elements in one return, or same markup shape written twice with different data. When region carries logic of its own, make it named subcomponent in its own folder under parent, with its styles beside it. Keep plain markup inline. Parent's return then reads as list of parts.
- **Compose parts; don't configure by props.** Take `children`, named slots or compound parts, not props that decide what renders.
  - **Shaping prop.** Prop that sets region's text, picks which elements appear, or sets state of child it renders (title, description, button's `disabled`) is structure passed through prop. Caller renders that part itself.
  - **Text is never prop.** `title`, `label`, `description` and other copy caller chooses go in as children of part caller places. Copy every caller shares is written inside component. Accessible name is no exception: no `label` or `title` prop that component turns into `aria-label`. Component passes native attributes through, and caller writes `aria-label`, `aria-labelledby`, `placeholder` or `alt` itself.
  - **Behaviour prop.** Prop that feeds behaviour component owns is fine: focus key, id it loads data for, handler on its own input. Judge props by what they do, not how many there are.
  - **Slot in disguise.** Generic name (`Card`, `Panel`, `Row`) with content-shaped props (`label`, `content`, `icon`), or internal `renderX` that picks element, is slot caller should own.
  - **Compound components.** For component with several regions, use compound components (`<Modal.Header>`, `<Modal.Body>`, `<Modal.Actions>`). Parent owns shared state and behaviour and passes them to its parts through context. Caller assembles parts and sets each one's content and state directly.
  - **Parts serve caller.** Compound exists so call site is easy to read and change. Make part only where caller makes choice: places, omits, swaps or fills it. Fixed layout, dividers and copy every caller shares stay inside part that owns them; class name on region does not make it part. Use fewest parts that still read as outline: dozen parts for one card is worse than one component.
  - **Part is not prop in disguise.** Part that takes no children and reads context only to print value caller already holds (`<ProductCard.Price />`) hides content behind context. Empty check or class name it wraps does not earn it, and neither does caller being free to omit it. Caller writes value itself.
  - **Layout stays in root.** Part every caller renders in same place is layout, not choice. Root renders it; content goes in through children or slot.
  - **One caller, fixed layout.** When one caller renders fixed layout, keep one component and extract only pieces with logic of their own. Don't build compound.
  - **No wrappers.** Never wrap one compound component in another. When component renders parts that already compose, delete wrapper and move what it added into those parts.
- **Decide, then draw.** Component that picks which of several things shows from fetched data and state does not also draw them. Pure function returns named outcome (`nextStep(order, now)`), hook gathers data and returns that outcome with its actions, and one component `switch`es on it to display-only components that take data and callbacks. Dismissals and in-flight state live in hook.
- **Props say what component does**, not where caller is: `density="compact"`, not `isInSidebar`.
- **One line per conditional branch**: `{isEmpty && <ListEmpty />}`, not large inline block.
- **Hooks or compound components over render props** and function children, which nest badly and hide structure.

## Where state lives

Climb only when current rung hurts:

1. Inline in component.
2. Custom hook, once state is shared or hides render.
3. Composition with context, once props would pass through three components that don't use them.
4. Store, once shared value changes often: context re-renders every consumer on each change.

- **Provider sits above everything that reads it.** Component that renders its own provider hides its state from siblings, so callers reach in by ref handle (`useImperativeHandle`, `ref.current.reset()`) or mirror state out through callbacks (`onValidChange`, `onCountChange`). Lift provider to common parent. Button outside component becomes part that reads context.
- **One provider per surface.** Component reused across surfaces by `mode` gets one provider per surface, each injecting what differs: how it loads, how it commits. Shared state has no `mode`. Rule that differs is injected function (`isComplete`), never flag (`skipChecks`). Providers that wire same hooks are not duplication: each wires what its surface needs and still slots into same compound parts.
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
