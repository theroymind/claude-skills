---
type: task
status: completed
feature: frontend-generation
scope: large
review: pending
depends_on: [rehearse-composition-changes]
summary: "Build an unfamiliar paired case after the guidance revision and keep future changes hidden."
created_at: 2026-12-18T22:12:14Z
updated_at: 2026-12-18T22:55:00Z
---

# Build the comparison in a fresh domain

## Description

Start from the committed guidance and the [rehearsal results](../composition-benchmark.md#keep-the-comparison-blind). Build the React case first and pair it in Vue. Review isolation because examples from the walkthrough can bias both builders and readers.

## Files

- plugins/kit/evals/
- docs/features/frontend-generation/

## Acceptance criteria

- [x] The new domain and first request were absent from both guidance versions.
- [x] Both starters share a project exception and omit the optional Oxlint template.
- [x] One rule has multiple callers, including an action that a later change can bypass.
- [x] Both frameworks share the request, independent changes, progressive changes and browser assertions.
- [x] Offline controls reject broken implementations while allowing different working compositions.
- [x] Builders receive only the starter, request and assigned support. Maintainers receive only their input snapshot and current change.
- [x] The handoff records how to reproduce the checks without model calls.

## Verification

The [private case and reproduction commands](../../../../plugins/kit/evals/sources/frontend-blind/README.md#reproduce-offline) follow both guidance commits. Searches at `d9f531e` and `f36f155` found no matching domain terms, names or endpoint. React came first. Both starters require the same Button label for translation extraction. Neither adopts the optional lint template.

| Offline replay | Working snapshots | Matched requests | Compiled defects rejected | Project checks and builds |
|---|---:|---:|---:|---:|
| React | 10 | 302 | 20 | 31 each |
| Vue | 10 | 302 | 20 | 31 each |

Two initial designs passed. Three independent edits start from the original, and five further edits form a sequence. The two frameworks produced identical request logs, parents and rejection lists. The browser caught a stale action behind a correct preview, a change to an unaffected caller, crossed values, omitted members, bypasses of both action paths and separate state in two controls. The standalone grader also checked a saved parent separately. These are fixture results. No model or reader participated.

The [access checks](../../../../plugins/kit/evals/sources/frontend-blind/README.md#access-limits) covered 22 assignments. For each assignment, the read-only sandbox allowed every assigned file and denied all 43 tested private files. Builder exports without kit contained seven React or nine Vue files. Each kit condition added 26 verified files from its revision. Maintainer exports contained the project with the selected parent source and current change only. Repeat these probes in the live harness before collecting results.

On the host, both exported scanners covered three React files and one Vue entry file. The React label finding follows the project exception. Vue templates were excluded from the scan and checked by ESLint and vue-tsc. The private React alternative keeps its editor beside its only caller. All 47 scan wrapper, frontend comparison and prop tracing tests passed. The [protocol freeze](freeze-generation-comparison.md) remains separate.
