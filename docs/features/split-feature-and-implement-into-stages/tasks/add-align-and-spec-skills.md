---
type: task
status: completed
feature: split-feature-and-implement-into-stages
scope: medium
review: none
depends_on: []
summary: align holds research, intent and the talk-through and writes nothing; spec writes the feature doc from the session.
created_at: 2026-12-08T18:22:24Z
updated_at: 2026-12-08T18:22:24Z
---

# Add align and spec skills

## Description

Add `align` and `spec` beside `feature`, which stays until the next task. `align` holds research, intent and the talk-through, and writes no file. `spec` writes the feature doc from the session without an interview. No review: prose in new files.

## Files

- plugins/kit/skills/align/SKILL.md
- plugins/kit/skills/spec/SKILL.md
- plugins/kit/references/intent.md
- plugins/kit/references/aligning.md

## Acceptance criteria

- [x] `references/aligning.md` is renamed to `references/intent.md`.
- [x] `align` holds the research step, the intent step and the talk-through step of `feature`.
- [x] `align` ends with one choice: spec, pitch or stop.
- [x] `align` has no step that writes a note or a file.
- [x] `spec` asks one choice on test seams before it writes the doc.
- [x] `spec` defines the feature doc sections: Description, Design, Out of scope, Acceptance criteria.
- [x] `spec` says that Design names modules and types, and no file paths.
