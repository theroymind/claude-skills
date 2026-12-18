---
type: task
status: completed
feature: frontend-guidance
scope: medium
review: pending
depends_on: [settle-composition-examples]
summary: "Apply the agreed examples in both directions and identify any remaining lint conflicts."
created_at: 2026-12-18T03:25:01Z
updated_at: 2026-12-18T04:26:11Z
---

# Align the UI skill, TSX rules and review

## Description

Link generation and composition review to the standard. Apply the confirmed decisions wherever a conflicting instruction could change the advice. Review the examples in both directions because a proposed fix can violate another rule.

Include the main review skill’s **Fix parts** step. Its former single-caller rule could reject the [confirmed fixed-layout dialog](../../../../plugins/kit/references/frontend-engineering.md#compose-dialog-regions-explicitly) during final verification.

## Files

- plugins/kit/skills/build/SKILL.md
- plugins/kit/skills/ui/SKILL.md
- plugins/kit/rules/tsx.md
- plugins/kit/skills/review/SKILL.md
- plugins/kit/skills/review/references/composed.md
- plugins/kit/skills/review/references/modular.md
- plugins/kit/skills/review/references/web-frontend.md
- docs/features/frontend-guidance/frontend-guidance.md
- docs/frontend-quality-handoff.md

## Verification

The [manual walkthrough](../../../frontend-quality-handoff.md#generation-and-review-walkthrough) compared the proposed APIs and repairs for Save, contract approval and forwarding. [Fix parts](../../../../plugins/kit/skills/review/SKILL.md#steps) preserves visible dialog actions and allows a composer extracted for readability. Build and Modular also needed UI guidance because their general reuse counts could override these decisions.

The [lint audit](../../../frontend-quality-handoff.md#composition-lint-audit) covers the 16 enabled rules, including nine accepted snippets, rejected alternatives and remaining conflicts. All 14 script tests and 40 plugin tests passed. No model or editor behaviour was evaluated. Separate feature review remains pending.

## Acceptance criteria

- [x] The UI skill and composition review both point to the standard.
- [x] The wrapper rule matches the confirmed forwarding example.
- [x] The guidance explains when shared state earns a provider without a fixed drilling threshold.
- [x] TSX and UI guidance agree on which content choices belong to the caller.
- [x] The handoff records a generation and review walkthrough for Save, the contract and the forwarding dialog.
- [x] Each conflict with an enabled lint rule has a recorded example or the audit records none.
