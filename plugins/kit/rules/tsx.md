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

Use kit’s [frontend engineering standard](../references/frontend-engineering.md) for portable decisions. Its links below resolve from kit’s `rules/` folder. In a project copy they resolve nowhere, so load `kit:ui` and follow its link to the standard. Each anchor names the section to read.

- Follow project file conventions. Judge [extraction](../references/frontend-engineering.md#let-each-file-explain-its-own-decisions) by what the reader gains.
- Use `children` for [caller content](../references/frontend-engineering.md#separate-behaviour-from-presentation) and [compound regions](../references/frontend-engineering.md#compose-dialog-regions-explicitly). Pass native attributes through, including `aria-label`, `aria-labelledby`, `placeholder` and `alt`.
- Keep [display decisions](../references/frontend-engineering.md#verify-the-interaction) testable outside JSX. A hook can gather inputs and return the outcome and actions.
- **Props say what component does**, not where caller is: `density="compact"`, not `isInSidebar`.
- **Conditional markup.** Keep simple branches inline. Name a branch when it makes the condition easier to read, as in `{isEmpty && <ListEmpty />}`.
- **Hooks or compound components over render props** and function children, which nest badly and hide structure.

## Where state lives

- Start with local state or a custom hook and [direct wiring](../references/frontend-engineering.md#start-with-explicit-behaviour). Pass a [working instance](../references/frontend-engineering.md#sketch-the-caller) as a named prop when it makes the dependency clearer. Check [prop responsibility](../references/frontend-engineering.md#judge-forwarding-by-responsibility) before introducing context.
- For [shared behaviour](../references/frontend-engineering.md#share-a-draft-across-independently-placed-parts), lift state above readers. Avoid `useImperativeHandle` for state access and callbacks that mirror child state. Consider a store with selectors if frequent context updates are costly.
- Calling the same custom hook twice creates separate local state. When [batch actions](../references/frontend-engineering.md#coordinate-a-collection) and descendants share a draft, pass the [specialized instance](../references/frontend-engineering.md#give-business-rules-a-home) through context if needed.
- **Context exposes actions, not setters.** Value is state plus named actions (`addRow`, `clear`). Raw setter (`setIsLoading`) lets any consumer break what owner keeps true.

## Async UI

- [Check request states and writes](../references/frontend-engineering.md#verify-the-interaction). Beware `data?.rows ?? []` hiding a failure.
- **Declare `type` on buttons inside `<form>`**, and call `preventDefault()` in form's `onSubmit`. Default `type="submit"` reloads page, and jsdom doesn't navigate, so specs pass anyway.
- **Keys are stable ids.** Index key is wrong for any list that is filtered, sorted, paginated or edited, or whose rows hold state: state follows position, not item. With no id, derive one from content.
- **Window long lists** when rows routinely reach hundreds, or each row runs its own query or draws something heavy.

## Accessibility

Use [accessible controls](../references/frontend-engineering.md#verify-the-interaction). Associate labels with `htmlFor`. A custom button needs `role="button"`, `tabIndex={0}` and Enter and Space handlers. Prefer native HTML. Avoid redundant ARIA, bind state attributes to live values and check that labelled IDs render. Never hide focusable elements from assistive technology. Use `alt=""` for decorative images.

## Tests

- **Query interactive elements by role**: `getByRole("button", { name: /save/i })`. `getByText` on button passes when it is `div` no keyboard reaches. Use `ByText` for static copy, and `ByTestId` only where no accessible handle exists.
- **Render children real.** Mock only what can't mount in test environment, such as canvas or map. Seed data through network or data provider, not by mocking generated query hook.
- **Never mock unit under test**, including hook that holds all of component's logic.
- **Make each assertion able to fail** when named behaviour breaks. Not value captured before action, not what mock was configured to return, not synchronous check wrapped in `waitFor`.
- **Test what branches**: conditional rendering, handlers, derived values, hooks, error and empty paths. Component that only maps props to markup needs no spec.
