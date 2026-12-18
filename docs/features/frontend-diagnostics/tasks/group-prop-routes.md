---
type: task
status: in_progress
feature: frontend-diagnostics
scope: large
review: pending
depends_on: [resolve-prop-spreads]
summary: "Lead with the consumer and show distinct sites, guards and reads for each route."
created_at: 2026-12-18T05:40:30Z
updated_at: 2026-12-18T05:46:03Z
---

# Make the decision easy to find

## Acceptance criteria

- [ ] Give a reviewer a compact grouped view and a way to inspect individual routes. Keep distinct bindings, sites, uncertainty and meaningful differences recoverable.
- [ ] File selection retains callers and unchanged consumers. Locate the author check and the native Close handler along with intermediary reads. Leave ownership to the reviewer.
- [ ] Show render guards on transfers and reads with source positions and branch polarity. Expose enough evidence to connect the two original mute sites to the DM condition. Never promise reachability.
- [ ] Test repeated calls, same-line sites and conditional branches outside the composer. Preserve partial results, deterministic output, budget and failure signals.
