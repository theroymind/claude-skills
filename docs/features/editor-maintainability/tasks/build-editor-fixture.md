---
type: task
status: todo
feature: editor-maintainability
scope: medium
review: pending
depends_on: []
summary: "Exercise the first Save through real UI interactions with a recorded persistence boundary."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T03:26:08Z
---

# Build a runnable editor fixture

## Description

Create a small editor scaffold using the existing UI build cases as references. Supply a local test command and a working sample outside the generation inputs. Review the test boundary because false passes would invalidate later comparisons.

## Files

- plugins/kit/evals/build-ui-editor/
- plugins/kit/evals/sources/editor/

## Acceptance criteria

- [ ] One documented setup produces an isolated project with pinned test dependencies.
- [ ] The initial prompt describes a single editor with a footer Save button.
- [ ] A local test observes the saved document and submitted fields.
- [ ] An invalid draft produces no save call.
- [ ] A deliberately broken sample fails the behavioural test.
- [ ] The local verification command makes no model calls.
