# Delivery by request

Rules for the Request and Stack rows of Delivery in [implement](SKILL.md). The table there says what differs between the rows, and these rules say how.

## Before step 1

- **Merged features.** Find each recorded request (Tracker) and read its state with the forge's CLI, such as `gh pr view URL --json state` for GitHub or `glab mr view` for GitLab. Finish each feature whose every request is merged (step 8). A feature with a request still open, or closed unmerged, stays open, so a review comment can still become one of its tasks.
- **One feature per run.** With Request, a run builds one feature, the one the session's branch is for, since every task lands on that branch and it holds one request. When several features have ready tasks, ask which as a choice ([asking](../../references/asking.md)).
- **Default branch.** With Request, when the session's branch is the project's default branch, ask a choice before building: stop so the user moves to the ticket's branch (recommended), or deliver this run Direct.

## Request and Stack

- **No external id.** When the feature has no external id, its commits carry Direct's trailers.
- **Open each request** the row's Request column names. Title it with the feature's title, followed by the task's title for a stack, and link the feature's external URL. Use the command `CLAUDE.md` names, else the forge's CLI, such as `glab mr create` for GitLab or `gh pr create` for GitHub. Never merge it.
- **Record its URL** on the note the row's URL on column names, by setting the property `request=URL` (Tracker).
- **After delivery**, push each new commit on a delivered branch once its gates pass, and a rebased branch with `--force-with-lease`.

## Stack

- **Branch.** Name a stacked task's branch `<session's branch>-<task>`, unless `CLAUDE.md` names a pattern. Use `-`, not `/`: git can't hold a branch `x/y` beside a branch `x`.
- **Worktree.** Make it with `git worktree add -b <branch> <first worktree>/.claude/worktrees/<task> <base branch>`. Keep it until the task's request is open, then remove it and keep the branch. For a later commit on that branch, add the worktree back with the same command without `-b` and the base branch.
- **Commit** the task's code on its own branch, in its worktree, and never land it with `land.sh`.
- **Notes.** Tick its criteria and mark it done in the session's tree, where the tracker reads them, so its request holds only code. Give its implementor the tick command run from the session's tree. When git tracks the notes, commit them on the session's branch with the `Ticket:` trailer.
- **Fixes.** Commit each fix on the branch of the task whose code it changes. After any commit on a stacked task's branch, rebase each branch above it, bottom first, with `git rebase <dependency's branch>` in its worktree, and run the gates on each rebased branch before pushing.
- **Review commits.** Add `--branches` to the feature review's `git log`, since the commits sit on the task branches.
