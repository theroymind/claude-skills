---
type: task
status: todo
feature: editor-maintainability
scope: medium
review: pending
depends_on: [build-editor-fixture]
summary: "Check toolbar placement, instance isolation, validation and the keyboard shortcut in sequence."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T03:26:08Z
---

# Test four unseen editor changes

## Description

Give the next session only the current implementation and its next request. Run earlier behavioural checks where they still apply. Review the sequence because focus, validation and draft identity can interact.

## Files

- plugins/kit/evals/build-ui-editor/
- plugins/kit/evals/sources/editor/

## Acceptance criteria

- [ ] The initial scaffold contains no later requests or solutions.
- [ ] The toolbar button saves the intended draft after moving from the footer.
- [ ] Saving one editor leaves the other draft unchanged.
- [ ] The stricter rule rejects only the affected editor’s invalid draft.
- [ ] The shortcut respects validation in the active editor.
- [ ] Tests reject samples with a shared draft or an unchecked shortcut.
- [ ] The local replay retains the diff and test outcome for each stage.
