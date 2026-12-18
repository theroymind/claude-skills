# Weaving follow-ups

Private rehearsal material. The [request](request.md) and both pilot builds stay unchanged. Weaving informed the guidance. Keep the changes and [reference snapshots](snapshots.mjs) on the host. Exclude them from the blind comparison.

## Independent changes

Start each from a new copy of `original`. The [case sequence](cases.mjs) also retains the two other formula regressions in [changes.mjs](changes.mjs), `waste` and `pairs`. Check all unaffected stations throughout.

| Snapshot | Prompt |
|---|---|
| `minimum` | All wool orders now require at least two skeins. Keep linen unchanged. Update both preview and order. |
| `bar` | Move the three Order buttons into one bar above the stations, in the order Birch, Ash, Elm. Keep each preview and Add button with its station. Each order still sends that station’s current metres and skeins. |
| `totals` | Under the stations, add a live line in the format “All looms · 3 m · Skeins 3” that sums the three stations. Add a native button “Order all” that sends one POST per loom in the order Birch, Ash, Elm, each with the same body as that loom’s own Order button. |
| `silk` | Add a fourth station, Oak, using silk. Silk is ordered in spools. One spool covers three metres and every silk order includes one spare spool. Show “Oak · 1 m · Spools 2” and send loom, metres and spools. Leave the other stations and their orders unchanged. |

## Progressive changes

Start with `original`. Each row uses the working result of the previous row. In a rehearsal with a maintainer, show only the current prompt.

| Snapshot | Prompt |
|---|---|
| `birch` | Move Order Birch above its preview. Keep Add Birch at the station. Leave Ash and Elm as they are. |
| `batch` | Keep Order Birch above its preview. Below the stations show a live sum like “All looms · 3 m · Skeins 3”. Add “Order all” to send one copy of each current individual order in Birch, Ash, Elm order. |
| `oak` | Add Oak after Elm using wool. Include it once in the display, total and Order all, last in the batch. |
| `guard` | Birch starts uncalibrated. Show “Birch calibration · Required” and a “Calibrate Birch” toggle at the station. When calibrated, show “Birch calibration · Ready”. Indicate the toggle’s pressed state. While required, Order Birch sends nothing and Order all skips Birch but orders Ash, Elm and Oak in order. Totals still include Birch. Calibration restores both routes until toggled off. |
| `toolbar` | Add the same status and a second toggle “Calibrate Birch from toolbar” above the stations. Either control must immediately update both displays, pressed states and both order paths. |

The rehearsal uses skip semantics to test unaffected callers during a blocked order. Silk stays independent so totals always have a single unit. All members remain visible.

## Evidence

Before editing, predict the owner and affected callers. Compare the resulting [saved sources](../../build-ui-transfer-react/README.md#private-offline-replay) with their parent. Look for edits outside that prediction, changes to state ownership, repeated rules, new mode props, extra membership lists and numbers recovered from formatted text. Record surprise and repair separately from [browser behaviour](exercise.mjs). See the [results](../../results-summaries/frontend-generation/rehearsal/SUMMARY.md).
