---
name: setup
description: Copies the kit's language rules into this project's .claude/rules, for the languages you choose, and sets up private notes and the Linear upstream in .tix/.
disable-model-invocation: true
---

# Setup

Copies kit's language rules into project, so Claude Code loads each one whenever it reads or edits file of that language. Also sets whether notes are private and which upstream tracker project has. Each rule is `${CLAUDE_PLUGIN_ROOT}/rules/<extension>.md`, scoped by its `paths` frontmatter. Run it again to add language or pick up newer version of rule.

## Steps

1. **List** rules in `${CLAUDE_PLUGIN_ROOT}/rules/`. For each one, count project's files with that extension (`git ls-files -- '*.<extension>'`). When no rule matches language project uses, say so in one line and skip to step 4.
2. **Ask** which languages to set up, as choice ([asking](../../references/asking.md)), with `multiSelect` on. Give one option per rule. Put rules project already uses first, marked recommended.
3. **Copy** each chosen rule to `.claude/rules/kit/<extension>.md` in project root. When copy is already there and differs, show diff and ask, as choice, whether to replace it. Leave unchanged copy alone.
4. **Check artifact locations** against defaults in [artifacts](../../references/artifacts.md) (Conflicts). Propose override lines as review ([asking](../../references/asking.md)). Write nothing until user approves. Put them in `CLAUDE.local.md` when `CLAUDE.md` is shared with team, and in `CLAUDE.md` otherwise.
5. **Ask whether notes are private**, as choice ([asking](../../references/asking.md)): private (kept out of git) or committed. When private and project has no `.tix/`, run `tix init --private --docs DIR`. DIR is root folder of notes from step 4, parent of `features/`, `docs` by default. Leave existing `.tix/` as it is, and say in Report whether git tracks its notes.
6. **Ask upstream**, as choice: Linear or none. For none, skip to step 7. For Linear:
   1. Ask team key T, such as `ENG`.
   2. Run `linear states --team T`. Ask, as choice, which state is started and which is in review, one question each.
   3. Set `provider` to `linear` and `states.started` and `states.in_review` to those names in `.tix/tracker-config.json` ([upstream](../../references/upstream.md), fields in [tracker-snapshot](../tracker-snapshot/SKILL.md)). Write new file directly. When file exists and would change, show diff as review and write nothing until user approves.
7. **Propose review profile** when project has none at location in [artifacts](../../references/artifacts.md), following template in [profile](../review/references/profile.md) (Profile sources). When profile exists and lacks Drive, Exemplars or Reviewers section, propose those sections alone. Show it as review ([asking](../../references/asking.md)). Write nothing until user approves. When location is not git-ignored, add it to `.git/info/exclude`, unless user says team shares profile.
8. **Offer driver** when project has app to run and nothing fills Drive section. Ask, as choice ([asking](../../references/asking.md)): build one now, or go without. To build, follow No driver in [driver](../../references/driver.md) with `build`, then add Drive section.
9. **Report.** One line per language: added, replaced or left alone. One line: where artifact overrides went. One line: whether notes are private and if `tix init` ran. One line: upstream and state names, or none. One line: where review profile went. One line: driver named, built or none. Say that project-specific exceptions belong in project's `CLAUDE.md` or `CLAUDE.local.md`, which rules defer to, and that `.claude/rules/kit/` is ready to commit.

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
- **Drive.** Skill, end-to-end suite or script runner that already drives running app, with its evidence folder and limits its own docs name.
- **Exemplars.** Ask user, as round ([asking](../../references/asking.md)), which folders hold code to copy from and which never to copy from. Leave section out when user names none.
- **Reviewers.** Ask, as choice, whether another harness is installed to run Correct reviewer. Leave section out for none.

## Done when

Every chosen rule is in `.claude/rules/kit/`, matching plugin's copy unless user chose to keep their own. Every conflicting artifact location has override user approved or declined. Project with no `.tix/` that chose private notes has private vault. For Linear, `.tix/tracker-config.json` holds `provider` and `states` user approved. Project with no review profile has one user approved or declined. Project with app to run has driver named in profile, or user declined one.
