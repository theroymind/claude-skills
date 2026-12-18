---
type: task
status: todo
feature: frontend-generation
scope: medium
review: pending
depends_on: [build-unfamiliar-comparison]
summary: "Fix the inputs, run count and decision rule, and check who can see each part of the experiment."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T22:12:14Z
---

# Freeze the comparison plan

## Description

Use the [rehearsal](../composition-benchmark.md) to freeze the protocol for the fresh domain before collecting results. Define the input snapshot for each change and how to record blocked steps. Plan unpaid runs unless Eric separately approves exact cases and a cost ceiling. Review isolation because knowledge of future requests can bias the comparison.

## Files

- plugins/kit/evals/sources/
- plugins/kit/evals/results-summaries/frontend-generation/

## Acceptance criteria

- [ ] The plan records the commit of each kit condition and fingerprints for prompts, checks and grading criteria.
- [ ] Both guidance versions predate the new comparison case. Weaving and the pilot stay outside the comparison.
- [ ] Each framework fixes model, budget, tools, run count, starters, snapshot inputs, retry limits and treatment of blocked steps.
- [ ] The plan states the run count and the results that adopt, reject or leave the revision undecided.
- [ ] The decision rule uses React results for adoption and names the Vue result that blocks it.
- [ ] An offline rehearsal confirms the condition without kit receives no kit instructions.
- [ ] No builder sees a follow-up, and no maintainer sees a condition label or review fix.
