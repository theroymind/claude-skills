---
type: task
status: completed
feature: frontend-diagnostics
scope: large
review: pending
depends_on: [resolve-prop-spreads]
summary: "Lead with the consumer and show distinct sites, guards and reads for each route."
created_at: 2026-12-18T05:40:30Z
updated_at: 2026-12-18T05:50:40Z
---

# Make the decision easy to find

## Acceptance criteria

- [x] Give a reviewer a compact grouped view and a way to inspect individual routes. Keep distinct bindings, sites, uncertainty and meaningful differences recoverable.
- [x] File selection retains callers and unchanged consumers. Locate the author check and the native Close handler along with intermediary reads. Leave ownership to the reviewer.
- [x] Show render guards on transfers and reads with source positions and branch polarity. Expose enough evidence to connect the two original mute sites to the DM condition. Never promise reachability.
- [x] Test repeated calls, same-line sites and conditional branches outside the composer. Preserve partial results, deterministic output, budget and failure signals.

## Verification

At the initial implementation, all 19 tracer tests passed with the pinned tools. The prop fixture passed typecheck. The [CLI guide](../../../../plugins/kit/evals/sources/prop-tracing/README.md) explains the new view and machine output. The ThreadPanel index shows the native handler and author comparison within its four rows. Before the rewrite the two mute routes share a group with separate Sidebar sites. A later guarded render among twenty identical calls and a ninth guarded button on one line remain visible. Check the JSON for all matching sites.

Two extra probes need review before the verdict. An explicit child can replace a spread children value and an undefined argument can trigger a default parameter.
