# Landing

Rules for building task in its worktree and landing it, for [implement](../skills/implement/SKILL.md) and [orchestrate](../skills/orchestrate/SKILL.md).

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

## Worktrees

- **One per task.** Build every task in its own git worktree, including task built alone and task you build yourself. Main tree stays free for user and other sessions, whose uncommitted edits would fail gates or ride along in commit.
- **Make.** Run `git worktree add -b <task> <first worktree>/.claude/worktrees/<task>`. `<first worktree>` is repo's first worktree. Add that folder to repo's `.gitignore` when it isn't there. Fork task from branch its Delivery row names.
- **Land.** Run `sh ${CLAUDE_PLUGIN_ROOT}/scripts/land.sh <task> <gate command>` on committed task, one task at a time, from session's tree. When `${CLAUDE_PLUGIN_ROOT}` shows unexpanded, use folder one level above folder that holds this file.
- **Session's branch.** Tasks land on branch checked out in session's tree. That is ticket's branch when session runs in linked worktree.
- **What `land.sh` does.** Rebases task onto session's branch, runs gates when that branch moved since task forked, fast-forwards it, removes task's worktree and branch.
- **Failure.** On conflict or failed gate, `land.sh` stops and says what to fix. Fix it in worktree and land again.

## Gates

Gates are repo's test and check commands. Run gates only on code no run has covered:

- **Implementor.** Implementor runs gates before it reports, so its commit needs no second run.
- **`land.sh`.** It runs gates when it rebased task onto commits task's agent never tested.
- **Pre-commit hook.** When repo's pre-commit hook runs gates, commit is the run for small task you built yourself. Send every commit through hooks. Report hook that is too slow as finding in Report.
- **Slow check.** Check that runs for minutes, such as end-to-end suite or run of every scripted scenario, whether repo names it gate or step after one. Run it once per batch, in session, after batch lands. Agent waiting minutes on one command sits idle past its prompt cache's lifetime. Send failure to fresh implementor, or fix small one yourself.
