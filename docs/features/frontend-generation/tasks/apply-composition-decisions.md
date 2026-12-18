---
type: task
status: todo
feature: frontend-generation
scope: medium
review: pending
depends_on: [pair-vue-transfer-case]
summary: "Align generation and review on what the caller owns and when an abstraction helps the reader."
created_at: 2026-12-18T22:12:14Z
updated_at: 2026-12-18T22:12:14Z
---

# Apply the composition decisions

## Description

Use the [six decisions](../composition-decisions.md) to revise the shared standard, replacing the first-match growth path if the draft is present. Teach each choice once and keep framework details in language rules. Walk the same edits through Build, UI and Review because they can give conflicting advice.

## Files

- plugins/kit/references/frontend-engineering.md
- plugins/kit/skills/ui/SKILL.md
- plugins/kit/skills/build/SKILL.md
- plugins/kit/skills/review/SKILL.md
- plugins/kit/skills/review/references/composed.md
- plugins/kit/skills/review/references/web-frontend.md
- plugins/kit/rules/tsx.md
- plugins/kit/rules/ts.md

## Acceptance criteria

- [ ] The standard explains which decisions belong to a caller using a useful extraction and a counterexample.
- [ ] Independent choices replace the mandatory hook, pure function and first-match rules in the draft.
- [ ] Generation and review preserve the [earlier decisions](../../frontend-guidance/tasks/settle-composition-examples.md#discussion) and agree on the new walkthrough.
- [ ] A repeatable write keeps its contract without inventing status UI or dropping failure handling.
- [ ] A walkthrough distinguishes shared eligibility from provider wiring and collection membership from presentation.
- [ ] Local links, copied React rule guidance and [rule selection checks](../../../../plugins/kit/evals/sources/rule-selection/README.md) pass.
- [ ] Record the guidance commit before designing the unfamiliar case.
