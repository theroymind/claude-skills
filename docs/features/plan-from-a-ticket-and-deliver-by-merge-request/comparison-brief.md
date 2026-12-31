# Brief: compare `b3e1350` with `cfc023f`

This brief is for a session at work that has this repo and nothing else from the session that built the change. Its job is to judge whether the kit at `cfc023f` helps the work workflow (Linear tickets, GitLab merge requests) more than the kit at `b3e1350`, and to say what still has to change.

## What to compare

- **Before:** `b3e1350`, the commit that planned the feature. The skills are unchanged from earlier.
- **After:** `cfc023f`, the last commit of the feature, after its review fixes.
- **The whole change:** `git diff b3e1350 cfc023f -- plugins README.md CLAUDE_MD_TEMPLATE.md` (8 files, 89 lines added, 29 removed).
- **The plan it was built from:** `plan-from-a-ticket-and-deliver-by-merge-request.md` in this folder, with its tasks under `tasks/`.

| Commit | What it did |
|---|---|
| `8f09dd5` | `land.sh` lands a task on the branch of the tree it is called from |
| `a8003bf` | `feature` gets a ticket path for an outside ticket that has criteria |
| `3c712c3` | `implement` gets a Delivery section, with Direct and Request |
| `2bd929f` | Delivery gets a Stack row: one request per task |
| `f9d02aa` | A delivered feature is finished once its requests merge |
| `cfc023f` | Fixes from the feature review |

## Before and after

### Planning from a Linear ticket (`feature`)

Before:

1. `feature` reads the ticket and takes its title, description and criteria as the ask.
2. It still runs Align when intent looks unclear, and step 3 still asks who the feature is for.
3. The feature note is written as for any feature: what the user gets, why, how.
4. Nothing asks how the work ships.

After:

1. `feature` reads the ticket. When the ticket has acceptance criteria it takes the ticket path.
2. Align is skipped, and step 3 skips "who it's for". It still asks about the approach, the pillars, the types, modules and boundaries, and variants.
3. In a project that delivers by merge request, step 3 asks one more choice: one request or a stack.
4. The feature note holds the ticket's title, its id and URL as the external ref, and the ticket's criteria. Its description says how it works and each decision made.
5. For a stack, each task is one request and depends on at most one task. The feature gets the property `delivery=stack`.

### Building in a ticket worktree (`land.sh`)

Take a session in `~/repo-LIN-123` on branch `LIN-123`, with the original clone `~/repo` on `staging`.

Before:

1. The task is built in `~/repo/.claude/worktrees/<task>`.
2. `land.sh <task>` reads the branch of the repo's first worktree, `staging`.
3. The task lands on `staging`. The ticket branch never gets it.

After:

1. The task is built in the same place.
2. `land.sh <task>` reads the branch of the tree it was called from, `LIN-123`.
3. The task lands on `LIN-123`. `staging` is untouched.
4. `land.sh` refuses to run from inside any task worktree, and from a tree that is not on a branch.

### Delivering the work (`implement`)

Before, there is one way: each task lands on the main tree's branch with `Ticket: <tix ref>`, `implement` pushes when `CLAUDE.md` says to, and the feature is finished when its hand checks are closed. Nothing opens a merge request.

After, `implement` reads one row of a table. The row is Direct unless the project's `CLAUDE.md` says it delivers by merge request, such as with the line `Delivery: merge request`. In such a project it is Stack when the feature's `delivery` property is `stack`, and Request otherwise.

| | Direct (default) | Request | Stack |
|---|---|---|---|
| Task forks from | session's branch | session's branch | its dependency's branch, else the session's branch |
| Task lands on | session's branch | session's branch | its own branch, never landed |
| Trailer | `Ticket: <tix ref>` | `Ticket: <Linear id>` on every commit | `Ticket: <Linear id>` on every commit |
| Push | after each landing, when `CLAUDE.md` says | after the feature review | after the feature review, every task's branch |
| Request | none | one, session's branch to default branch | one per task, bottom first, each to its dependency's branch |
| URL recorded on | none | the feature | each task |
| Finished when | you confirm its criteria | the request is merged | every request is merged |

With Request or Stack, `implement` also:

1. Reads its `delivery.md` (since moved to `plugins/kit/skills/orchestrate/delivery.md`) before step 1. A Direct project never loads that file.
2. Starts each run by reading the state of every recorded request from the forge's CLI, and finishes the features whose requests all merged.
3. Builds one feature per run with Request, and asks which when several have ready tasks.
4. Asks before building when the session is on the default branch.
5. Never merges a request.
6. After delivery, pushes each new commit once its gates pass, and a rebased stacked branch with `--force-with-lease`.

A feature delivered by request stays open until it merges, so a review comment can still become one of its tasks. `handcheck` follows the same rule.

## What to set up at work first

1. Update the installed `kit` plugin to `cfc023f` or later. Until then a session runs the old text and the old `land.sh`.
2. Add the line `Delivery: merge request` to the work project's `CLAUDE.md`. `CLAUDE_MD_TEMPLATE.md` now carries it in its Git section.
3. Confirm `staging` is the default branch in GitLab. The skill targets "the project's default branch" and has no rule for finding it, so an agent reads the forge's default. If GitLab's default is another branch, name `staging` in `CLAUDE.md`.

## What to check

These are the feature's five hand checks. None has been run.

1. At work, `/kit:feature <Linear URL>` asks about approach and architecture, and never who it is for or why.
2. At work, `/kit:implement` on a one-request feature ends with one open GitLab merge request, unmerged.
3. At work, a stacked feature ends with one request per task, each targeting the one below.
4. Each commit in those requests carries `Ticket: <Linear id>`.
5. In mining-game, `/kit:implement` still lands on `master` and pushes.

## What nobody verified

All of the skill text is prose that an agent executes. It was reviewed by two reviewer agents and never run against Linear or GitLab. Only `land.sh` was run, in a scratch repo.

- **`glab` commands.** `glab` was not installed where this was built. `delivery.md` names `glab mr create` and `glab mr view` without flags. Check the exact form that prints a request's state, and whether `glab mr view` takes a URL.
- **`tix show REF --json`.** The new "recorded requests" row in `tix.md` assumes this prints custom properties such as `request`. That was not confirmed.
- **`tix add --set delivery=stack`.** The `draft a feature` row now uses it. `--set` is already used for tasks, but it was not run for a feature.

## Known gaps

Neither reviewer had a fix for these, so they are still open:

- **Note commits in the bottom request.** For a stack, ticks are committed on the session's branch. When git tracks the notes and the session's branch is not the default branch, the bottom task forks after those commits, so its request includes them.
- **Slow checks for a stack.** `implement` runs slow checks "after the batch lands". Stacked tasks never land, so no step says where they run.
- **Branch of the `Finish` commit.** With Request or Stack and tracked notes, the commit that deletes the feature's notes is made after the merge. The text does not say which branch it goes on.
- **A merge that leaves hand checks open.** With Request or Stack the merge finishes the feature even when a hand check is still unticked. This follows the plan's table. Decide whether that is what you want.

## What to report back

- For each of the five checks: pass or fail, with what happened on a fail.
- The exact `glab` commands that worked.
- Whether `staging` was picked as the target without help.
- For each known gap: whether it showed up, and how much it mattered.
- One verdict: does `cfc023f` save steps at work compared with `b3e1350`, and what is the first thing to fix.
