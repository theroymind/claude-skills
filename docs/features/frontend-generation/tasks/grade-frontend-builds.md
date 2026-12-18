---
type: task
status: todo
feature: frontend-generation
scope: medium
review: pending
depends_on: [test-recipe-pages]
summary: "Separate correctness, design, changeability and workflow compliance in each result."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:48:30Z
---

# Require working behaviour to pass

## Description

Make the recipe behaviour checks part of the build verdict using saved output and the [installation audit](../../kit-installation-audit/audit.md). Keep source checks as design evidence and record confirmed reads separately from available instructions. Review the verdict because a high structural score can conceal missing functionality.

## Files

- plugins/kit/evals/build-ui-new-surface/case.yaml
- plugins/kit/evals/build-ui-new-surface/README.md
- plugins/kit/evals/sources/recipe/
- plugins/kit/evals/results-summaries/

## Acceptance criteria

- [ ] A failing recipe behaviour test makes the build fail regardless of structural credit.
- [ ] An unavailable test produces an incomplete result that cannot pass.
- [ ] A working sample passes without matching a prescribed component count.
- [ ] The report separates correctness, design, changeability and workflow compliance, marking untested dimensions explicitly.
- [ ] The report distinguishes available instructions from confirmed reads using the installation audit.
- [ ] The report lists commands run, outcomes and missing evidence.
- [ ] Saved passing and failing results reproduce their verdicts without model calls.
