# claude-skills

Personal Claude Code plugins. The `kit` plugin holds the engineering workflow skills.

## Building a feature

Two skills:

```
feature → implement
```

| Skill | Use when | Produces |
|---|---|---|
| `feature` | You want to plan a feature, or log an idea | A short feature doc and its tasks, each with a `scope` and a `review` flag. Given an outside ticket that already has acceptance criteria, such as a Linear URL, it takes the ticket path: it skips the intent questions and talks through only the approach, the architecture and how the work ships |
| `implement` | There are tasks to build | One commit per task: small tasks built in the session, medium and large ones by an implementor, then one review of the whole feature when a task asks for it. With no task named it builds every ready task. It runs unattended, stopping only for a question a task can't be built without; `/kit:implement manual` stops for approval after each batch |

`implement` delivers a feature in one of three ways, chosen by a `Delivery:` line in the project's `CLAUDE.md` and, for a stack, by the choice made in `feature`:

| Delivery | Tasks land on | Leaves the machine as | Finished when |
|---|---|---|---|
| Direct (default) | the session's branch | a push, when `CLAUDE.md` says to push | you confirm its criteria |
| Request | the session's branch | one merge request for the feature, never merged by `implement` | the request is merged |
| Stack | a branch per task, forked from the task it depends on | one request per task, each targeting the one below | every request is merged |

Request and Stack trail each commit with the ticket's id. The next `implement` run reads each request's state from the forge and finishes the features that merged.

For a quick fix (a few lines, nothing to decide), go straight to `build`. To find a structural problem worth fixing first, start with `refactor`: give it a named problem, a component tree, a module, or "find a system to improve", and it picks one problem, weighs shapes for it and hands the chosen one to `feature`.

## Along the way

- `debug`, `ui`: while implementing
- `review`: findings on a change's bugs, shape and cost, run by `implement` once on a finished feature that has a task marked for review, or by hand on any diff or pull request. A project's review profile (`.claude/kit/review.md`, written by `/kit:setup`) adds its own rules as lenses on top of the kit's language rules for the changed files, and says where pull request context, tickets and posted comments come from
- `handcheck`: walking the open hand checks, the criteria only you can judge: it shows the product in the state each one needs, records pass, fail or skip, logs a task for each fail and finishes the features left with none
- `commit`: saving work, one logical change per commit
- `pitch`: writing a one-page before and after architecture pitch for the team, published as a tracker doc
- `retro`: looking back on a session
- `tracker-snapshot`: writing a read-only snapshot of a tracker project (Linear, GitHub Issues) to `.tix/tracker.json`, for the Herdr work-map panel
- `agent-docs`: writing skills, `CLAUDE.md` or `AGENTS.md`

## Evals

Run `plugins/kit/evals/run.sh` with any `claude plugin eval` options, such as `--case 'review-*' --runs 1`. It judges with Sonnet, runs each case's scaffold, allows Bash, and puts the real `node` binary on `PATH`, since the eval sandbox cannot follow fnm's per-shell symlink. `git` inside a run needs a real binary ahead of `/usr/bin/git`, such as Homebrew's. The `botlands-*` and `odin-draw-live` cases scaffold from clones in `plugins/kit/evals/fixtures/` (`gh repo clone theroymind/botlands` and `theroymind/odin-proto` there), or from wherever `BOTLANDS_ARCHIVE` and `ODIN_ARCHIVE` point.

## Setting up a project

Run `/kit:setup` in the project. Beyond language rules, it asks two questions:

- **Hobby repo.** Notes committed, upstream none. Feature docs and tasks live in the repo, and kit runs no `linear` command.
- **Work repo.** Notes private, upstream Linear. Setup runs `tix init --private` when the repo has no `.tix/`, so notes stay out of git, and writes the provider and the team's started and in review states to `.tix/tracker-config.json`. `implement` then moves each Linear issue through those states and links its merge request. In Review and the link come when a request opens, so the repo's `CLAUDE.md` needs `Delivery: merge request`.

## Language rules

`plugins/kit/rules/<extension>.md` holds the rules for one language, scoped with `paths` frontmatter. Run `/kit:setup` in a project to pick languages and copy their rules into `.claude/rules/kit/`, where Claude Code loads each one whenever a matching file is read or edited. Project-specific exceptions go in the project's `CLAUDE.md`.
