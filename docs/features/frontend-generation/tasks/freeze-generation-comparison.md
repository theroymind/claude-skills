---
type: task
status: todo
feature: frontend-generation
scope: medium
review: pending
depends_on: [pair-react-transfer-case, assess-generated-editor]
summary: "Fix the inputs and check who can see each part of the experiment."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:48:30Z
---

# Freeze the comparison plan

## Description

Use the editor rehearsal to freeze the comparison protocol before collecting results. Give each fresh maintainer only the initial project and the same follow-up, without review fixes or build history. The rubric accepts direct wiring or a justified abstraction. Review isolation because knowledge of future requests can bias the comparison.

## Files

- plugins/kit/evals/sources/frontend-transfer/
- plugins/kit/evals/results-summaries/frontend-generation/

## Acceptance criteria

- [ ] The plan identifies no kit, current kit and shorter guidance as separate conditions.
- [ ] Within each framework the model, budget, tools, run count and starting project stay fixed.
- [ ] The plan records revisions and fingerprints for prompts, checks and grading criteria.
- [ ] An offline rehearsal confirms the baseline without kit receives no kit instructions.
- [ ] Builders and guidance authors cannot see the hidden request or its solution.
- [ ] The maintainer’s project contains no version labels or review fixes.
- [ ] The plan uses unpaid runs unless Eric separately approves exact cases and a cost ceiling.
