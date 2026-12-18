---
type: task
status: completed
feature: frontend-generation
scope: medium
review: pending
depends_on: [build-react-transfer-case]
summary: "Rehearse the protocol on one follow-up and check that the case can expose a structural mistake."
created_at: 2026-12-18T17:55:45Z
updated_at: 2026-12-18T20:05:37Z
---

# Pilot the React case

## Description

Run the React case with current kit and no kit, then give each build one follow-up through a fresh maintainer. Use saved outputs or unpaid sessions, with the full record format. Grow the case only when it is too small to expose a mistake, never because one condition lost. Review the pilot record because a case every condition passes the same way makes the comparison inconclusive.

## Files

- plugins/kit/evals/build-ui-transfer-react/
- plugins/kit/evals/sources/frontend-transfer/
- plugins/kit/evals/results-summaries/frontend-generation/

## Acceptance criteria

- [x] The pilot runs current kit and no kit on the React case with one follow-up.
- [x] Each maintainer predicts the rule’s owner before editing.
- [x] The record states whether either condition produced a structural mistake or a failed follow-up.
- [x] When neither did, the record states whether the case grows and why.
- [x] The record lists each protocol defect for the freeze.
- [x] The comparison excludes the pilot follow-up and the pilot builds.
- [x] Hand check: Eric reads one pilot build per condition and says where the shared rule lives.

## Guided reading

**Assisted reading passed.** On 18 December 2026, Eric confirmed the pass for [both original builds](../../../../plugins/kit/evals/results-summaries/frontend-generation/pilot/README.md) at `23ebbd2` after walking through the [React composition decisions](../../frontend-guidance/tasks/settle-composition-examples.md#discussion). The walkthrough located the shared count in A’s `Station` and B’s `skeinsNeeded`. The [pilot record](../../../../plugins/kit/evals/results-summaries/frontend-generation/pilot/SUMMARY.md) keeps this check separate from the maintainers’ independent predictions.

### Follow one order

Birch enters three metres. Wool covers two metres per skein, so rounding up gives two. The pilot change adds one spare after rounding. The preview and the POST must both say three skeins while the entered length stays at three metres. Ash follows the same rule. Elm uses linen and stays unchanged.

| Original | Where the count comes from | Who places the controls |
| --- | --- | --- |
| A | [Station](../../../../plugins/kit/evals/results-summaries/frontend-generation/pilot/A/initial/src/Board.tsx#L11) derives `skeins` from its local length and the yarn’s coverage. The preview and `order()` use that one value. | `Board` chooses the stations. `Station` places both buttons once for all three. |
| B | [skeinsNeeded](../../../../plugins/kit/evals/results-summaries/frontend-generation/pilot/B/initial/src/useYarnOrder.ts#L8) calculates the count. Each call to `useYarnOrder` has its own length and uses the result for both the summary and the POST. | [Board](../../../../plugins/kit/evals/results-summaries/frontend-generation/pilot/B/initial/src/Board.tsx#L12) places each button beside its own station’s summary. |

### Try a layout change

Move **Order Birch** above its preview and leave the other two stations alone. In B, move the button in the first fieldset and keep `birch.order`. In A, moving the button inside `Station` moves it for everyone. A keeps a uniform layout easy to maintain. B gives the caller more freedom at the cost of repeating the fieldsets. This is a design walkthrough. The pilot tested the calculation change only.

Neither build uses a compound component. Both fit the [direct wiring guidance](../../../../plugins/kit/references/frontend-engineering.md#start-with-explicit-behaviour). If the caller needs to arrange parts independently, an API could look like this.

```tsx
<Station.Root loom="Birch">
  <Station.Order label="Order Birch" />
  <Station.Preview />
  <Station.Add label="Add Birch" />
</Station.Root>
```

The caller chooses order and wording. Keep the project’s plain-text button labels. If separately placed parts need the same length and actions, give each root its own order state. The rule still has one definition. A single shared length for the whole board would couple Birch to Ash and Elm.
