---
name: orchestrate
description: "Builds a feature's planned tasks in batches, small ones in session and larger ones in implementor agents, then runs one review. Use when picking up the next tasks to build unattended."
argument-hint: [feature or tasks] [manual]
---

# Orchestrate

Builds tasks `breakdown` wrote, in parallel batches of ready tasks, with one commit per task and one review per feature. Runs unattended unless asked for `manual` (Modes). Send one task built by hand to `implement`, and change too small for task to `build`.

## Steps

1. **Pick batch.** With Request or Stack delivery, read Request and Stack in [landing](../../references/landing.md) first. With feature in `$ARGUMENTS`, batch is that feature's ready tasks. With tasks in `$ARGUMENTS`, batch is those tasks. Otherwise batch is every ready task of every feature. Show each task with its feature. Start each task, and each feature still to do. Set started for each task and feature you start. Tell user which tasks you picked, in one line. Steps name tracker actions by verb: [tix](../../references/tix.md) maps them, and [upstream](../../references/upstream.md) maps upstream verbs.
2. **Build batch** at once, each task by its `scope`, each in its own worktree ([landing](../../references/landing.md)):
   - `medium` or `large`: dispatch one `kit:implementor` per task, as [dispatch](dispatch.md) says. Dispatch all before building anything yourself.
   - `small`: load `kit:build` with Skill tool. Build task yourself while implementors run. Tick each criterion as soon as its code and tests pass.
3. **Verify** each task as soon as its report arrives, without waiting for rest of batch (Verifying). Done when every ticked criterion is met and task's gates pass.
4. **Commit** each task once, in its own commit, in its worktree. Tick every met criterion still unticked. Mark task done. Commit task's code, and its ticks when git tracks notes, together, with its `Ticket:` trailer ([landing](../../references/landing.md)). Land each worktree its Delivery row lands, one at a time (Worktrees in landing). When whole batch has landed, run slow checks (Gates in landing). When `CLAUDE.md` names architecture doc and change moves module's shape, update that doc in same commit.
5. **Report** batch in chat. Per task: what changed, decisions made, anything flagged, path of each screenshot, and open hand checks, each with command that shows it. Name each commit as `git show HASH` and each task by its show command. Then go on as mode says (Modes).
6. **Approve.** In manual mode, wait for reply. Unattended, approve at once. For changes to task: start it again, brief fresh implementor that starts from `git show HASH` (or fix small task yourself), repeat from step 3, and commit fix with same trailer. On approval, go to step 1 for next batch. When feature has no ready task left, load `kit:deliver` with Skill tool for it, and say whether mode is unattended.

## Modes

Mode is unattended unless `$ARGUMENTS` holds word `manual`. User changes mode at any time by saying so.

- **Unattended.** Go from each Report straight to next step, without ending turn. End run with one report: every commit, every decision made in user's place, and every open hand check with command that shows it.
- **Manual.** End turn after each Report, asking for approval as review ([asking](../../references/asking.md)).
- **Both.** When criterion can't be met as written, or task contradicts code, ask choice at once. Keep building tasks that question doesn't touch.

## Verifying

- **Where.** Check task in its worktree, from its report and its ticked criteria.
- **Diff.** Read diff only where report flags something, where gate fails, or when task's `review` is `none`. Feature's reviewers read rest.
- **Screenshots.** Check screenshot criterion from report's line on that screenshot and any state saved beside it. Read image only where report flags it or nothing else settles criterion. Image stays in context for rest of session, and Report hands every screenshot to user.
- **Unmet criterion.** Untick every ticked criterion change doesn't meet.
- **Gate failure.** Send it back to task's implementor, or fix it yourself on small task. Then verify again.
- **No obvious fix.** When criterion isn't met and fix isn't obvious, report gap and ask as choice ([asking](../../references/asking.md)) before going on.

## Done when

Every picked task is committed, ticked, done, approved and landed. `deliver` ran for each feature with no task left.
