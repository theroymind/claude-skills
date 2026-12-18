---
type: task
status: todo
feature: frontend-generation
scope: large
review: pending
depends_on: [rehearse-composition-changes]
summary: "Build an unfamiliar paired case after the guidance revision and keep future changes hidden."
created_at: 2026-12-18T22:12:14Z
updated_at: 2026-12-18T22:12:14Z
---

# Build the comparison in a fresh domain

## Description

Start from the committed guidance and the [rehearsal results](../composition-benchmark.md#keep-the-comparison-blind). Build the React case first and pair it in Vue. Review isolation because examples from the walkthrough can bias both builders and readers.

## Files

- plugins/kit/evals/
- docs/features/frontend-generation/

## Acceptance criteria

- [ ] The new domain and first request were absent from both guidance versions.
- [ ] Both starters share a project exception and omit the optional Oxlint template.
- [ ] One rule has multiple callers, including an action that a later change can bypass.
- [ ] Both frameworks share the request, independent changes, progressive changes and browser assertions.
- [ ] Offline controls reject broken implementations while allowing different working compositions.
- [ ] Builders receive only the starter, request and assigned support. Maintainers receive only their input snapshot and current change.
- [ ] The handoff records how to reproduce the checks without model calls.
