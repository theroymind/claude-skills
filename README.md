# claude-skills

The `kit` plugin provides engineering workflow skills for Codex and Claude Code.

The `odin-lsp` plugin gives Claude Code the Odin language server. It needs `ols` on `PATH` (`brew install ols`).

In Codex, type `$kit:align` to start planning. In Claude Code, type `/kit:align`. Use the same prefix for the other Kit skills.

## Building a feature

Three stages you drive, then one that runs on its own:

```
align ─┬─ spec → breakdown → orchestrate
       └─ pitch
```

| Skill | Use when | Produces |
|---|---|---|
| `align` | You want to plan or think through a feature, or hand over a ticket | Shared understanding, in the session only: research, intent, approach and architecture, asked in rounds of questions. It writes nothing and ends on a choice of `spec`, `pitch` or stop. Given an outside ticket that already has acceptance criteria, such as a Linear URL, it skips the intent questions |
| `spec` | `align` is done and you want the feature doc, or you want to log an idea | A short feature doc: Description, Design, Out of scope and Acceptance criteria. Design holds the types, modules, decisions and test seams, and names no file paths. Each criterion is plain (a test proves it), a `Drive check:` (the running app proves it, through the project's driver) or a `Hand check:` (only your eye can judge it) |
| `pitch` | `align` is done and you want to share the idea with the team first | A one-page before and after architecture pitch, published as a tracker doc |
| `breakdown` | A feature doc is written, or a failed hand check or review comment needs a task | Tasks, each with a `scope` and a `review` flag. It reads only the feature doc, so it also runs in a fresh session. A ticket's sub-issues become one task each |
| `implement` | You want to build one task yourself | One commit for that task, built in the session |
| `orchestrate` | There are tasks to build | One commit per task: small tasks built in the session, medium and large ones by an implementor. With a feature named it builds that feature's ready tasks; with nothing named, every ready task. It runs unattended, stopping only for a question a task can't be built without; the `manual` argument stops it for approval after each batch. Once a feature has no task left, it reviews it when a task asks for review, has a verifier that built none of it prove its Drive checks, opens its request, and finishes it once delivered. It never stops to ask: the final report opens with an Attention list (unproven ticks, inconclusive checks, loosened gates, findings left, decisions made for you), then gives the proof for each ticked criterion, open hand checks to answer pass or fail, and Refactor notes to log |
| `conduct` | Several larger features are ready to build at once | One `orchestrate` session per feature, each in its own Herdr terminal, worktree and branch. It holds back features that depend on each other or share files, lands Direct features one at a time with gates, leaves requests for you to merge, and merges the run reports into one. For small features, `orchestrate` alone already builds across features |

Run `align`, `spec` and `breakdown` in one session, so each builds on the same conversation. `orchestrate` starts from the tasks alone.

A feature is delivered in one of three ways, chosen by a `Delivery:` line in the project's `CLAUDE.md` and, for a stack, by the choice made in `breakdown`:

| Delivery | Tasks land on | Leaves the machine as | Finished when |
|---|---|---|---|
| Direct (default) | the session's branch | a push after each landing, when `CLAUDE.md` says to push | every criterion is ticked, hand checks included |
| Request | the session's branch | one merge request for the feature, never merged by `orchestrate` | the request is merged |
| Stack | a branch per task, forked from the task it depends on | one request per task, each targeting the one below | every request is merged |

Request and Stack trail each commit with the ticket's id. Each request opens ready with the feature's title, unless the project's `CLAUDE.md` names its own title format or draft state. The next `orchestrate` run reads each request's state from the forge and finishes the features that merged.

For a quick fix (a few lines, nothing to decide), go straight to `build`. To find a structural problem worth fixing first, start with `refactor`: give it a named problem, a component tree, a module, or "find a system to improve", and it picks one problem, weighs shapes for it and hands the chosen one to `align`.

## Along the way

- `debug`, `ui`: while implementing
- `review`: findings on a change's bugs, shape and cost, run by `orchestrate` once on a finished feature that has a task marked for review, or by hand on any diff or pull request. A project's review profile (`.claude/kit/review.md`, written by `kit:setup`) adds its own rules as lenses on top of the kit's language rules for the changed files, and says where pull request context, tickets and posted comments come from. It also names the project's driver, the code to copy from and never to copy from, and another harness to run a reviewer on when one is installed. A Bug finding carries a repro that was run
- `commit`: saving work, one logical change per commit
- `retro`: looking back on a session
- `tracker-snapshot`: writing a read-only snapshot of a tracker project (Linear, GitHub Issues) to `.tix/tracker.json`, for the Herdr work-map panel
- `agent-docs`: writing skills, `CLAUDE.md` or `AGENTS.md`

## Evals

Run `plugins/kit/evals/run.sh` with any `claude plugin eval` options, such as `--case 'review-*' --runs 1`. It judges with Sonnet, runs each case's scaffold, allows Bash, and puts the real `node` binary on `PATH`, since the eval sandbox cannot follow fnm's per-shell symlink. `git` inside a run needs a real binary ahead of `/usr/bin/git`, such as Homebrew's. The `botlands-*` and `odin-draw-live` cases scaffold from clones in `plugins/kit/evals/fixtures/` (`gh repo clone theroymind/botlands` and `theroymind/odin-proto` there), or from wherever `BOTLANDS_ARCHIVE` and `ODIN_ARCHIVE` point.

## Herdr sessions

[Herdr worker instructions](plugins/kit/references/herdr.md) cover the same dispatch workflow for Claude Code and Codex. Keep a local checkout and point both harnesses at that file so edits apply without reinstalling Kit.

- **Claude Code.** Have a global `SessionStart` hook print the file when `HC_TERMINAL_ID` is set.
- **Codex.** Add a line to global `~/.codex/AGENTS.md` instructing Codex to read the file before delegating work in Herdr.

## Setting up a project

Run `$kit:setup` in Codex or `/kit:setup` in Claude Code from the project directory. It proposes the review profile, and offers to build a driver when the project has an app to run and nothing drives it. Beyond language rules, it asks two questions:

- **Hobby repo.** Notes committed, upstream none. Feature docs and tasks live in the repo, and kit runs no `linear` command.
- **Work repo.** Notes private, upstream Linear. Setup runs `tix init --private` when the repo has no `.tix/`, so notes stay out of git, and writes the provider and the team's started and in review states to `.tix/tracker-config.json`. `orchestrate` then moves each Linear issue through those states and link its merge request. The link and In Review both come when a request opens, so the repo's `CLAUDE.md` needs `Delivery: merge request`.

## Frontend engineering

Read the [frontend engineering standard](plugins/kit/references/frontend-engineering.md) when deciding what a caller should see, where state belongs or when to extract a component. It pairs TSX examples with follow-up changes that test those choices. The `ui` skill and the React rule state the same decisions as short rules for building.

UI and review use a [read-only Oxlint scan](plugins/kit/templates/oxlint/README.md#scan-coverage) for TypeScript and JSX. Provide Node 22+ and Oxlint in the project or on `PATH`. Kit supplies the advisory rules. The project keeps its own lint and verification commands.

## Language rules

`plugins/kit/rules/<extension>.md` holds the rules for one language, scoped with `paths` frontmatter. Run `/kit:setup` in a project to pick languages and copy their rules into `.claude/rules/kit/`, where Claude Code loads each one whenever a matching file is read or edited. Project-specific exceptions go in the project's `CLAUDE.md`.

## Install Kit in Codex

For a local checkout, run:

```sh
codex plugin marketplace add ~/Development/claude-skills
codex plugin add kit@theroymind
```

To track the published repository instead, use `theroymind/claude-skills` as the marketplace source and run `codex plugin marketplace upgrade theroymind` after publishing changes. For a local install, rerun the plugin add command after edits and start a fresh Codex session. If switching sources, remove the existing `theroymind` marketplace registration first.

Both harnesses share the Kit skill files. Session instructions supply any harness-specific worker launch commands.
