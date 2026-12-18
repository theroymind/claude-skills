---
type: task
status: todo
feature: frontend-diagnostics
scope: medium
review: pending
depends_on: [assign-frontend-checks]
summary: "Follow imported components and renamed props across files using TypeScript bindings."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T04:47:12Z
---

# Prototype a read-only TSX prop tracer

## Description

Wait for the [architecture discussion](../../../frontend-quality-handoff.md#decisions-to-discuss-with-eric). If selected, write fixtures first, then build a standalone advisory command with the project’s TypeScript compiler API. The [comparison](../comparison.md#six-boolean-cases) assumed a known function name and used a fixture compiler on PATH. Resolve real component identities and imports from the owning project instead. Follow unchanged values across the project even when only an intermediate file changed.

## Files

- plugins/kit/scripts/trace-props.mjs
- plugins/kit/scripts/trace-props.test.mjs
- plugins/kit/evals/sources/prop-tracing/

## Acceptance criteria

- [ ] Document compiler resolution, selected tsconfig and analyzed files. Report excluded inputs or unsupported projects explicitly.
- [ ] A renamed prop produces one stable path with a file and line per hop.
- [ ] A changed intermediate file exposes the full path to the consumer.
- [ ] Direct button wiring and unrelated same-named components produce no false chain.
- [ ] A local key or class read remains visible alongside forwarding.
- [ ] An unresolved spread or import reports incomplete coverage. Known hops remain visible.
- [ ] A path includes local uses and its consumer without assigning ownership by depth or prop count.
- [ ] A missing dependency produces a distinct failure from a clean scan.
