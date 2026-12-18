---
type: task
status: todo
feature: frontend-guidance
scope: medium
review: pending
depends_on: [settle-composition-examples]
summary: "Apply the agreed examples in both directions and identify any remaining lint conflicts."
created_at: 2026-12-18T03:25:01Z
updated_at: 2026-12-18T04:14:34Z
---

# Align the UI skill, TSX rules and review

## Description

Link generation and composition review to the standard. Apply the confirmed decisions wherever a conflicting instruction could change the advice. Review the examples in both directions because a proposed fix can violate another rule.

Check the main review skill’s **Fix parts** step too. Its single-caller rule can reject the [confirmed fixed-layout dialog](../../../../plugins/kit/references/frontend-engineering.md#compose-dialog-regions-explicitly) during final verification.

## Files

- plugins/kit/skills/ui/SKILL.md
- plugins/kit/rules/tsx.md
- plugins/kit/skills/review/SKILL.md
- plugins/kit/skills/review/references/composed.md
- plugins/kit/skills/review/references/web-frontend.md
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [ ] The UI skill and composition review both point to the standard.
- [ ] The wrapper rule matches the confirmed forwarding example.
- [ ] The guidance explains when shared state earns a provider without a fixed drilling threshold.
- [ ] TSX and UI guidance agree on which content choices belong to the caller.
- [ ] The handoff records a generation and review walkthrough for Save, the contract and the forwarding dialog.
- [ ] Each conflict with an enabled lint rule has a recorded example or the audit records none.
