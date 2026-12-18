---
type: task
status: draft
feature: frontend-generation
scope: medium
review: pending
depends_on: [build-unfamiliar-comparison]
summary: "Fix the inputs, run count and decision rule, and check who can see each part of the experiment."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T23:16:51Z
---

# Freeze the comparison plan

## Description

Defer the freeze until a [specific question justifies the comparison](../composition-benchmark.md#when-to-resume). If resumed, review the grader independently before freezing the protocol. Review isolation because knowledge of future requests can bias the comparison. Plan unpaid runs unless Eric separately approves exact cases and a cost ceiling.

## Files

- plugins/kit/evals/sources/
- plugins/kit/evals/results-summaries/frontend-generation/

## Acceptance criteria

- [ ] The grader accepts valid alternatives, rejects seeded defects and defines blind adjudication for ambiguous results.
- [ ] An independent change tests local presentation state in both frameworks.
- [ ] The plan identifies both pre-case revisions and fingerprints prompts, kit instructions, checks, grading criteria and dependency lockfiles.
- [ ] Each framework fixes model, tools, budget, run count, starters, snapshot inputs, retries and failure handling.
- [ ] The React decision rule covers both baselines, inconclusive results and the Vue veto.
- [ ] An offline rehearsal confirms the condition without kit receives no kit instructions.
- [ ] No builder sees a follow-up, and no maintainer sees a condition label or review fix.
