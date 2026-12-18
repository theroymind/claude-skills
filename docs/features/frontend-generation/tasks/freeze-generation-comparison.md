---
type: task
status: todo
feature: frontend-generation
scope: medium
review: pending
depends_on: [pair-vue-transfer-case]
summary: "Fix the inputs, run count and decision rule, and check who can see each part of the experiment."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:55:45Z
---

# Freeze the comparison plan

## Description

Use the pilot to freeze the protocol, the run count and the decision rule before collecting results. Give each fresh maintainer only the initial project and the same follow-up, without review fixes or build history. Plan unpaid runs unless Eric separately approves exact cases and a cost ceiling. Review isolation because knowledge of future requests can bias the comparison.

## Files

- plugins/kit/evals/sources/frontend-transfer/
- plugins/kit/evals/results-summaries/frontend-generation/

## Acceptance criteria

- [ ] The plan records the commit of each kit condition and fingerprints for prompts, checks and grading criteria.
- [ ] Both guidance commits predate the first commit of the transfer case.
- [ ] Within each framework the model, budget, tools, run count and starting project stay fixed.
- [ ] The plan states the run count and the results that adopt, reject or leave the revision undecided.
- [ ] The decision rule uses React results for adoption and names the Vue result that blocks it.
- [ ] An offline rehearsal confirms the condition without kit receives no kit instructions.
- [ ] No builder sees a follow-up, and no maintainer sees a condition label or review fix.
