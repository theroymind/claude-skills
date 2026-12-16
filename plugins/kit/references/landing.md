# Landing

Rules for building task in its worktree and landing it, for [implement](../skills/implement/SKILL.md) and [orchestrate](../skills/orchestrate/SKILL.md). [Delivery](../skills/orchestrate/delivery.md) holds push, request and finish.

## Delivery

Delivery says where task forks from and lands, and which trailer each commit carries. Steps read feature's row. Request means merge request or pull request on forge.

- **Direct.** Default. Applies unless project's `CLAUDE.md` says it delivers by merge request, such as with line `Delivery: merge request`.
- **Stack.** Applies in such project when feature's `delivery` property is `stack`.
- **Request.** Applies in such project otherwise.

| Variant | Task forks from | Task lands on | Trailer |
|---|---|---|---|
| Direct | session's branch | session's branch | `Ticket: REF`: task's ref, or feature's ref on feature commit |
| Request | session's branch | session's branch | `Ticket: ID`: task's external id, else feature's, on every commit |
| Stack | its dependency's branch, else session's branch | its own branch, never landed | `Ticket: ID`: task's external id, else feature's, on every commit |

## Commit

Commit each task once, in its worktree. Tick every met criterion still unticked. Mark task done. Commit task's code, and its ticks when git tracks notes, together, with its `Ticket:` trailer (Delivery). When `CLAUDE.md` names architecture doc and change moves module's shape, update that doc in same commit.

## Worktrees

- **One per task.** Build every task in its own git worktree, including task built alone and task you build yourself. Main tree stays free for user and other sessions, whose uncommitted edits would fail gates or ride along in commit.
- **Make.** Run `git worktree add -b <task> <first worktree>/.claude/worktrees/<task>`. `<first worktree>` is repo's first worktree. Add that folder to repo's `.gitignore` when it isn't there. Fork task from branch its Delivery row names.
- **Setup.** When `CLAUDE.md` names worktree setup, such as links to untracked files, run it in each new worktree before building.
- **Land.** Run `sh ${CLAUDE_PLUGIN_ROOT}/scripts/land.sh <task> <gate command>` on committed task, one task at a time, from session's tree. When `${CLAUDE_PLUGIN_ROOT}` shows unexpanded, use folder one level above folder that holds this file.
- **Session's branch.** Tasks land on branch checked out in session's tree. That is ticket's branch when session runs in linked worktree.
- **What `land.sh` does.** Rebases task onto session's branch, runs gates when that branch moved since task forked, fast-forwards it, removes task's worktree and branch.
- **Failure.** On conflict or failed gate, `land.sh` stops and says what to fix. Fix it in worktree and land again.
- **Push.** With Direct, push after each landing, when `CLAUDE.md` says to push.

## Request and Stack

- **One feature per run.** With Request, build one feature per run: feature session's branch is for. Every task lands on that branch, and branch holds one request. When several features have ready tasks, ask which as choice ([asking](asking.md)).
- **Wrong branch.** With Request or Stack, when session's branch is project's default branch or names another ticket, ask choice before building: stop so user moves to ticket's branch (recommended), make ticket's branch from default branch, or deliver this run Direct.
- **No external id.** When task and feature have no external id, use Direct's trailers.
- **After delivery.** Once feature's request is open, push each new commit on delivered branch once its gates pass. Push rebased branch with `--force-with-lease`.

## Stack

- **Branch.** Name stacked task's branch `<session's branch>-<task>`, unless `CLAUDE.md` names pattern. Use `-`, not `/`: git can't hold branch `x/y` beside branch `x`.
- **Worktree.** Make it with `git worktree add -b <branch> <first worktree>/.claude/worktrees/<task> <base branch>`. Keep it until task's request is open, then remove it and keep branch. For later commit on that branch, add worktree back with same command without `-b` and base branch.
- **Commit** task's code on its own branch, in its worktree. Never land it with `land.sh`.
- **Notes.** Tick verified criteria. Leave required human checks unticked until the user confirms them. Keep the task open while any such check is pending, even when the tracker allows completion. Otherwise mark it done in session's tree, where tracker reads them, so its request holds only code. Give its implementor tick command run from session's tree. When git tracks notes, commit them on session's branch with `Ticket:` trailer.
- **Fixes.** Commit each fix on branch of task whose code it changes. After any commit on stacked task's branch, rebase each branch above it, bottom first, with `git rebase <dependency's branch>` in its worktree. Run gates on each rebased branch before pushing.

## Gates

Gates are repo's test and check commands. Run gates only on code no run has covered:

- **Implementor.** Implementor runs gates before it reports, so its commit needs no second run.
- **`land.sh`.** It runs gates when it rebased task onto commits task's agent never tested.
- **Pre-commit hook.** When repo's pre-commit hook runs gates, commit is the run for small task you built yourself. Send every commit through hooks. Report hook that is too slow as finding in Report.
- **Slow check.** Check that runs for minutes, such as end-to-end suite or run of every scripted scenario, whether repo names it gate or step after one. Run it once per batch, in session, after batch lands. Agent waiting minutes on one command sits idle past its prompt cache's lifetime. Send failure to fresh implementor, or fix small one yourself.
