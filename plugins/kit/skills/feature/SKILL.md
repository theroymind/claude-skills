---
name: feature
description: Plans a feature in one conversation, from research to a short feature doc and its tasks. Use when the user asks to plan, scope or design a feature, hands over a ticket URL to plan from, has a vague idea to work out, or wants to log an idea.
argument-hint: [feature, ask or ticket URL]
---

# Feature

One conversation that ends in two things: a feature doc anyone can read in a minute, and the tasks that build it. An idea, meaning a one-off thought the user isn't ready to work out, skips the conversation: log it as an idea (Notes) and stop. A task that already exists goes to `implement`.

## Steps

1. **Research.** When the ask is a ticket URL or id from an outside tracker, read that ticket first with the session's tracker tools: its title, description and criteria become the ask, and its id and URL become the feature's external ref. When that ticket has acceptance criteria, take the ticket path: the ticket settles who it's for, why and what done looks like. Before asking anything, find what the ask touches: the project's intent and pillars, the features, ideas and tasks in progress near it, the architecture docs `CLAUDE.md` names for each module it would change, and that code and its recent commits. Read notes through the tracker `CLAUDE.md` names (Tracker): list the notes, then the notes near each one close to the ask, and otherwise the files [artifacts](../../references/artifacts.md) locates. Done when you can name every note and file the feature overlaps or contradicts.
2. **Align, when the ask is fuzzy.** When the ask leaves out who it's for, why it matters now, or what done looks like, and research doesn't answer them, pin down the intent first as [aligning](../../references/aligning.md) says. Done when the user has confirmed every line of it, Out of scope included. Skip this step on the ticket path.
3. **Talk it through.** Ask one question at a time with `AskUserQuestion` as a choice ([asking](../../references/asking.md)), with your best guess as the recommended option. Cover:
   - who it's for and what they get
   - the approach
   - how it fits the project's pillars, when it has them (a failing pillar cuts or softens the feature)
   - the types, modules and boundaries it adds or changes, sized against where the project is heading
   - for a feature that adds a variant beside existing ones, such as a second way to run a session, a new payment method or another storage backend: the table and shape from [variants](../../references/variants.md)
   - when the project's `CLAUDE.md` says it delivers by merge request: one request or a stack, a request per task (Slicing)

   Skip what the intent from step 2 already settled. On the ticket path, skip who it's for: the ticket settled it. Done when you can predict the user's next three answers and nothing is left open.
4. **Write the feature doc.** Use plain, casual words, in the sections of Notes, starting from the project's feature template when it has one.
5. **Break it into tasks.** Each task is one slice (Slicing), starting from the project's task template when it has one. Write its description, files and criteria as Notes says. Set its dependencies, `scope` and `review` (Task sizing).
6. **Save as drafts.** Write each note once, straight to the tracker as a draft, which keeps it out of the ready tasks until approved: draft the feature, with its external ref when the ask has one, then draft each task with its description, criteria, files, `scope`, `review` and summary, then set its dependencies. Done when the tracker's lint passes on every draft. Without a tracker, go to step 7 and write the files at step 8.
7. **Review.** Show the feature doc in full, then the variants table when the feature has one, then one line per task: id, title, `scope`, `review`, dependencies and summary. End the turn asking for approval as a review ([asking](../../references/asking.md)), naming the show command for a task's full text and offering to print any tasks the user names in full. Apply changes to the drafts in place (set a property, set a criterion, depend, undepend), lint, and show the summary again, until the user approves. Without a tracker, show the doc and every task in full.
8. **Approve.** Open every draft. Without a tracker, write the files where [artifacts](../../references/artifacts.md) says. Commit the notes. End with the line that builds them, ready to paste: `/kit:implement` followed by the id of each task that is ready now.

## Tracker

The steps name tracker actions by verb. With tix they are the commands in [tix](../../references/tix.md); another tracker that `CLAUDE.md` names has its own.

## Notes

- **The template wins.** When the project has a template for a note type, its sections and the guidance written in them are the rules, and the bullets below fill in only what it leaves out.
- **One job per part.** Nothing in a note says what another part already says. If a sentence in a description would pass as a criterion, make it one and cut it from the description.
- **Feature doc.** `## Description` says what the user or player gets, why it fits, how it works (the types, where the code goes, what it reuses), and anything decided along the way, in prose of at most three short paragraphs. When step 2 ran, its Outcome, User and Why now feed the description, its Out of scope ends it in one sentence, and its Success becomes criteria. When the project delivers by merge request, the description says whether the feature ships as one request or a stack. `## Acceptance criteria` is a checklist of things you can see or test. Every check by hand goes here and starts with `Hand check: `, such as "Hand check: In the boss fight you see the camera glide over the mage's shoulder": the user confirms these when the feature finishes. Settle every question in the conversation, so the doc holds only answers.
- **Ticket's feature doc.** On the ticket path, the title is the ticket's title, and the external ref is the ticket's id and URL. Its criteria are the ticket's criteria, plus any `Hand check: ` the conversation adds. Its description says how it works and each decision made in step 3, in place of what the user gets and why: the ticket says those.
- **Task.** A `feature` link to its feature, `scope`, `review`, its dependencies, and these sections:
  - `## Description`: two to four sentences of prose for whoever builds it, saying what changes, why, the one decision that isn't obvious, and in half a sentence why it does or doesn't get a review. No lists.
  - `## Files`, when the project's tracker reads one: the paths it likely touches, one per item.
  - `## Acceptance criteria`: three to seven criteria, each one thing the agent building it can test, small enough to tick as soon as it lands, in roughly the order it gets built.
- **Task wording.** A task is read by an agent with none of this conversation, so word it in the style of Simplified Technical English (ASD-STE100). The feature doc stays plain and casual.
  - One word per concept: use the project glossary's term when it has one, and never swap in a synonym.
  - Each criterion checks one thing in at most 20 words. Split a criterion that joins two checks with "and".
  - A criterion states a result you can check, such as "the login page shows the error", not an intention.
  - A description sentence runs at most 25 words.
  - No vague words, such as should, properly, correctly, robust, various, etc., as needed or if possible. Name the case instead.
  - The tracker's wording rules win when it has them, and its lint checks them.
- **Design values.** A task built to match a design names the design's file in its description, and its criteria carry the values measured from it: sizes, spacing, type sizes, colours. "As on the canvas" can't be ticked.
- **Criteria, not subtasks.** Ticked criteria are the progress a tracker's views show. Make a subtask only for a piece that needs its own dependency, its own review, or could be built in parallel.
- **Idea.** A summary and free text, logged with the tracker's idea verb. It becomes a feature once it's worked out.
- **Lifetime.** A feature and its tasks live only while they're being built: `implement` deletes them once the feature is done, so the code, and any architecture docs the project keeps, stay the only truth.

## Slicing

- **Vertical** by default: each task is one complete path through the stack and leaves the project working.
- **Core first**: simulation or core logic before the UI or client on top of it.
- **Risk first**: prove the uncertain piece before building on it.
- Tasks that don't need each other's output have no dependency between them.
- **Stack**: when the feature ships as a stack, each task is one request and depends on at most one task, the request it targets.

## Task sizing

| `scope` | Means | `review` |
|---|---|---|
| `small` | A few files in one place, nothing to decide | `none` |
| `medium` | One package or boundary, a decision or two | `pending` when it changes a core type, crosses a package boundary, or carries logic with edge cases such as math, state or ordering |
| `large` | Several packages, or new core types | `pending` |

`review` is `none` (no review), `pending` (a review is due) or `done` (it passed); `implement` moves `pending` to `done`. A task built to match a design, such as a canvas, mockup or board, is `pending` at any scope, since only a reviewer compares the result with the design by eye.

Split a large task when it splits cleanly along Slicing.

## Done when

The user approved the doc and its tasks, no draft of them is left, the lint passes, the notes are committed and the reply ends with the `/kit:implement` line.
