---
type: task
status: todo
feature: frontend-generation
scope: medium
review: pending
depends_on: [grade-frontend-builds, test-editor-follow-ups]
summary: "Test a simple interaction and a local convention with a hidden follow-up."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:48:30Z
---

# Build the unfamiliar Vue case

## Description

Reuse the editor rehearsal method in a synthetic Vue project outside the teaching examples. Use browser controls and observable requests so React can share the checks. Review the builder’s inputs because revealing the next change would invalidate the comparison.

## Files

- plugins/kit/evals/build-ui-transfer-vue/
- plugins/kit/evals/sources/frontend-transfer/

## Acceptance criteria

- [ ] The initial request and domain are absent from kit’s teaching examples.
- [ ] The project documents one convention that differs from a kit preference.
- [ ] A working example with direct wiring passes the browser checks.
- [ ] A broken interaction fails the same checks.
- [ ] The builder cannot see the follow-up, grading criteria or sample solutions.
- [ ] The hidden follow-up tests the changed rule and an unaffected caller.
- [ ] The local replay records behaviour before and after the follow-up without model calls.
