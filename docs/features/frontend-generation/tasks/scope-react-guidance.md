---
type: task
status: todo
feature: frontend-generation
scope: medium
review: pending
depends_on: [simplify-ui-guidance]
summary: "Check hook selection and project lint for Vue, React and plain JavaScript."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:48:30Z
---

# Limit React guidance to React code

## Description

Apply the shared standard before choosing framework guidance for each file. A filename starting with `use` can identify a Vue composable or an unrelated utility. Review rule selection because direct UI work and review both load project overrides.

## Files

- plugins/kit/rules/tsx.md
- plugins/kit/skills/ui/SKILL.md
- plugins/kit/skills/review/SKILL.md
- plugins/kit/evals/sources/frontend-transfer/

## Acceptance criteria

- [ ] React components and hooks still receive React guidance.
- [ ] A Vue composable named `useDraft.ts` receives no React guidance.
- [ ] Plain JavaScript helpers and `user.ts` receive no React guidance.
- [ ] A deliberate project override keeps precedence.
- [ ] UI and review require available project lint for Vue and JavaScript even outside scan coverage.
- [ ] The same controls exercise direct UI work and review.
- [ ] The scanner, template and delivery gates match the baseline.
