---
name: feature
description: Plans a feature in one conversation, from research to a short feature doc and its tasks. Use when the user asks to plan a feature, hands over a ticket URL to plan from, or wants to log an idea.
argument-hint: [feature, ask or ticket URL]
---

# Feature

One conversation that ends in feature doc anyone reads in one minute, and tasks that build it. For idea (one-off thought user isn't ready to work out), skip conversation: log it as idea (Notes) and stop. Send task that already exists to `implement`.

## Steps

1. **Research.** When ask is ticket URL or id from outside tracker, read that ticket first (Ticket path). Before asking anything, find what ask touches: project's intent and pillars; features, ideas and tasks in progress near it; architecture docs `CLAUDE.md` names for each module it would change; that code and its recent commits. Read notes through tracker `CLAUDE.md` names: list notes, then notes near each one close to ask. Without tracker, read files [artifacts](../../references/artifacts.md) locates. Steps name tracker actions by verb: [tix](../../references/tix.md) maps them. Done when you can name every note and file feature overlaps or contradicts.
2. **Align, when ask is fuzzy.** When ask leaves out who it's for, why it matters now, or what done looks like, and research doesn't answer, pin down intent as [aligning](../../references/aligning.md) says. Done when user has confirmed every line of it, Out of scope included.
3. **Talk it through.** Ask one question at a time with `AskUserQuestion`, as choice ([asking](../../references/asking.md)), with your best guess as recommended option. Skip what intent from step 2 already settled. Cover:
   - who it's for and what they get
   - approach
   - how it fits project's pillars, when it has them (failing pillar cuts or softens feature)
   - types, modules and boundaries it adds or changes, sized against where project is heading
   - for feature that adds variant beside existing ones, such as second way to run session, new payment method or another storage backend: table and shape from [variants](../../references/variants.md)
   - when project's `CLAUDE.md` says it delivers by merge request: one request, or stack with one request per task (Slicing)

   Done when you can predict user's next three answers and nothing is left open.
4. **Write feature doc.** Use plain, casual words, in sections Notes names. Start from project's feature template when it has one.
5. **Break it into tasks.** Make each task one slice (Slicing). Start from project's task template when it has one. Write its description, files and criteria as Notes says. Set its dependencies, `scope` and `review` (Task sizing).
6. **Save as drafts.** Write each note once, straight to tracker, as draft: draft stays out of ready tasks until approved. Draft feature, with its external ref when ask has one, and its `delivery` property set to `stack` when it ships as stack. Draft each task with its description, criteria, files, `scope`, `review`, summary, and external ref when it has one. Then set dependencies. Done when tracker's lint passes on every draft. Without tracker, go to step 7 and write files at step 8.
7. **Review.** Show feature doc in full, then variants table when feature has one, then one line per task: id, title, `scope`, `review`, dependencies and summary. End turn asking for approval as review ([asking](../../references/asking.md)). Name show command for task's full text, and offer to print in full any tasks user names. Apply changes to drafts in place (set property, set criterion, depend, undepend), lint, and show summary again, until user approves. Without tracker, show doc and every task in full.
8. **Approve.** Open every draft. Without tracker, write files where [artifacts](../../references/artifacts.md) says. Commit notes when git tracks them; leave ignored notes unstaged ([artifacts](../../references/artifacts.md)). End with line that builds them, ready to paste: `/kit:implement` followed by id of each task that is ready now.

## Ticket path

- **Read.** Read ticket with session's tracker tools. Its title, description and criteria become ask. Its id and URL become feature's external ref. Read its sub-issues with same tools. With `linear`, read ticket ([upstream](../../references/upstream.md)) returns both.
- **When.** Take ticket path when ticket has acceptance criteria. Ticket then settles who it's for, why, and what done looks like.
- **Skip.** Skip step 2. In step 3, skip who it's for.
- **Sub-issues.** When ticket has sub-issues, step 5 makes one task per sub-issue and does not slice again: team already split work. Each task's external ref is its sub-issue's id and URL. Sub-issue blocked by another depends on other's task.
- **Feature doc.** Title is ticket's title. External ref is ticket's id and URL. Criteria are ticket's criteria, plus any `Hand check: ` conversation adds. Description says how it works and each decision made in step 3. Leave out what user gets and why: ticket says those.

## Notes

- **Template wins.** When project has template for note type, its sections and guidance written in them are rules. Bullets below fill in only what template leaves out.
- **One job per part.** Say nothing in one part of note that another part already says. When description sentence would pass as criterion, make it one and cut it from description.
- **Feature doc.** Two sections:
  - `## Description`: what user or player gets, why it fits, how it works (types, where code goes, what it reuses), and anything decided along the way. Prose, at most three short paragraphs. When step 2 ran: its Outcome, User and Why now feed description, its Out of scope ends description in one sentence, and its Success becomes criteria.
  - `## Acceptance criteria`: checklist of things you can see or test. Start every check by hand with `Hand check: `, such as "Hand check: In the boss fight you see the camera glide over the mage's shoulder". User confirms these when feature finishes.
- **Answers only.** Settle every question in conversation, so doc holds only answers.
- **Task.** `feature` link to its feature, `scope`, `review`, its dependencies, and these sections:
  - `## Description`: two to four sentences of prose for whoever builds it. Say what changes, why, the one decision that isn't obvious, and in half a sentence why it does or doesn't get review. No lists.
  - `## Files`, when project's tracker reads one: paths task likely touches, one per item.
  - `## Acceptance criteria`: three to seven criteria. Each is one thing agent building it can test, small enough to tick as soon as it lands. Order them roughly as they get built.
- **Task wording.** Agent with none of this conversation reads task, so word it in style of Simplified Technical English (ASD-STE100). Feature doc stays plain and casual.
  - Use one word per concept: project glossary's term when it has one, never synonym.
  - Make each criterion check one thing in at most 20 words. Split criterion that joins two checks with "and".
  - State result you can check, such as "the login page shows the error", not intention.
  - Keep each description sentence to at most 25 words.
  - Replace vague words (should, properly, correctly, robust, various, etc., as needed, if possible) with the case they stand for.
  - Tracker's wording rules win when it has them. Its lint checks them.
- **Design values.** When task is built to match design, name design's file in its description. Put values measured from design in its criteria: sizes, spacing, type sizes, colours. "As on the canvas" can't be ticked.
- **Criteria, not subtasks.** Ticked criteria are progress tracker's views show. Make subtask only for piece that needs its own dependency or its own review, or could be built in parallel.
- **Idea.** Summary and free text, logged with tracker's idea verb. It becomes feature once it's worked out.
- **Lifetime.** Feature and its tasks live only while they're being built. `implement` deletes them once feature is done, so code and project's architecture docs stay only truth.

## Slicing

- **Vertical.** Default. Make each task one complete path through stack that leaves project working.
- **Core first.** Put simulation or core logic before UI or client on top of it.
- **Risk first.** Prove uncertain piece before building on it.
- **Independent.** Give no dependency to tasks that don't need each other's output.
- **Stack.** When feature ships as stack, each task is one request and depends on at most one task: the request it targets.

## Task sizing

| `scope` | Means | `review` |
|---|---|---|
| `small` | Few files in one place, nothing to decide | `none` |
| `medium` | One package or boundary, one or two decisions | `pending` when it changes core type, crosses package boundary, or carries logic with edge cases such as math, state or ordering |
| `large` | Several packages, or new core types | `pending` |

- **Values.** `review` is `none` (no review), `pending` (review is due) or `done` (it passed). `implement` moves `pending` to `done`.
- **Design.** Task built to match design, such as canvas, mockup or board, is `pending` at any scope. Only reviewer compares result with design by eye.
- **Split.** Split large task when it splits cleanly along Slicing.

## Done when

User approved doc and its tasks, no draft of them is left, lint passes, notes git tracks are committed, and reply ends with `/kit:implement` line.
