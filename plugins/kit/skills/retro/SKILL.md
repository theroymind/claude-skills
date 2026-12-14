---
name: retro
description: Conduct a retrospective on a coding session
disable-model-invocation: true
---

# Retro

Suggests improvements to coding agent's **environment** that would make future runs go better.

## Steps

1. **Load style guide** from [agent-docs](../agent-docs/SKILL.md).
2. **Read** primary sources for session user names. With none named, use current session. For past sessions, start with `sh <skill folder>/sessions.sh [count] [project directory]`. `<skill folder>` is `${CLAUDE_SKILL_DIR}`, or folder that holds this file when that shows unexpanded. Script prints each recent session's user messages, agent dispatches and tool-call counts, then newest sessions of helper agents that ran in project's worktrees. Open full `.jsonl` log only for parts summary leaves unclear.
3. **Find candidates** in each of Categories. Done when every category has its candidates, or none.
4. **Present** candidates numbered in chat, in order of severity. End turn asking which numbers to apply, as review ([asking](../../references/asking.md)).

## Categories

- **Navigation.** When session took long to find piece of information, look for hidden dependencies between files. Propose navigation pointer.
- **Automated checks.** When agent made mistake that automated check could have caught, propose that check: lint, types, test or filesystem linter. Read repo's own check commands first (`lint` and `check` scripts in `package.json` or build tool, CI workflow). Check that exists but is unwired or silently broken is the finding; don't reinvent it. Repo with no guardrail (no pre-commit hook and no CI job running its lint, typecheck or test command) is finding by itself.
- **Coding standards.** When agent or reviewer missed mistake, classify violation first.
  - **Mechanical** (fixed syntactic pattern, banned API, import shape, file-location rule): propose deterministic check. Use custom rule in repo's linter, pre-commit hook or CI job, whichever repo's language and existing guardrail make cheapest. Default to check over written rule.
  - **Judgement call** (cross-file consistency, matching surrounding style): propose written rule in package's `CLAUDE.md` or review profile.
- **Root CLAUDE.md.** When root `CLAUDE.md` is large, in repo or user's global scope, find instructions that belong in package `CLAUDE.md`, rule file, review profile or automated check.
- **Tool economy.** When agent made expensive tool call, propose cheaper path. Look for custom tooling (CLIs, MCP servers) that wastes tokens.
- **No-ops.** When steering files are large, find instructions that don't change agent's behaviour.
- **Information access.** When agent lacked crucial piece of information, propose access to it, such as teed dev server logs or read-only access to third-party service.

## Files

- **`CLAUDE.md`, root and per package.** Always loaded. Root names commands and architecture. Package doc holds rules and gotchas newcomer would break.
- **`.claude/rules/`.** Language rules, loaded by path.
- **`.claude/kit/review.md`.** Review profile, read by `review`.
- **Docs and skills.** Reference reached through pointer. Look for existing ones before writing new ones, and follow `agent-docs`.

## Done when

Every category was checked, candidates are in chat numbered by severity, and turn ended asking which to apply.
