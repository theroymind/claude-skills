# Artifact locations

Where kit's skills read and write their artifacts.

## Defaults

Project with `.tix/config.yml` keeps its features, tasks and ideas where that file says. Read and write them through commands in [tix](tix.md), never by path guessed from layout. Table is for project without one. It matches vault `tix init` writes.

| Artifact | Default location |
|---|---|
| Intent and pillars | `docs/intent.md`, `docs/pillars.md` |
| Feature docs | `docs/features/<feature>/<feature>.md` |
| Tasks | `docs/features/<feature>/tasks/<task>.md` |
| Ideas | `docs/ideas/<idea>.md` |
| Pitches | `docs/pitches/<pitch>.md` |
| Note templates | `docs/templates/` |
| Review profile | `.claude/kit/review.md` |

## Project overrides

Before reading or writing artifact, check project's instructions for other locations: `CLAUDE.md`, `CLAUDE.local.md` and `AGENTS.md`. Location named there replaces default. So does issue tracker named there, for features and tasks.

- **Named locations win.** Use path pattern project gives, including its file naming. Never fall back to default folder project has ruled out, such as `docs/` that holds committed team docs.
- **Shared folders need unique names.** When project says several sessions or worktrees share folder, put ticket or capability slug in every file name. Never write generic name such as `plan.md` there.
- **Uncommitted folders stay uncommitted.** When location is git-ignored or excluded (`git check-ignore -q <path>` succeeds), write files but never stage or commit them.
