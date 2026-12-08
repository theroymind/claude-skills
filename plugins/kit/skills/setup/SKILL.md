---
name: setup
description: Copies the kit's language rules into this project's .claude/rules, for the languages you choose.
disable-model-invocation: true
---

# Setup

Copies kit's language rules into project, so Claude Code loads each one whenever it reads or edits file of that language. Each rule is `${CLAUDE_PLUGIN_ROOT}/rules/<extension>.md`, scoped by its `paths` frontmatter. Run it again to add language or pick up newer version of rule.

## Steps

1. **List** rules in `${CLAUDE_PLUGIN_ROOT}/rules/`. For each one, count project's files with that extension (`git ls-files -- '*.<extension>'`). When no rule matches language project uses, say so in one line and skip to step 4.
2. **Ask** which languages to set up, as choice ([asking](../../references/asking.md)), with `multiSelect` on. Give one option per rule. Put rules project already uses first, marked recommended.
3. **Copy** each chosen rule to `.claude/rules/kit/<extension>.md` in project root. When copy is already there and differs, show diff and ask, as choice, whether to replace it. Leave unchanged copy alone.
4. **Check artifact locations** against defaults in [artifacts](../../references/artifacts.md) (Conflicts). Propose override lines as review ([asking](../../references/asking.md)). Write nothing until user approves. Put them in `CLAUDE.local.md` when `CLAUDE.md` is shared with team, and in `CLAUDE.md` otherwise.
5. **Propose review profile** when project has none at location in [artifacts](../../references/artifacts.md), following template in [profile](../review/references/profile.md) (Profile sources). Show it as review ([asking](../../references/asking.md)). Write nothing until user approves. When location is not git-ignored, add it to `.git/info/exclude`, unless user says team shares profile.
6. **Report.** One line per language: added, replaced or left alone. One line: where artifact overrides went. One line: where review profile went. Say that project-specific exceptions belong in project's `CLAUDE.md` or `CLAUDE.local.md`, which rules defer to, and that `.claude/rules/kit/` is ready to commit.

## Conflicts

Default location conflicts in two cases:

- **Path in use.** Project already uses that path for something else, such as `docs/` folder of committed team docs.
- **Named elsewhere.** Project's instructions put plans or tasks somewhere else, such as issue tracker.

## Profile sources

Fill profile from what project already has. Leave out section project has nothing for.

- **Forge.** From `git remote get-url origin`.
- **Tracker.** The one project's instructions name.
- **Rule files.** `AGENTS.md`, `.agents/rules/`, `.cursor/rules/`, `.claude/rules/`, each matched to paths its frontmatter scopes.
- **Skills and agents.** Any that load pull request or post review comments.

## Done when

Every chosen rule is in `.claude/rules/kit/`, matching plugin's copy unless user chose to keep their own. Every conflicting artifact location has override user approved or declined. Project with no review profile has one user approved or declined.
