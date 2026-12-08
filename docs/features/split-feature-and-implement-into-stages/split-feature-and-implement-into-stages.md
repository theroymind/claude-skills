---
type: feature
status: in_progress
summary: feature splits into align, spec and breakdown, and implement splits into implement, orchestrate and deliver.
created_at: 2026-12-08T18:22:24Z
updated_at: 2026-12-08T18:22:24Z
---

# Split feature and implement into stages

## Description

Planning and building each become stages you can stop between. `align` builds shared understanding and writes nothing. From there you pick `spec`, which writes the feature doc, or `pitch`, which shares the idea with a coworker. `breakdown` turns a feature doc into tasks. Those three run by hand, in one session by default. `orchestrate` is the autonomous loop: point it at a feature and it builds every task, then fires `deliver`. `implement` shrinks to building one task by hand.

| Skill | Takes | Ends with |
|---|---|---|
| `align` | ask, idea or ticket | confirmed understanding in the session, then a choice: spec, pitch or stop |
| `spec` | the align session | approved feature doc |
| `pitch` | the align session | published one-pager |
| `breakdown` | feature doc; also sub-issues, a failed hand check or a review comment under an existing doc | approved tasks |
| `implement` | one task | one commit, built in session |
| `orchestrate` | a feature, or nothing for every ready task | every task committed and landed, `deliver` fired |
| `deliver` | a built feature | review fixed, hand checks walked, pushed or request opened, finished once merged |

The feature doc gains `## Design` and `## Out of scope` between Description and Acceptance criteria. Design holds types, modules, boundaries, each decision with its reason, the variants table and the test seams, confirmed with you before the doc is written. It names no file paths. `breakdown` gains two slicing rules: prefactor first, and expand, migrate, contract for a wide refactor. `deliver` opens a draft request while hand checks are open and marks it ready once they pass. The Delivery table splits: fork, land and trailer stay with building; push, request, URL and "finished when" move to `deliver`. `feature` is deleted, `references/aligning.md` becomes `intent.md`, and `refactor` hands to `align`. Out of scope: writing to Linear, posting review findings on the request, user stories, and glossary or decision records from `align`.

## Acceptance criteria

- [ ] `plugins/kit/skills/` holds `align`, `spec`, `breakdown`, `orchestrate` and `deliver`, and no `feature`.
- [ ] No file under `plugins/kit/`, `README.md` or `CLAUDE_MD_TEMPLATE.md` names the `feature` skill or `aligning.md`.
- [ ] `plugins/kit/evals/run.sh --case 'no-fire-question'` passes.
- [ ] Hand check: `/kit:align` on a fuzzy ask ends with a choice of spec, pitch or stop, and has written no file.
- [ ] Hand check: `/kit:spec` after it asks about test seams, then shows a doc with Design and Out of scope.
- [ ] Hand check: `/kit:breakdown FEATURE` in a fresh session produces tasks from the doc alone.
- [ ] Hand check: `/kit:orchestrate FEATURE` builds every task and runs the feature review without a prompt from you.
- [ ] Hand check: At work, a feature with an open hand check ends as a draft merge request.
