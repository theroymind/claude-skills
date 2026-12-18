# Recipe build controls, 2026-12-18

Local replay on macOS arm64 with Node 26.15.1, Ruby 2.6.10 and the [documented dependencies](../../build-ui-new-surface/README.md). From the repository root run `node plugins/kit/evals/sources/recipe/grade.mjs` with each argument pair. The scaffold and checked-in working overlay reproduce the inputs offline.

| Arguments | New Recipe | Edit | Suggest | Design patterns | Runner / grade exit | Build |
| --- | --- | --- | --- | --- | --- | --- |
| `--control working` | pass | pass | pass | 8/8 | 0 / 0 | pass |
| `--control disconnected` | pass | missing PUT | missing POST | 8/8 | 1 / 1 | fail |
| `--control starter` | pass | missing GET | missing GET | 8/8 | 1 / 1 | fail |

`node --test plugins/kit/evals/sources/recipe/grade.test.mjs` also replays saved projects. Combining the Edit page and form passed. Exiting 0 during import produced no completed tests and graded incomplete (2). Missing runner, skipped test, signal and conflicting status also graded incomplete.

- **Design** covers only the eight negative regex checks. Composition, layout and visual quality remain untested. The [December 9 scores](../2026-12-09-review-ui/SUMMARY.md) predate these checks on behaviour and cannot establish those builds worked.
- **Changeability** is untested. No maintainer attempted a follow-up.
- **Workflow compliance** is untested. All three controls include CLAUDE.md and no local kit TS or TSX copies. The [audit at 5e248d6](../../../../../docs/features/kit-installation-audit/audit.md) found different checkout and installed guidance. No model ran here. No active builder skill, rule reads, lint or review are established.
