---
type: task
status: todo
feature: frontend-generation
scope: medium
review: pending
depends_on: [build-vue-transfer-case]
summary: "Reuse the Vue requests and browser checks with an equivalent React starting point."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:48:30Z
---

# Run the same case in React

## Description

Build a React counterpart to the Vue project. Keep framework setup separate from the shared browser checks so both versions exercise the same behaviour. Review differences in the starting projects because they can change the difficulty.

## Files

- plugins/kit/evals/build-ui-transfer-react/
- plugins/kit/evals/sources/frontend-transfer/

## Acceptance criteria

- [ ] Both projects use the same feature request and hidden follow-up.
- [ ] Both working samples pass the same browser checks.
- [ ] The same behavioural defect fails in both frameworks.
- [ ] Both projects test the same exception to kit’s preferences.
- [ ] The React builder cannot see solutions, grading criteria or the next request.
- [ ] The setup record lists pinned dependencies and unavoidable framework differences.
