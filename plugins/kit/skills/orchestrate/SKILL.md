---
name: orchestrate
description: "Builds a feature's planned tasks in batches, small ones in session and larger ones in implementor agents, then reviews, verifies and delivers each feature with no task left. Use when picking up the next tasks to build unattended, when a built feature needs review or its request opened, or when user answers a feature's hand checks."
argument-hint: "[epic, feature or tasks] [manual]"
---

# Orchestrate

Builds tasks `breakdown` wrote, in parallel batches of ready tasks, with one commit per task. Then reviews, verifies and delivers each feature with no task left. Runs unattended unless asked for `manual` (Modes). Send one task built by hand to `implement`, and change too small for task to `build`.

## Steps

1. **Finish merged.** With Request or Stack delivery, read state of each recorded request, as Merged in [delivery](delivery.md) says. Finish each feature whose every request is merged (Finish in delivery). Steps name tracker actions by verb: [tix](../../references/tix.md) maps them, and [upstream](../../references/upstream.md) maps upstream verbs.
2. **Pick batch.** With Request or Stack delivery, read Request and Stack in [landing](../../references/landing.md) first. For an epic, list its child features and select only ready tasks under those features. With feature in the request, batch is that feature's ready tasks. With tasks in the request, batch is the ready subset of those tasks. Report unmet dependencies. Otherwise pick all ready tasks. Filter by task type to avoid dispatching parent tickets. Show each task with its feature. Start each task, and each feature still to do. Set started for each task and feature you start. Tell user which tasks you picked, in one line. When feature in the request has no task left, go to step 8.
3. **Build batch** at once, each task by its `scope`, each in its own worktree ([landing](../../references/landing.md)):
   - `medium` or `large`: dispatch one [implementor](../../agents/implementor.md) per task, as [dispatch](dispatch.md) says. Dispatch all before building anything yourself.
   - `small`: follow [build](../build/SKILL.md). Build task yourself while implementors run. Tick each automated criterion as soon as its code and tests pass.
4. **Verify** each task as soon as its report arrives, without waiting for rest of batch (Verifying). Done when every ticked criterion is met and task's gates pass.
5. **Commit** each task in its own commit, as Commit in [landing](../../references/landing.md) says. Land each worktree its Delivery row lands, one at a time (Worktrees in landing). When whole batch has landed, run slow checks (Gates in landing).
6. **Report** batch in chat. Per task: what changed, decisions made, anything flagged, path of each screenshot, and open hand checks, each with command that shows it. Name each commit as `git show HASH` and each task by its show command. Then go on as mode says (Modes).
7. **Approve.** In manual mode, wait for reply. Unattended, approve verified implementation work only. Apply Human prerequisites in both modes. For changes to task: start it again, brief fresh implementor that starts from `git show HASH` (or fix small task yourself), repeat from step 4, and commit fix with same trailer. On approval, go to step 2 for next batch. When every task of feature is done, go to step 8 for it.
8. **Deliver** each feature with no task left (Deliver). Then go to step 2 until no ready task is left.
9. **Report** run, as Modes says.

## Modes

Mode is unattended unless the request specifies `manual`. User changes mode at any time by saying so.

- **Unattended.** Go from each step straight to next, without ending turn.
- **Manual.** End turn after each batch Report, asking for approval as review ([asking](../../references/asking.md)). Deliver runs without stopping in both modes.
- **Both.** When criterion can't be met as written, or task contradicts code, ask choice at once. Keep building tasks that question doesn't touch.
- **Run report.** End run with one report, in this order:
  1. Attention list (Attention).
  2. Every commit, each request's URL, and each feature finished.
  3. Proof table, one row per feature criterion ticked this run: criterion, proof (test name, driver script or command), who ran it (you or verifier), evidence path.
  4. Every open hand check, numbered, with command that shows it.
  5. Every Refactor note from every review, numbered R1 on, with its feature.
  6. One line: "Reply pass, or fail with a note, for any hand check number, and with the R numbers to log as ideas."

## Attention

Opens run report. Lists where run's result deserves user's eye, each item one line with its feature and where to look. Write "Attention: none" when every group is empty.

- **Unproven.** Criterion ticked with no proof user can run again. Criterion you could not prove.
- **Inconclusive.** Drive check verifier could not settle, with what would settle it.
- **Loosened gates.** Every line `sh <skill folder>/../../scripts/attention.sh HASH...` prints for feature's commits, listed by trailer ([feature review](feature-review.md) step 2). `<skill folder>` is folder that holds this file.
- **Findings left.** Review finding ranked Blocking, Bug or Latent that run did not fix, with reason.
- **Decisions.** Each decision made in user's place.
- **Replaced scripts.** Driver script verifier replaced because it did not assert its criterion.

## Deliver

Runs once per feature with no task left. Never stops to ask.

1. **Review.** When any task of feature has `review` `pending`, review feature as [feature review](feature-review.md) says.
2. **Verify.** When feature has `Drive check: ` criterion, prove each one as [feature verify](feature-verify.md) says.
3. **Tick proven criteria.** Tick each plain feature criterion from its proof: test, script or command you run. Keep each proof's command for run report. List in run report each one you cannot prove.
4. **Push and open request.** With Request or Stack, push, and open each request not open yet, as [delivery](delivery.md) says.
5. **Finish** feature when its Delivery row says it is finished (Finish in delivery). Feature with open hand check or unticked Drive check stays unfinished under Direct.

## Replies to run report

- **Pass.** Tick hand check. Tick it only on user's pass.
- **Fail.** Log task under feature, written and sized as [breakdown](../breakdown/SKILL.md) says (Notes, Task sizing), with user's note in its description. Open task. Give one command to build it. In Codex, use `$kit:orchestrate FEATURE`. In Claude Code, use `/kit:orchestrate FEATURE`.
- **No answer.** Leave hand check open.
- **R numbers.** Log each picked Refactor note as Refactor notes in [review](../review/SKILL.md) says.
- **Then** finish each feature its Delivery row now calls finished (Finish in [delivery](delivery.md)).

## Human prerequisites

Before dispatch, check for tasks that require a user's decision. For a decision-only task, show the evidence and ask for the named check once. Leave it open until the user explicitly passes it for that revision. Record the answer against the evidence. A failure needs correction and another check. A skip leaves the dependency open.

For mixed tasks, land verified code but keep the task open while its required check is pending. Skip blocked dependents and continue independent work. When only blocked work remains, report what is waiting and stop. Resume from recorded decisions without rebuilding completed work. Ordinary feature hand checks go in run report.

## Verifying

- **Where.** Check task in its worktree, from its report and its ticked criteria.
- **Diff.** Read diff only where report flags something, where gate fails, or when task's `review` is `none`. Feature's reviewers read rest.
- **Screenshots.** Check screenshot criterion from report's line on that screenshot and any state saved beside it. Read image only where report flags it or nothing else settles criterion. Image stays in context for rest of session, and Report hands every screenshot to user.
- **Review per task.** When user asks for review per task, review each task after Verify as [feature review](feature-review.md) says, over its uncommitted diff, before its commit.
- **Unmet criterion.** Untick every ticked criterion change doesn't meet.
- **Gate failure.** Send it back to task's implementor, or fix it yourself on small task. Then verify again.
- **No obvious fix.** When criterion isn't met and fix isn't obvious, report gap and ask as choice ([asking](../../references/asking.md)) before going on.

## Done when

Verified work is committed and landed. Only tasks meeting all required checks are done. Every feature with no task left is reviewed, verified, delivered as its Delivery row says, and finished when its row calls it finished. Run report opens with Attention list and holds proof for every criterion ticked. It lists outstanding human prerequisites with their blocked tasks, every open hand check and every Refactor note.
