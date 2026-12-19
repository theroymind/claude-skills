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

<mermaid flowchart TD, or caller sketch>

<Caption, 1 line.>

## After

<mermaid flowchart TD, or caller sketch>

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

- **Title.** Area, colon, then change, such as "Report exports: one export gate".
- **Supports line.** Link tickets, so body never repeats their context.
- **Pitch.** In problem, name failure user or dev can see, such as "a site that forgets the check stays clickable". In bound, say what does not change, such as "No export fails where it works today", so reader knows risk is low.
- **Before.** One node for each source of split, labelled `name: what it checks`. Draw edges to groups of sites, with their counts. Caption gives verdict in two short sentences, such as "Four sources. No site checks every rule."
- **After.** The one source, parts that consume it, and groups of sites. Caption says what each site now imports.
- **Caller sketches.** When change reshapes UI caller, Before and After hold caller sketches in place of flowcharts: caller as it stands, then chosen sketch. Each caption names same edit and where it lands, such as "Reordering the actions edits the comparison wrapper." and "Reordering the actions edits only the dialog."
- **Rules.** Invariants that stop split from coming back. Each one is check reviewer can apply to diff.

## Optional sections

| Section | Include when | Content |
|---|---|---|
| Contract | Change adds type, API or state model. | Type in code block. Then precedence order as numbered list, when several inputs can match. |
| Behavior | Consumers react differently to same input. | Table with one row per type of consumer and one column per input. Cells say what consumer does, such as hide, disable or skip. |
| Alternatives | Reviewer will propose another obvious shape. | One or two shapes not chosen. Give each bold name and one or two sentences on why it loses. |
| What this cleans up | Change deletes code. | One line that lists symbols, props and patterns that go away. |
| Open questions | Decision is still open. | One bullet per question. Each states plan's default, then asks whether it is acceptable. |

## Left out

- **Delivery.** Put request order, flags and rollout in tickets.
- **Trade-offs.** These pitches cut duplication, so cost is usually nothing. Put real cost in Bound or in Open question.
- **File paths, line numbers and timelines.** Doc is frozen, so they go stale first.

## Checks

- Every count is from search done in step 1.
- Each caption fits on one line.
- Headings are plain nouns.
- Doc fits about one screen. To cut, merge rows or drop optional section before shortening Pitch or Rules.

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
