---
type: task
status: completed
feature: frontend-diagnostics
scope: large
review: done
depends_on: [resolve-prop-spreads]
summary: "Lead with the consumer and show distinct sites, guards and reads for each route."
created_at: 2026-12-18T05:40:30Z
updated_at: 2026-12-18T06:03:21Z
---

# Make the decision easy to find

## Acceptance criteria

- [x] Give a reviewer a compact grouped view and a way to inspect individual routes. Keep distinct bindings, sites, uncertainty and meaningful differences recoverable.
- [x] File selection retains callers and unchanged consumers. Locate the author check and the native Close handler along with intermediary reads. Leave ownership to the reviewer.
- [x] Show render guards on transfers and reads with source positions and branch polarity. Expose enough evidence to connect the two original mute sites to the DM condition. Never promise reachability.
- [x] Test repeated calls, same-line sites and conditional branches outside the composer. Preserve partial results, deterministic output, budget and failure signals.

## Verification

At the initial implementation, all 19 tracer tests passed with the pinned tools. The prop fixture passed typecheck. The [CLI guide](../../../../plugins/kit/evals/sources/prop-tracing/README.md) explains the new view and machine output. The ThreadPanel index shows the native handler and author comparison within its four rows. Before the rewrite the two mute routes share a group with separate Sidebar sites. A later guarded render among twenty identical calls and a ninth guarded button on one line remain visible. Check the JSON for all matching sites.

## Independent review

In the first sample, twenty copies of one condition at different columns could hide a different guard. Sample by condition and polarity, keeping coordinates for inspection. The original repros now show both shown and admin on the transfers and locked and canEdit on reads. A possible read retains its own override reason alongside a different one on the transfer. An empty view has no empty sections.

The reworked index lists the author comparison once for three routes and Button.onClick once for six. The details keep the route groups. See [spread repairs](resolve-prop-spreads.md#independent-review) for displaced inputs. All 24 tracer tests passed, including both render orders in the truncation control.
