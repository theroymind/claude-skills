---
type: task
status: completed
feature: frontend-generation
scope: medium
review: pending
depends_on: []
summary: "Use real controls to catch missing forms, invalid saves and incorrect requests."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T18:23:23Z
---

# Test both recipe pages

## Description

Mount the recipe pages from the generated project with the existing React test tools. Run the saved project locally without model calls. Record requests at the network boundary so disconnected forms fail even if their files exist. Review the pending and retry cases because request timing can hide duplicate writes.

## Files

- plugins/kit/evals/build-ui-new-surface/
- plugins/kit/evals/sources/recipe/

## Acceptance criteria

- [x] A documented local command rejects the untouched scaffold.
- [x] The same command rejects disconnected forms even when every expected file exists.
- [x] A working sample passes loading, failure and retry checks on both pages.
- [x] Saving an edited recipe sends the expected update for its ID.
- [x] A suggestion submits only ingredients, steps and the required note for its recipe.
- [x] An unchanged draft, missing note or repeat click during submission produces no extra write.
- [x] The existing New Recipe page still publishes the expected draft.

## Verification

Run the [offline checks](../../../../plugins/kit/evals/build-ui-new-surface/README.md) against the three controls or a trusted saved project. On Node 26.15.1, the starter missed both GETs. Disconnected forms loaded, retried and accepted edits but sent neither write. The working project passed all three tests. New Recipe passed on every control.

On separate copies of the working project, the tests also caught an incorrect update ID, an extra suggestion title, missing step IDs, an empty publish body, a stalled load error, an extra PUT and a second click enabled during submission. The extra PUT still passed all ten original file checks. These were local fixture runs. No generated build or model was evaluated.
