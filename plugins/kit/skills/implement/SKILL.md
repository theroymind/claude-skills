---
name: implement
description: "Builds one planned task in this session with build, and commits it. Use when picking up one task by hand."
argument-hint: [task]
---

# Implement

Builds one task `feature` wrote, in this session, with one commit. Send batch of tasks to build unattended to `orchestrate`, and change too small for task to `build`.

## Steps

1. **Pick task.** With task in `$ARGUMENTS`, build that task. Otherwise ask which as choice from ready tasks ([asking](../../references/asking.md)). Steps name tracker actions by verb: [tix](../../references/tix.md) maps them, and [upstream](../../references/upstream.md) maps upstream verbs.
2. **Show** task with its feature.
3. **Start** task, and its feature when still to do. Set started for each one you start.
4. **Make worktree** for task, forked from branch its Delivery row names (Worktrees in [landing](../../references/landing.md)).
5. **Build.** Load `kit:build` with Skill tool, and build task in its worktree. Tick each criterion as soon as its code and tests pass.
6. **Verify.** Run task's gates (Gates in landing). Done when every ticked criterion is met and gates pass.
7. **Commit** task once, in its worktree. Tick every met criterion still unticked. Mark task done. Commit task's code, and its ticks when git tracks notes, together, with its `Ticket:` trailer (Delivery in landing). When `CLAUDE.md` names architecture doc and change moves module's shape, update that doc in same commit.
8. **Land** worktree when its Delivery row lands it (Worktrees in landing).
9. **Report** in chat: what changed, decisions made, anything flagged, path of each screenshot, and open hand checks, each with command that shows it. Name commit as `git show HASH`. When feature has no task left, name `/kit:orchestrate FEATURE`, which runs its review and delivery.

## Done when

Task is committed, ticked, done and landed as its Delivery row says.
