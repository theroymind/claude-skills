---
name: breakdown
description: Breaks one or more feature docs into tasks and links dependencies across features. Use when a feature doc is written and needs tasks, or when a failed hand check or a review comment needs a task.
argument-hint: "[epic or feature ids] [draft]"
---

# Breakdown

Turns feature doc into tasks that build it. Each feature doc is its own contract, so it runs in fresh session too. Send task that already exists to `implement`.

## Steps

1. **Read.** Read each named feature and its existing tasks. For an epic, resolve requested child features using the project's mappings ([tix](../../references/tix.md)). Reuse matching work. Steps name tracker actions by verb: [tix](../../references/tix.md) maps them. Without tracker, read file [artifacts](../../references/artifacts.md) locates. Read code its Design names. When doc lacks decision you need to slice, ask it as choice ([asking](../../references/asking.md)), and write answer into doc's Design. For other inputs, see Inputs. Done when every decision slicing needs is in doc.
2. **Choose delivery.** Reuse agreed delivery choices. When project's `CLAUDE.md` says it delivers by merge request and delivery is undecided, ask one choice ([asking](../../references/asking.md)): one request, or stack with one request per task (Slicing). Skip it for failed hand check and review comment.
3. **Break it into tasks.** Make each task one slice (Slicing). Start from project's task template when it has one. Write its description, files and criteria as Notes says. Set its dependencies, `scope` and `review` (Task sizing).
4. **Save as drafts.** Write each task once, straight to tracker, as draft: draft stays out of ready tasks until opened. Set feature's `delivery` property to `stack` when it ships as stack. Draft each task with its description, criteria, files, `scope`, `review`, summary, and external ref when it has one. After every task has an id, link each consumer to the task that supplies its input, even across features. Check for missing references, cycles and unexpected ready tasks. Preserve independent work. Flag conflicts with stack ordering before opening affected tasks. Done when tracker's lint passes on every draft. Without tracker, write each task file where [artifacts](../../references/artifacts.md) says.
5. **Open.** Open every requested task, unless user asked for draft. Verify lint and ready set again. Commit notes when git tracks them; leave ignored notes unstaged ([artifacts](../../references/artifacts.md)). Done when every requested task is open and linted, or left as draft on request.
6. **Report.** Group requested tasks by feature. Show one line per task: title, `scope` and summary. Print no task in full. When user asked for draft, end turn asking for approval as review ([asking](../../references/asking.md)), then open approved tasks. When user replies with changes, apply them to written tasks in place (set property, set criterion, depend, undepend), lint with tracker, and show lines again. Opening tasks does not authorize implementation. Give one command per feature in dependency order. In Codex, use `$kit:orchestrate FEATURE`. In Claude Code, use `/kit:orchestrate FEATURE`.

## Inputs

Each input below makes tasks under existing feature doc.

- **Sub-issues.** When feature's ticket has sub-issues, read them with session's tracker tools. With `linear`, read ticket ([upstream](../../references/upstream.md)) returns them. Step 3 makes one task per sub-issue and does not slice again: team already split work. Each task's external ref is its sub-issue's id and URL. Sub-issue blocked by another depends on other's task.
- **Failed hand check.** Write one task from check and user's note on what was wrong, with note in its description.
- **Review comment.** Write one task from comment on request, with comment in its description.

## Notes

- **Template wins.** When project has template for note type, its sections and guidance written in them are rules. Bullets below fill in only what template leaves out.
- **Task.** `feature` link to its feature, `scope`, `review`, its dependencies, and these sections:
  - `## Description`: two to four sentences of prose for whoever builds it. Say what changes, why, the one decision that isn't obvious, and in half a sentence why it does or doesn't get review. No lists.
  - `## Files`, when project's tracker reads one: paths task likely touches, one per item.
  - `## Acceptance criteria`: three to seven criteria. Each is one thing agent building it can test, small enough to tick as soon as it lands. Order them roughly as they get built.
- **Task wording.** Agent with none of this conversation reads task, so word it in style of Simplified Technical English (ASD-STE100).
  - Use one word per concept: project glossary's term when it has one, never synonym.
  - Make each criterion check one thing in at most 20 words. Split criterion that joins two checks with "and".
  - State result you can check, such as "the login page shows the error", not intention.
  - Keep each description sentence to at most 25 words.
  - Replace vague words (should, properly, correctly, robust, various, etc., as needed, if possible) with the case they stand for.
  - Tracker's wording rules win when it has them. Its lint checks them.
- **Design values.** When task is built to match design, name design's file in its description. Put values measured from design in its criteria: sizes, spacing, type sizes, colours. "As on the canvas" can't be ticked.
- **Caller sketch.** When feature's Design holds caller sketch, name it in description of each task that builds or reshapes that caller. Design says what sketch binds. Reshaping task builds sketch without feature and keeps behaviour unchanged. Give task that completes sketch one criterion for its predicted edit, such as "Reordering the actions changes only the dialog".
- **Criteria, not subtasks.** Ticked criteria are progress tracker's views show. Make subtask only for piece that needs its own dependency or its own review, or could be built in parallel.
- **Drive checks.** Keep feature's `Drive check: ` criteria on feature. Give task that makes one checkable a criterion for its driver script, such as "Driver script `pause-menu` passes".
- **Human prerequisites.** When the user requires sign-off before later work, give the decision its own task after the evidence is available. Start its criterion with `Hand check: `, name what the user inspects and link dependent tasks to that decision. Keep ordinary end-of-feature hand checks on the feature.

## Slicing

- **Vertical.** Default. Make each task one complete path through stack that leaves project working.
- **Prefactor first.** When change is hard in code's current shape, put task that makes it easy before task that makes change. For UI, that task reshapes parts feature's Design marks for reshaping, and stops there.
- **Core first.** Put simulation or core logic before UI or client on top of it.
- **Risk first.** Prove uncertain piece before building on it. Give open-ended search (find design, tune numbers, prove feasibility) its own task, with time limit and stop rule in its criteria. Put building on its result in later task.
- **Independent.** Give no dependency to tasks that don't need each other's output.
- **Wide refactor.** Mechanical change that breaks every call site at once, such as renamed column or retyped shared symbol, cannot be vertical slice. Sequence it:
  - expand: add new form beside old
  - migrate: move call sites in batches by package or folder, each batch one task that depends on expand
  - contract: delete old form, in task that depends on every batch
  - with Stack: chain migrate batches, each on one before, and make contract depend on last batch
- **Stack.** When feature ships as stack, each task is one request and depends on at most one task: the request it targets.

## Task sizing

| `scope` | Means | `review` |
|---|---|---|
| `small` | Few files in one place, nothing to decide | `none` |
| `medium` | One package or boundary, one or two decisions | `pending` when it changes core type, crosses package boundary, or carries logic with edge cases such as math, state or ordering |
| `large` | Several packages, or new core types | `pending` |

- **Values.** `review` is `none` (no review), `pending` (review is due) or `done` (it passed). `orchestrate` moves `pending` to `done` in its feature review.
- **Design.** Task built to match design, such as canvas, mockup or board, is `pending` at any scope. Only reviewer compares result with design by eye.
- **Budget.** Prefer small, independently testable changes. Treat 150k–200k context tokens as a rough upper planning range for one implementor, including orientation, edits, test output, fixes and verification. Smaller tasks are welcome.
- **Reading.** Before setting `scope`, add up sizes of files task must read with `wc -c`, at about 3 bytes per token. When reading passes third of budget, split task.
- **Split.** Split at a working, testable boundary when a task looks too large, separates cleanly, or has parts that read different areas of code.
- **Join.** Join overlapping tasks only when they deliver one outcome, fit the budget and need no separate review or dependency. Keep stack tasks separate. Each implementor pays for its own reading.

## Done when

Requested tasks are open and linted, or left as draft for review when user asked for draft. Dependencies and readiness are verified. Tracked notes are committed.
