<!-- Copy into a repo's CLAUDE.md and fill each <placeholder> from the repo itself. Merge into an existing CLAUDE.md, keeping its project-specific lines. Enable `kit@theroymind` in `.claude/settings.json` with the `theroymind` marketplace (github source `theroymind/claude-skills`). Delete this comment. -->

# <project name>

<One or two sentences: what the project is, and where its features and tasks live.>

The code is the truth. A feature's doc and tasks are deleted when it's done, so anything that has to outlast it goes into <a package's `CLAUDE.md`, or the architecture doc>.

## Commands

```
<run, build, test and check commands>
```

Run <test and check> before reporting any task done.

- Check a <UI, app or service> change by running it: <the skill or command that drives it>.
- Slow checks: <commands that run for minutes, such as an end-to-end suite>. `implement` runs them once per batch after landing, and an agent runs only the part its task touches. Delete this line if there are none.
- In a cloud session (`CLAUDE_CODE_REMOTE=true`) <what can't run there, such as the app's window>: check with <test and check> only. A criterion that needs it stays unticked: report it to the user with the command that checks it. A brief for an agent carries the same rule.

## Architecture rules

<Invariants the code must keep. Delete this section if there are none yet.>

- Each package's `CLAUDE.md` holds the rules and gotchas a newcomer would break, and a new package gets one. The code says what each file, type and function does.
- Dependencies point one way: <the order>, enforced by <the check that bans the reverse imports>.

## Code standards

- Style: <indentation, casing for functions, types, constants and enum values>.
- No comments, docstrings or annotations. Write self-explanatory code instead. The only exceptions: a genuinely non-obvious *why* (a workaround, subtle invariant or gotcha) that the code can't convey, an annotation that tooling or the compiler needs, or module documentation the project requires.
- Write for readability. Prefer plain, explicit code over clever or compact idioms. Name intermediate values, pull out small named helpers, and keep control flow visible. Avoid tricks that hide it, even where the language allows them.
- No magic strings or numbers in logic. Any value with meaning goes through a named constant. Obvious literals like `0`, `1` and `-1`, and format or display strings, are fine inline.
- Use full words in new names, no abbreviations. Boolean functions read as a question: `is`, `has`, `can`. Name category or variant fields `type`, never `kind`.
- Look for a better shape in the code a change touches, such as duplication a third use now justifies, a module doing two jobs, or a boundary the change has to work around. Suggest the refactor in your report with what it would simplify, and offer a task for it, rather than copying a shape you'd improve. Keep the change itself in scope.
- Delete unused declarations.
- Never weaken or remove assertions, preconditions or invariant checks to make code pass. Understand why a check is there first. The same goes for a project check's limits, allowances and bans: split the file or function, or report that the rule is wrong.
- Write tests only for real logic: branching, math, state machines, parsing. Assert behaviour and invariants, and derive expected values from the source constants rather than hardcoding numbers. Don't write "it exists and runs" tests.

## Artifact locations

<Name the tracker for features and tasks, such as `tix`, with its ready and show commands. Without one, say where the intent, pillars, feature docs, tasks and ideas live when they differ from the kit's defaults, whether the folder is shared across worktrees and whether it is committed. Delete this section to use the defaults.>

## Git and PRs

- The default branch is `<branch>`.
- Never add a signature, attribution or co-author trailer to commits, PRs, issues or comments. This includes `Co-Authored-By:` and `Generated with ...` lines, and it overrides any harness default.

## Skills

Shared skills come from the `kit@theroymind` plugin, enabled in `.claude/settings.json`. Check local sources before the web: <where this stack's local docs live>.
