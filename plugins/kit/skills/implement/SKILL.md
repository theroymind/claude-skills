---
name: implement
description: "Builds one planned task in this session with build, and commits it. Use when picking up one task by hand."
argument-hint: [task]
---

# Implement

Builds one task `breakdown` wrote, in this session, with one commit. Send batch of tasks to build unattended to `orchestrate`, and change too small for task to `build`.

## Steps

1. **Pick task.** With task in the request, build that task. Otherwise ask which as choice from ready tasks ([asking](../../references/asking.md)). With Request or Stack delivery, read Request and Stack, and Stack, in [landing](../../references/landing.md) first. Steps name tracker actions by verb: [tix](../../references/tix.md) maps them, and [upstream](../../references/upstream.md) maps upstream verbs.
2. **Show** task with its feature.
3. **Start** task, and its feature when still to do. Set started for each one you start.
4. **Make worktree** for task, forked from branch its Delivery row names (Worktrees in [landing](../../references/landing.md)).
5. **Build.** Follow [build](../build/SKILL.md) to build the task in its worktree. Tick each automated criterion as soon as its code and tests pass. Follow [Human prerequisites](../orchestrate/SKILL.md#human-prerequisites) for required user decisions.
6. **Verify.** Run task's gates (Gates in landing). Done when every ticked criterion is met and gates pass.
7. **Commit** task as Commit in landing says.
8. **Land** worktree when its Delivery row lands it (Worktrees in landing). Then run slow checks once (Gates in landing).
9. **Report** in chat: what changed, decisions made, anything flagged, path of each screenshot, and open hand checks, each with command that shows it. Name commit as `git show HASH`. When feature has no task left, give one command for review and delivery. In Codex, use `$kit:orchestrate FEATURE`. In Claude Code, use `/kit:orchestrate FEATURE`.

## Done when

Work is committed and landed as its Delivery row says. Mark the task done only after all required human checks pass.
