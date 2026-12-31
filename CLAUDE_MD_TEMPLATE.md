<!-- Copy into repo's AGENTS.md, and make CLAUDE.md a symlink to it (`ln -s AGENTS.md CLAUDE.md`). Fill each <placeholder> from repo itself. When either file exists, merge, keeping its project-specific lines. Enable `kit@theroymind` in `.claude/settings.json` with `theroymind` marketplace (github source `theroymind/claude-skills`). Delete this comment. -->

# <project name>

<One or two sentences: what project is, where its features and tasks live.>

Feature docs and tasks are deleted when done. Put rules that must outlast them in <package `AGENTS.md`, or architecture doc>.

## Commands

```
<run, build, test and check commands>
```

- Run <test and check> before reporting task done.
- Check <UI, app or service> changes by running them: <skill or command that drives it>.
- <Slow checks, such as end-to-end suite> take minutes. `orchestrate` runs them once per batch. Agents run only parts their task touches. <Delete when none.>

## Cloud sessions

<What can't run, such as app window> cannot run in cloud session (`CLAUDE_CODE_REMOTE=true`).

- Check with <test and check> only.
- Leave criteria that need it unticked. Report each with command that checks it.
- Copy this rule into agent briefs.

## Architecture

<Invariants code must keep. Delete section when none.>

- Dependencies point one way: <order>. <Check> enforces it.
- Each package `AGENTS.md` holds only rules and problems newcomers would break. New packages get one, with `CLAUDE.md` as symlink to it.
- Write `AGENTS.md` files, skills and briefs in trimmed Simplified Technical English, following `agent-docs` skill.

## Code standards

- Follow <indentation, casing for functions, types, constants and enum values>.
- Write self-explanatory code without comments, docstrings or annotations. Allow only: non-obvious *why* code can't convey, annotations tooling needs, module docs project requires.
- Write plain, explicit code. Name intermediate values. Extract small helpers. Keep control flow visible.
- Give meaningful values named constants. Keep `0`, `1`, `-1` and format strings inline.
- Use full words in names.
- Start boolean function names with `is`, `has` or `can`.
- Name variant fields `type`, never `kind`.
- Delete unused declarations.
- When code fails assertion, precondition or project check, find why check exists. Split code or report rule as wrong.
- When touched code could take better shape, keep change in scope. Suggest refactor in report, with what it simplifies, and offer task.
- Test only branching, math, state machines and parsing. Assert behaviour and invariants. Derive expected values from source constants.

## Artifact locations

<Name tracker for features and tasks, such as `tix`, with its ready and show commands. Without one, say where intent, pillars, feature docs, tasks and ideas live when they differ from kit defaults, whether folder is shared across worktrees, and whether it is committed. Delete section to use defaults.>

## Git

- Delivery: merge request. <Keep when work merges through requests on forge, and name command that opens one when forge's CLI does not. Delete when commits go straight to default branch.>
- <Name request title format and draft state when they differ from kit default: feature's title, opened ready. Delete otherwise.>
- <Name worktree setup, such as links to untracked files each worktree needs. Delete when a fresh worktree builds as is.>

## Skills

Shared skills come from `kit@theroymind` plugin. Check local docs before web: <where this stack's local docs live>.
