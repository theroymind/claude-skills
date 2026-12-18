---
type: task
status: todo
feature: frontend-diagnostics
scope: medium
review: pending
depends_on: [assign-frontend-checks]
summary: "Follow imported components and renamed props across files using TypeScript bindings."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T03:26:08Z
---

# Prototype a read-only TSX prop tracer

## Description

Write fixtures first, then build one standalone Node command with the project’s TypeScript compiler API. Follow unchanged values across the project even when only an intermediate file changed. Review symbol resolution because identical names can join unrelated components.

## Files

- plugins/kit/scripts/trace-props.mjs
- plugins/kit/scripts/trace-props.test.mjs
- plugins/kit/evals/sources/prop-tracing/

## Acceptance criteria

- [ ] The command documents how to resolve TypeScript from a project or fixture.
- [ ] A renamed prop produces one stable path with a file and line per hop.
- [ ] A changed intermediate file exposes the full path to the consumer.
- [ ] Direct button wiring and unrelated same-named components produce no false chain.
- [ ] A local key or class read remains visible alongside forwarding.
- [ ] An unresolved spread reports incomplete coverage.
- [ ] A missing dependency produces a distinct failure from a clean scan.
