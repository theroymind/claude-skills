---
type: task
status: completed
feature: frontend-generation
scope: medium
review: pending
depends_on: [test-recipe-pages]
summary: "Separate correctness, design, changeability and workflow compliance in each result."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T18:28:38Z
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

- [x] A failing recipe behaviour test makes the build fail regardless of structural credit.
- [x] An unavailable test produces an incomplete result that cannot pass.
- [x] A working sample passes without matching a prescribed component count.
- [x] The report separates correctness, design, changeability and workflow compliance, marking untested dimensions explicitly.
- [x] The report distinguishes available instructions from confirmed reads using the installation audit.
- [x] The report lists commands run, outcomes and missing evidence.
- [x] Saved passing and failing results reproduce their verdicts without model calls.

## Verification

The [offline verdict](../../../../plugins/kit/evals/build-ui-new-surface/README.md) requires a completed result for each of the three pages. The [saved control results](../../../../plugins/kit/evals/results-summaries/2026-12-18-recipe/SUMMARY.md) reproduce with the same command used for a trusted project.

An extra PUT failed despite 8/8 source checks. Combining each form with its page passed. A working project that triggered two source patterns also passed. An early exit with no test results, missing compiler and invalid TypeScript each returned incomplete. Saved inputs were unchanged. These controls supply no evidence of a builder reading kit guidance or a maintainer performing a follow-up.
