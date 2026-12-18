---
type: task
status: todo
feature: frontend-generation
scope: medium
review: pending
depends_on: []
summary: "Use real controls to catch missing forms, invalid saves and incorrect requests."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T17:48:30Z
---

# Test both recipe pages

## Description

Mount the recipe pages from the generated project with the existing React test tools. Run the saved project locally without model calls. Record requests at the network boundary so disconnected forms fail even if their files exist. Review the pending and retry cases because request timing can hide duplicate writes.

## Files

- plugins/kit/evals/build-ui-new-surface/
- plugins/kit/evals/sources/recipe/

## Acceptance criteria

- [ ] A documented local command rejects the untouched scaffold.
- [ ] The same command rejects disconnected forms even when every expected file exists.
- [ ] A working sample passes loading, failure and retry checks on both pages.
- [ ] Saving an edited recipe sends the expected update for its ID.
- [ ] A suggestion submits only ingredients, steps and the required note for its recipe.
- [ ] An unchanged draft, missing note or repeat click during submission produces no extra write.
- [ ] The existing New Recipe page still publishes the expected draft.
