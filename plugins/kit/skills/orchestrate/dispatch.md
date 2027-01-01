# Dispatch

Rules for step 3 of [orchestrate](SKILL.md): how to launch implementors and what each brief holds.

## Launching

- **Worker directory.** Before each launch or retry, run `git worktree list --porcelain` in each affected repo. Match task path and branch to [Worktrees](../../references/landing.md#worktrees). Fix misplaced or detached task trees before launch. Use verified task path as worker's working directory. Give worker absolute paths to paired task trees.
- **One brief file per agent.** Write it outside repo, such as `<scratchpad>/<task>.md`. Give agent only that path.
- **Path check.** Before launch, run `node <skill folder>/../../scripts/check-paths.mjs --root REPO BRIEF` and fix each path it prints. `<skill folder>` is folder that holds this file.
- **Launch as session says.** When session's instructions say how to launch agents, such as in terminals of their own, launch that way and name report file in brief. Otherwise use the current harness's authorized worker launcher and take the worker's final message as its report. If delegation is unavailable, follow the worker role instructions in the current session. Give each worker the appropriate role instructions and brief.
- **Wait per report.** Wait on each report file with its own background command `until [ -s REPORT ]; do sleep 10; done`. Verify task when its command returns.
- **Message only with work.** Message agent only with work, such as findings to fix. Agent woken after its prompt cache's lifetime, a few minutes, pays to rebuild its whole context.
- **Independent parts.** Give large task with independent parts one implementor per part. Run part that builds on another after it, and say in its brief what earlier part built.
- **Session-only tool.** When task needs tool only session can launch, such as image generator run as sub-session, build it in session at any `scope`. Implementor without that tool ships placeholder.
- **Shared file.** Build tasks or parts that list same file one after other. Task more tasks depend on goes first; other joins next batch.

## Brief

Implementor already knows its method (`build`), leaves tree uncommitted, and loads repo's `CLAUDE.md` on its own. Write in brief what it can't know:

- **Where.** Repo or worktree path, task ref, and report file when session uses one.
- **Read first.** Show command for task with its feature, never paraphrase: command prints criteria numbered. Then commits worth reading with `git show HASH`, and functions and types to build on, each with its file. Sum up earlier reports in few lines, and link only section agent needs.
- **Tick.** Tick command, and command that lists unticked criteria.
- **Out of scope.** Other tasks, including ones building beside it in same tree, and files this task leaves alone.
- **Open choices.** Anything feature left to judgement. Agent picks simplest sound option and reports it.
- **Tests.** Behaviour to cover, and existing tests likely to break. Agent updates those without weakening them.
- **Gates.** Exact test and check commands, all passing before agent reports. Keep slow check out (Gates in [landing](../../references/landing.md)): name it as check agent leaves to you, and give agent only part its task touches, such as one test file or one scenario.
- **Exemplars.** Copy-from and never-copy-from paths that review profile's Exemplars section gives for task's files. Agent takes shape from exemplar, never from nearest neighbour on never-copy path.
- **Drive checks.** Each Drive check of feature this task makes checkable, and Drive section of review profile. Agent writes driver script that asserts it, runs it, and names it in report. Agent leaves criterion unticked: verifier proves it.
- **Hand checks.** Each hand check of feature this task makes checkable. Agent leaves shortest way to reach that state, such as setup script, link or story, where project keeps them, and names it in report.
- **Design.** For task built to match design, design's file. Agent compares its screenshots with it before reporting.
