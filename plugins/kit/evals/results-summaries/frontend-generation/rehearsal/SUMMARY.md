# Offline weaving rehearsal

18 December 2026 · Guidance checkpoint `f36f155`

Both reference boards supported all six independent edits and all five successive edits. Adding Oak after Order all took two lines in each board. Either line could be forgotten, and the browser caught both kinds of omission. This exercise tests the fixtures and checks. Weaving informed the guidance, so these results carry no weight in the blind comparison.

## Correctness

The [React](../../../build-ui-transfer-react/README.md#private-offline-replay) and [Vue](../../../build-ui-transfer-vue/README.md#private-offline-replay) replays each passed 12 working snapshots. Their 207 received orders matched in sequence and body. A separate pending-response probe sent two more per framework. All 19 deliberately broken variants per framework compiled and failed the intended browser observation.

| Snapshot | Parent | Orders per framework | Broken controls rejected in each |
|---|---|---:|---|
| original | starter | 13 | Disconnected Order and incorrect final Elm payload despite a correct preview |
| minimum | original | 16 | Leaked rule, constant Birch preview at 5 m, constant Ash payload at 5 m |
| waste | original | 13 | Changed linen |
| pairs | original | 13 | Changed wool |
| bar | original | 13 | Reversed controls and Ash using Birch’s length |
| totals | original | 16 | Stale total after Add |
| silk | original | 17 | Oak sending skeins |
| birch | original | 13 | Birch Order left below the preview |
| batch | birch | 16 | Batch using Birch’s quantities for Ash |
| oak | batch | 21 | Oak missing from display, total or batch, tested separately |
| guard | oak | 24 | Bulk transport bypass and missing individual guard |
| toolbar | guard | 32 | Independent calibration state in the toolbar |

The [browser checks](../../../sources/frontend-transfer/exercise.mjs) cover rendered previews and native controls, local Add, retained lengths, totals, and the method, path and exact body of every expected order. After Add Birch, Order Ash sent 1 m while Birch had 2 m. The two-skein minimum reached three at 5 m for both wool stations and linen reached five. Silk used 2, 2, 2 and 3 spools at 1–4 m. Its siblings kept their ordinary bodies.

With Birch alone raised to 3 m, the three-station board showed 5 m and 4 skeins. At unequal lengths, the four-station batch sent Birch 3/2, Ash 2/1, Elm 1/1 and Oak 4/2 in that order (metres/skeins). The total was 10 m and 6 skeins.

**Batch policy chosen for rehearsal.** Totals include all four. Uncalibrated Birch sends nothing individually. Order all skips Birch and still sends Ash, Elm and Oak once each. Calibration restores both paths. The station toggle turned calibration on, then the toolbar turned it off and on again at unequal lengths. Both statuses and pressed states agreed after each change. An ineligible member never reached the server in a passing run.

## Design

At `f36f155` both private samples disabled Order while a response was pending. Holding the first response exposed the lost click in both. The revised reference start uses [one calculation and transport](../../../sources/frontend-transfer/orders.ts) per project. The transport logs rejected requests and unsuccessful responses. It has no pending lock, counter or feedback panel. Two clicks sent two correct requests before the first response was released. The browser did not exercise failure recovery.

Each initial station constructs its [React hook](../../../sources/frontend-transfer/react/useStation.ts) or [Vue composable](../../../sources/frontend-transfer/vue/useStation.ts) locally. When the board coordinates stations it constructs the instances and passes them by name. React derives numbers on render. Vue exposes live properties through a reactive object and computes totals from them. The [batch](../../../sources/frontend-transfer/batch.ts) sums those numbers and calls each member’s action. It never parses a label or reconstructs the request. The explicit lineup and the shared collection still have to agree.

## Changeability

The [predictions](predictions.md) came from the fixture author before editing the boards, with the plan visible. I compared each exported source directory with its logged parent in both frameworks. The cost below describes these implementations only. There was no fresh reader or separate repair pass.

| Predicted location | Observed edit and surprises |
|---|---|
| Initial submission handling | The pending lock was real. I also separated the station behaviour from its view and shared the calculation and transport across the fixture sources. That setup work preceded all follow-ups and made the later split easier. |
| Each formula in one place | Only `orders.ts` changed. One count feeds preview and order. |
| Bar and independent totals in Board | Both moved construction out of LoomStation. Its input changed to a working instance. The bar moved Order out too. Totals added `batch.ts`. Neither changed station behaviour. |
| Silk in Oak and the transport contract | Added SilkStation, placed it in Board and widened the payload type. The three existing views and their calculation stayed unchanged. |
| Birch placement in a separate layout | Added BirchStation and changed Board. The initial extraction meant there was no further behaviour to move. Two short layouts avoided a mode flag. |
| Progressive totals in the board | Both layouts needed the instance input this time. The independent aggregation worked unchanged. |
| Oak in membership and presentation | Board alone gained a construction and a placement. No second list, new rule or batch edit. |
| Eligibility in Birch | Board selects specialized construction. BirchStation takes that instance and places BirchCalibration. Only `useBirchStation` guards the action. Ordinary stations and the batch stayed unchanged. |
| Second control in the workspace | Board alone imports and places BirchCalibration again with the same instance. No copied state or new provider. |

## Workflow compliance

Run the linked replays with separate dependency directories and optional new snapshot directories. Compare sources using the parent column. See the [prompts](../../../sources/frontend-transfer/follow-ups.md), [sequence and controls](../../../sources/frontend-transfer/cases.mjs) and [source edits](../../../sources/frontend-transfer/snapshots.mjs). Every check compiled a fresh copy of the unchanged starter. Source directories from two runs matched. No model runner, installed skill, downstream project or live builder was involved.

- Node 26.15.1, npm 11.21.3, agent-browser 0.45.0, local pinned dependencies and loopback. React passed 32 TypeScript checks and esbuild builds, with the existing 1.2 MB warning. Vue passed 32 ESLint and vue-tsc checks and Vite builds. Each count includes the starter, 12 working boards and 19 controls.
- Both exports retained their inventories, no symlinks and no Git ancestry before dependency linking. Both used the required Button label. The advisory scan covered 13 TS/TSX files under the fixture sources and excluded 16 other files including Vue templates. Its one text-prop candidate is the label supplied to BirchCalibration for the project Button. Keep it so the two locations have distinct names. Translation extraction was not tested.
- The [original pilot](../pilot/SUMMARY.md#reproduce) separately passed its 48 orders, rejected both missing-spare cases, accepted the duplicate before the change and rejected the stale request afterward. Its inputs and 12-order sequence remain intact.
- These are immediate local interactions. Background traffic, edits during a multi-request batch, visual quality and live harness isolation remain unverified. No agent reads, improvement in generation or adoption verdict can be inferred.
