# Variants

Variant is one of several forms of same concept: ways to run session, payment methods, storage backends, sign-in providers, unit types. Variants share concept's concerns, such as who owns its state and how it starts, updates, saves, fails and stops. Each concern that variant handles its own way is branch somewhere in code. Design's cost is number of places next variant touches.

## Shapes

How variant differs from others, cheapest first:

- **Data.** Same code with other values: row in table, config entry, parameter. New variant touches one place.
- **Part.** Same code with part swapped or left out, passed in by caller: solo play as host without port, cache without backing store. There is one path, and part is its only variation.
- **Type.** Behaviour that is truly different: union, interface or trait whose variants each carry concept's operations. Give each variant's operations one home, such as one file, one implementation or one table keyed by type. New variant then adds home, not case at every branch.

Never add **parallel path**: second constructor, flow, save loop or `has_x` branch beside first. Each later concern is then written once per path, and paths drift.

## Table

When change adds variant beside existing ones, fill this table before choosing shape. Use one row per variant, existing ones and new one, and one column per shared concern. Drop columns that don't apply, and add domain's own.

| Variant | Owns the state | Start | Update | Save | Fail | Stop |
|---|---|---|---|---|---|---|

- **Each cell that differs between rows is branch.** For each one, choose cheapest shape that removes it, or write reason it stays, such as cost avoided.
- **Existing variant as special case.** Ask whether existing variant is new one with part left out. Write down answer, and reason when it is no.
- **Next variant's cost.** Name next variant project's ideas or roadmap bring. Count places it touches in chosen shape. Shape that branches on variant's type in more than two places fails.

## Signals in code

- **Repeated type test.** Same `switch`, `if x.type ==`, `instanceof` or type test on one type in more than two places.
- **Optional core field.** Field (nullable, `Maybe`, `has_x`) checked across many functions, because one variant leaves it empty.
- **Twin constructors or flows.** Two constructors or two flows, such as save, pause or shutdown, for one job, one per variant. One may do extra setup other's callers live without.
- **Union of near-twins.** Union or interface over two near-twin types, branched on at each use. Wrapping split in safer type is same split, not fix.
