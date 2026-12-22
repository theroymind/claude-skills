---
paths:
  - "**/*.ts"
  - "**/*.tsx"
---

# TypeScript

Follow the project's `CLAUDE.md`, lint rules and formatter. Use this guidance where the project leaves a choice.

## Keep checker on

- **`unknown` over `any`.** Narrow it with type guard, or parse it with project's schema library at boundary. `any` turns checking off, and failure shows up somewhere unrelated.
- **No non-null `!`.** It turns type error into runtime `TypeError` far from line that caused it. Use instead, in this order: type guard, early return, optional chaining with real fallback, schema parse.
- **`as X` only where you know something compiler can't.** Parse data from outside process; never cast it. `as unknown as X` exists to defeat compiler objection and is almost always wrong. `as const` is different operator and is fine. Test fixtures may assert deliberately partial type.

## Closed sets

- **Name domain values.** Follow the project’s convention for enums or `as const` objects. For an object, derive the union with `type Status = (typeof STATUS)[keyof typeof STATUS]`.
- **Discriminated unions for values of several types.** Switch on tag, with `never` check in `default` branch. New member then fails to compile until every switch handles it.

## Promises

- **Handle rejected promises.** Handle failure where the app can respond, or propagate it to a caller that will. If a callback's result is ignored, handle rejection in the callback unless the operation already does. `void` only discards the result.
- **When a write needs an in-flight guard**, clear it in `finally` so a rethrow or early return still allows retry.

## Files

- **One concept per file.** When file declares values, types and functions for several concepts, split it by concept caller imports. Keep declarations together only when they are few, small and built from each other.

## Names

- **Spell names out.** Not `cfg`, `res`, `req`, `btn`, `idx`, `val`, `arr`, `obj`, `msg`, `tmp`. Single letter is fine in one-line callback, and `e` in `catch`. Abbreviations team says out loud (`id`, `url`, `api`) are words.
- **Name booleans as predicates**: `isLoading`, `hasError`, `canEdit`, `shouldRetry`. Bare `loading` or `open` reads as value. Third-party props you don't control keep their names. Name what value checks: `hasStock`, not `isPaid`, when it reads inventory.
- **Domain words over placeholders.** Not `data`, `item`, `result`, `thing`, `handleThing` where domain has word. Rename at destructure: `const { data: patients } = usePatientsQuery()`.
- **Follow siblings.** Read file and folder new name lands in first. Flag added beside `markX` and `resetX` is `markY`, not `recordY`.
