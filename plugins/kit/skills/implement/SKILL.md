---
name: implement
description: "Builds a feature's planned tasks, small ones in session and larger ones in implementor agents, then runs one review. Use when picking up the next task."
argument-hint: [tasks] [manual]
---

# Implement

Builds the tasks `feature` wrote in batches of ready tasks, in parallel, commits each task once, and reviews each feature once at the end. It runs unattended unless asked for `manual` (Modes). A change too small to need a task goes to `build`.

## Steps

1. **Pick the batch.** First read the state of each recorded request from the forge's CLI, and finish each feature whose every request is merged (Delivery, step 8). With tasks in `$ARGUMENTS`, the batch is those tasks. Otherwise it is every ready task of every feature, which builds in parallel since none waits on another. Show each with its feature, start each one, and start each feature too while it is still to do. Then tell the user which tasks you picked, in one line. With Request delivery, check the session's branch first (Delivery).
2. **Build the batch** at once, each task by its `scope`:
   - `medium` or `large`: dispatch one `kit:implementor` per task (Dispatch), all before building anything yourself.
   - `small`: load `kit:build` with the Skill tool and build it yourself while the implementors run, ticking each criterion as soon as its code and tests pass.
3. **Verify** each task as soon as its report arrives, without waiting for the rest of the batch (Dispatch). Check each task in its worktree from its report and its ticked criteria. Read its diff only where the report flags something, where a gate fails, or when its `review` is `none`, since the feature's reviewers read the rest. Check a criterion a screenshot proves from the report's line on that screenshot and any state saved beside it, and read the image only where the report flags it or nothing else can settle the criterion: an image stays in the context for the rest of the session, and the Report hands every screenshot to the user. Untick any ticked criterion the change doesn't meet. Send gate failures back to the task's implementor, or fix them yourself on a small task, then verify again. When a criterion isn't met and the fix isn't obvious, report the gap and ask as a choice ([asking](../../references/asking.md)) before going on.
4. **Commit** each task once, in its own commit, in its worktree. Tick any criterion the change meets that is still unticked, mark the task done, and commit the task's code and ticks together with its `Ticket:` trailer (Delivery; Gates says which run counts). A stacked task's ticks stay out of that commit, and its branch never lands (Delivery). Then land the worktrees one at a time (Worktrees), pushing when Delivery says, and once the whole batch has landed, run the slow checks (Gates). When `CLAUDE.md` says where the project documents its architecture, a change that moves a module's shape updates that doc in the same commit.
5. **Report** the batch in the chat: per task, what changed, the decisions made, anything flagged, the path of each screenshot, and the open hand checks, each with the command that shows it. Name each commit as `git show HASH` and each task by its show command. Then go on as the mode says (Modes).
6. **Approve**, in manual mode from the reply, and unattended at once. For changes to a task, start it again, then brief a fresh implementor that starts from `git show HASH`, or fix it yourself on a small task, then repeat from step 3 and commit the fix with the same trailer. On approval, go back to step 1 for the next batch; once a feature has no ready task left, go to step 7 for it.
7. **Review and deliver** each feature once, after its last task is approved. Review it when any of its tasks has `review` `pending` (Feature review). Then deliver it as its row in Delivery says.
8. **Finish the feature** once every task is done and its row in Delivery says it is finished: fold anything that must outlast the feature into the project's architecture docs, when it has them, and delete the feature's doc and its tasks. Commit that as `Finish <feature>` with the feature's `Ticket:` trailer (Delivery) only when it changes a file git tracks.

## Modes

The mode is unattended unless `$ARGUMENTS` holds the word `manual`. The user changes it at any time by saying so.

- **Unattended.** Go from each Report straight to the next step, without ending the turn. Run the feature review and its fixes the same way. With Direct, finish a feature with no open hand check without asking, and leave a feature with an open hand check unfinished. End the run with one report: every commit, every decision made in the user's place, and every open hand check with the command that shows it.
- **Manual.** End the turn after each Report asking for approval as a review ([asking](../../references/asking.md)). With Direct, finish a feature only on the user's word.
- **Both.** Ask a choice as soon as a criterion can't be met as written or a task contradicts the code (step 3), and keep building the tasks that question doesn't touch.

## Delivery

Delivery says where tasks land, which trailer each commit carries, how the work leaves the machine, and when the feature is finished. It is Request when the project's `CLAUDE.md` says it delivers by merge request, such as with the line `Delivery: merge request`. It is Stack for such a project's feature whose description says it ships as a stack. Otherwise it is Direct.

| Variant | Task lands on | Trailer | Push | Deliver | Finished when |
|---|---|---|---|---|---|
| Direct (default) | session's branch | `Ticket: REF`, the task's ref, or the feature's on a feature commit | after each landing, when `CLAUDE.md` says to push | nothing more | the user confirms its criteria (Modes) |
| Request | session's branch | `Ticket: ID`, the feature's external id, on every commit | at delivery, after the feature review | open one request, record its URL, never merge | its request is merged |
| Stack | its own branch, never landed | `Ticket: ID`, the feature's external id, on every commit | at delivery, after the feature review, every task's branch | open one request per task, record each URL, never merge | every task's request is merged |

- **No external id.** When a Request or Stack feature has no external id, its commits carry Direct's trailers.
- **Default branch.** With Request, when the session's branch is the project's default branch, ask a choice ([asking](../../references/asking.md)) before building: stop so the user moves to the ticket's branch (recommended), or deliver this run Direct.
- **Open the request** from the session's branch to the default branch, titled with the feature's title and linking its external URL. Use the command `CLAUDE.md` names, else the forge's CLI, such as `glab mr create` for GitLab or `gh pr create` for GitHub.
- **Record the URL** on the feature by setting the property `request=URL` (Tracker).
- **Read the state** of a recorded request with the forge's CLI, such as `glab mr view URL` or `gh pr view URL --json state`. A feature with a request still open or closed unmerged stays open, so a review comment can still become one of its tasks.
- **After delivery**, push each new commit on a delivered branch once its gates pass, and a rebased stacked branch with `--force-with-lease`.

A stacked task differs from Request in these ways:

- **Branch.** Name a stacked task's branch `<session's branch>-<task>`, unless `CLAUDE.md` names a pattern. Use `-`, not `/`: git can't hold a branch `x/y` beside a branch `x`.
- **Worktree.** Fork its worktree from its dependency's branch, or from the session's branch when it has no dependency: `git worktree add -b <branch> <first worktree>/.claude/worktrees/<task> <base branch>`.
- **Commit.** Commit its code on its own branch, in its worktree. Never land it with `land.sh`. Keep the worktree until its request is open, then remove it and keep the branch.
- **Notes.** Tick its criteria and mark it done in the session's tree, where the tracker reads them, so its request holds only code. Give its implementor the tick command run from the session's tree. When git tracks the notes, commit them on the session's branch with the `Ticket:` trailer.
- **Rebase.** After any commit on a stacked task's branch, such as a fix, rebase each branch above it, bottom first: `git rebase <dependency's branch>` in its worktree. Run the gates on each rebased branch before pushing.
- **Open the requests** bottom first, one per task, from its branch to its dependency's branch, or to the default branch when it has no dependency. Title each with the feature's title and the task's title, and link the feature's external URL.
- **Record each URL** on its task by setting the property `request=URL` (Tracker).

## Tracker

The steps name tracker actions by verb. With tix they are the commands in [tix](../../references/tix.md); another tracker that `CLAUDE.md` names has its own.

## Dispatch

- **One brief file per agent**, written outside the repo, such as `<scratchpad>/<task>.md`. The agent is given only that path.
- **How it launches** follows the session. When the session's instructions say how to launch agents, such as in terminals of their own, launch that way, and the brief names a report file. Otherwise use the Agent tool, and the report is the agent's final message.
- **One report, read once, as it arrives.** Wait on each report file with its own `sh <skill folder>/await.sh REPORT` background command, and verify that task when it returns: an agent sent work after sitting idle past its prompt cache's lifetime, a few minutes, pays to rebuild its whole context. `<skill folder>` is `${CLAUDE_SKILL_DIR}`, or the folder that holds this file when that shows unexpanded. Message an agent only with work, such as findings to fix: an acknowledgement wakes it for nothing.
- **A large task with independent parts** gets one implementor per part. A part that builds on another runs after it, and its brief says what the earlier part built.
- **A task that needs a tool only the session can launch**, such as an image generator run as a sub-session, builds in the session at any `scope`: an implementor without that tool ships a placeholder.
- **Tasks or parts that list the same file** build one after the other: the one more tasks depend on goes first, and the other joins the next batch.

## Brief

The implementor already knows its method (`build`), leaves the tree uncommitted, and loads the repo's `CLAUDE.md` on its own. The brief covers what it can't know:

- **Where**: the repo or worktree path, the task ref, and the report file when the session uses one.
- **Read first**: the show command for the task with its feature, never a paraphrase of them, since it prints the criteria numbered. Then the commits worth reading with `git show HASH`, and the existing files, procedures and types to build on.
- **Tick**: the tick command, and the one that lists unticked criteria.
- **Out of scope**: other tasks, including the ones building beside it in the same tree, and files this task leaves alone.
- **Open choices**: anything the feature left to judgement. The agent picks the simplest sound option and reports it.
- **Tests**: the behaviour to cover, and existing tests likely to break, which get updated without being weakened.
- **Gates**: the exact test and check commands, all passing before it reports. A slow check stays out of them (Gates): name it as one the agent leaves to you, and give it only the part its task touches, such as one test file or one scenario.
- **Hand checks**: each hand check of the feature this task makes checkable. The agent leaves the shortest way to reach that state, such as a setup script, a link or a story, where the project keeps them, and names it in its report.
- **Design**: for a task built to match a design, the design's file, which the agent compares its screenshots with before it reports.

## Worktrees

Every task builds in its own git worktree under the repo's first worktree's `.claude/worktrees/`, a task built alone and one you build yourself included: `git worktree add -b <task> <first worktree>/.claude/worktrees/<task>`, after adding that folder to the repo's `.gitignore` if it isn't there. The main tree stays free for the user and for other sessions, whose uncommitted edits would otherwise fail the gates or ride along in a commit. A stacked task's worktree forks and names its branch as Delivery says.

Land a committed task with `sh <skill folder>/land.sh <task> <gate command>`, one at a time. Call it from the session's tree: tasks land on the session's branch, the one checked out there, which is a ticket's branch when the session runs in a linked worktree. It rebases the task onto that branch, runs the gates when that branch moved since the task forked, fast-forwards it, and removes the task's worktree and branch. On a conflict or a failed gate it stops and says what to fix; fix it in the worktree and land again.

## Gates

The gates are the repo's test and check commands. A **slow check** is one that runs for minutes, such as an end-to-end suite or a run of every scripted scenario, whether the repo's instructions name it a gate or a step after one. An agent waiting minutes on one command sits idle past its prompt cache's lifetime, so a slow check runs once per batch in the session, after the batch lands, and a failure goes to a fresh implementor, or to you on a small fix. Run the gates only on code no run has covered:

- An implementor runs them before it reports, so its commit needs no second run.
- `land.sh` runs them when it rebased a task onto commits its agent never tested.
- When the repo's pre-commit hook runs the gates, the commit is the run for a small task you built yourself. Every commit goes through the hooks; a hook that is too slow is a finding for the Report.

## Feature review

1. Mark the feature in review.
2. Dispatch the reviewers at once, each a `kit:reviewer` with the repo path, the feature ref, the feature's commits, and the lenses it walks. List the commits by their trailers, never from memory or a range, since other features land in between: `git log --reverse --format='%h %s' -E --grep='^Ticket: (FEATURE|TASK|TASK)$'` with the trailer values of the feature and each of its tasks (Delivery). With Stack, add `--branches`, since the commits sit on the task branches.
   - **Correct**, alone.
   - **Shape**: Modular and Composed, plus the language rules and the lenses the project's review profile adds, when the change has any.
   - **Performance**, alone only when the change adds or changes a loop, an allocation, or file or network work in code that runs per frame, per request or per row. Otherwise the Shape reviewer walks it too: drawing one more widget each frame is not enough.
3. Merge the findings into one ranked list, one row per issue. Where two reviewers give different fixes for the same issue, or two findings contradict, read the code they cite, pick one, and give the reason in the Report.
4. Fix the ones worth acting on with fresh implementors in parallel, one per group of findings that share no files, or yourself when small. Run the gates, and commit the fixes with the feature's `Ticket:` trailer. With Stack, commit each fix on the branch of the task whose code it changes, then rebase the branches above it (Delivery).
5. Set `review=done` on every task the review covered and start the feature again.
6. Report the findings, what was fixed and what was left, then go on as the mode says (Modes).

When the user asks for a review per task instead, review each task after Verify the same way, over its uncommitted diff, before its commit.

## Done when

Every task picked is committed, ticked, done and approved, each feature's review has run with its fixes committed, each feature is delivered as its Delivery row says, and every feature its Delivery row calls finished is deleted with its tasks.
