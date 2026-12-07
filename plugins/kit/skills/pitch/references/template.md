# Pitch template

## Shape

```markdown
# <Area>: <the change in a few words>

Supports <ticket link>[, and follows <related ticket link>].

## Pitch

<Problem, 3 sentences: what exists, how many ways it is built, the visible failure a wrong site causes.>

<Promise, 2 sentences: the one shape, and what call sites stop doing.>

<Bound, 1 sentence: what does not change.>

## Before

<mermaid flowchart TD>

<Caption, 1 line.>

## After

<mermaid flowchart TD>

<Caption, 1 line.>

## Contract                 (optional)
## Behavior                 (optional)

## Rules

* <invariant>

## Alternatives             (optional)
## What this cleans up      (optional)
## Open questions           (optional)
```

## Core sections

- **Title.** The area, a colon, and the change, such as "Report exports: one export gate".
- **Supports line.** Links the tickets, so the body never repeats their context.
- **Pitch.** The problem names a failure a user or a dev can see, such as "a site that forgets the check stays clickable". The bound says what does not change, such as "No export fails where it works today", so the reader knows the risk is low.
- **Before.** One node for each source of the split, labelled `name: what it checks`. Edges go to the groups of sites, with their counts. The caption gives the verdict in two short sentences, such as "Four sources. No site checks every rule."
- **After.** The one source, the parts that consume it, and the groups of sites. The caption says what each site now imports.
- **Rules.** The invariants that stop the split from coming back. Each one is a check a reviewer can apply to a diff.

## Optional sections

| Section | Include when | Content |
|---|---|---|
| Contract | The change adds a type, an API or a state model. | The type in a code block, then the precedence order as a numbered list when several inputs can match. |
| Behavior | Consumers react differently to the same input. | A table with one row for each type of consumer and one column for each input. Cells say what the consumer does, such as hide, disable or skip. |
| Alternatives | A reviewer will propose another obvious shape. | One or two shapes that were not chosen. Give each a bold name and one or two sentences on why it loses. |
| What this cleans up | The change deletes code. | One line that lists the symbols, props and patterns that go away. |
| Open questions | A decision is still open. | One bullet for each question. Each states the plan's default, then asks whether it is acceptable. |

## Left out

- **Delivery.** MR order, flags and rollout go in tickets.
- **Trade-offs.** These pitches cut duplication, so the cost is usually nothing. A real cost goes in the Bound or in an Open question.
- **File paths, line numbers and timelines.** The doc is frozen, so they go stale first.

## Checks

- Every count is from a search done in step 1.
- Each caption fits on one line.
- Headings are plain nouns.
- The doc fits about one screen. To cut, merge rows or drop an optional section before you shorten the Pitch or the Rules.

## Example

````markdown
# Report exports: one export gate

Supports [APP-120](https://tracker.example.com/APP-120).

## Pitch

A report export can be blocked for three reasons: the user's role, the account plan, or maintenance mode. Today four helpers check different sets of these reasons, and each button wires the result by hand. A button that forgets the wiring starts an export during maintenance.

One hook will own every reason. Export buttons call it inside themselves, so report pages do no wiring.

No export is blocked where it works today.

## Before

```mermaid
flowchart TD
  H1["canExport: role + plan"] --> A["9 buttons hide"]
  H2["exportBlockedReason: plan + maintenance"] --> B["5 buttons disable by hand"]
  H3["isMaintenance: maintenance only"] --> C["Scheduled exports skip"]
  H4["Maintenance flag"] --> D["Export menu reads it directly"]
```

Four sources. No site checks every reason.

## After

```mermaid
flowchart TD
  G["useExportStatus: one status"] --> EB["ExportButton"]
  EB --> P["Report pages: no wiring"]
  G --> S["Scheduled exports skip"]
```

One source. Each site imports the hook or the button.

## Contract

```ts
type ExportStatus =
  | { type: "available" }
  | { type: "hidden" }
  | { type: "disabled"; reason: "plan" | "maintenance" };
```

The first match wins:

1. Role not allowed: `hidden`.
2. Plan has no exports: `disabled`, `plan`.
3. Maintenance on: `disabled`, `maintenance`.
4. Otherwise: `available`.

## Rules

* No site reads the maintenance flag or the plan for exports.
* Report pages pass only their own state, such as `isEmpty`.

## Alternatives

**A provider.** It needs a mount at each root. Exports read as allowed wherever the mount is missing.

## What this cleans up

`canExport`, `exportBlockedReason`, `isMaintenance`, and every hand-wired `disabled` prop on export buttons.

## Open questions

* A scheduled export that starts just before maintenance runs to the end. Is that acceptable?
````
