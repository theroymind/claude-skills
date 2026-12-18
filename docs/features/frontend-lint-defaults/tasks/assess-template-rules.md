---
type: task
status: todo
feature: frontend-lint-defaults
scope: medium
review: pending
depends_on: [compare-generation-results, audit-frontend-diagnostics]
summary: "Use audit controls and review outcomes to justify each proposed default."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:48:30Z
---

# Assess all 16 template rules

## Description

Compare each optional template rule with the portability audit and recorded review outcomes. Distinguish project conventions from evidence of broken behaviour. Review the decision record because a copied template can change which checks block delivery.

## Files

- docs/features/frontend-lint-defaults/rule-decisions.md

## Acceptance criteria

- [ ] The decision record covers all 16 existing template rules.
- [ ] Each rule has a proposed severity or removal with a reason.
- [ ] Each proposed change cites a failing example and a valid alternative.
- [ ] The record identifies which diagnostics changed review decisions and where evidence is missing.
- [ ] The record identifies project conventions that require explicit adoption.
- [ ] Unresolved decisions remain visible without changing existing project requirements.
