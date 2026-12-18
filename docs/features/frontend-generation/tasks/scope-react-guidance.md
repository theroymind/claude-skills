---
type: task
status: completed
feature: frontend-generation
scope: medium
review: pending
depends_on: [simplify-ui-guidance]
summary: "Check hook selection and project lint for Vue, React and plain JavaScript."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T19:10:27Z
---

# Limit React guidance to React code

## Description

Apply the shared standard before choosing framework guidance for each file. A filename starting with `use` can identify a Vue composable or an unrelated utility. Review rule selection because direct UI work and review both load project overrides.

## Files

- plugins/kit/rules/tsx.md
- plugins/kit/skills/ui/SKILL.md
- plugins/kit/skills/review/SKILL.md
- [Selection controls](../../../../plugins/kit/evals/sources/rule-selection/)

## Acceptance criteria

- [x] React components and hooks still receive React guidance.
- [x] A Vue composable named `useDraft.ts` receives no React guidance.
- [x] Plain JavaScript helpers and `user.ts` receive no React guidance.
- [x] A deliberate project override keeps precedence.
- [x] UI and review require available project lint for Vue and JavaScript even outside scan coverage.
- [x] The same controls exercise direct UI work and review.
- [x] The guidance change preserves the scanner and delivery gates at `d9f531e`. The optional template has its own revision.

## Evidence

Run `node plugins/kit/evals/sources/rule-selection/check.mjs` with local Oxlint on PATH. The negative control failed first on useDraft.ts. Both d9f531e entry points matched that Vue file, user.ts and useful.js and missed draft.ts. Revised bundled globs exclude the false positives. Both skill paths resolve the shared guidance and the replay checks project and bundled sources, including a stale copy and a documented store override.

The [two walkthroughs](../../../../plugins/kit/evals/sources/rule-selection/README.md#walkthroughs) trace React runtime and hook evidence separately from automatic path matches. No agent reads or host loading were measured. Both entries caught the Vue and JS lint errors directly, with a TSX scan and with Node hidden from the scan. Local links and `git diff --check` passed. Scanner, wrapper, landing script and delivery skill compare unchanged against d9f531e.

In a separate disposable project, Oxlint 1.98.0 checked `Form.vue`, `user.js` and a Vue `useDraft.ts` with `no-debugger` set to error. Planting `debugger` in the first two files produced two errors and exit 1. Passing just those two files to the advisory scan selected none. Adding the composable selected one. In both runs `check-frontend.sh` ran the same three-file lint command and returned exit 1 with both diagnostics intact, compared by filename.
