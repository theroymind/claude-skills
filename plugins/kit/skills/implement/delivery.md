# Delivery by request

Rules for Request and Stack rows of Delivery in [landing](../../references/landing.md) and [orchestrate](../orchestrate/SKILL.md). Tables there say what differs between rows. These rules say how. Tracker verbs: [tix](../../references/tix.md). Upstream verbs: [upstream](../../references/upstream.md).

## Before step 1

- **Merged features.** Find each recorded request and read its state with forge's CLI, such as `gh pr view URL --json state` for GitHub or `glab mr view` for GitLab. Finish each feature whose every request is merged (Finish feature in orchestrate). Leave open feature with request still open, or closed unmerged, so review comment can still become one of its tasks.
- **One feature per run.** With Request, build one feature per run: feature session's branch is for. Every task lands on that branch, and branch holds one request. When several features have ready tasks, ask which as choice ([asking](../../references/asking.md)).
- **Default branch.** With Request, when session's branch is project's default branch, ask choice before building: stop so user moves to ticket's branch (recommended), or deliver this run Direct.

## Request and Stack

- **No external id.** When task and feature have no external id, use Direct's trailers.
- **Open each request** row's Request column names. Title it with feature's title, followed by task's title for stack. Link feature's external URL. Use command `CLAUDE.md` names, else forge's CLI, such as `glab mr create` for GitLab or `gh pr create` for GitHub. Never merge it.
- **Record its URL** on note that row's URL on column names: set property `request=URL`.
- **Upstream.** Link request on feature's ticket and on ticket of each task it holds. When feature's last request is open, set feature and its tasks in review.
- **After delivery.** Push each new commit on delivered branch once its gates pass. Push rebased branch with `--force-with-lease`.

## Stack

- **Branch.** Name stacked task's branch `<session's branch>-<task>`, unless `CLAUDE.md` names pattern. Use `-`, not `/`: git can't hold branch `x/y` beside branch `x`.
- **Worktree.** Make it with `git worktree add -b <branch> <first worktree>/.claude/worktrees/<task> <base branch>`. Keep it until task's request is open, then remove it and keep branch. For later commit on that branch, add worktree back with same command without `-b` and base branch.
- **Commit** task's code on its own branch, in its worktree. Never land it with `land.sh`.
- **Notes.** Tick task's criteria and mark it done in session's tree, where tracker reads them, so its request holds only code. Give its implementor tick command run from session's tree. When git tracks notes, commit them on session's branch with `Ticket:` trailer.
- **Fixes.** Commit each fix on branch of task whose code it changes. After any commit on stacked task's branch, rebase each branch above it, bottom first, with `git rebase <dependency's branch>` in its worktree. Run gates on each rebased branch before pushing.
- **Review commits.** Add `--branches` to feature review's `git log`, since commits sit on task branches.
