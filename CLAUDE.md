# claude-skills

Personal Claude Code plugins. `plugins/kit/` holds the `kit` plugin: skills, agents, references and language rules. `docs/` holds plans and evidence behind them.

- Load `kit:agent-docs` before editing skill, agent, reference or rule.
- Keep `plugins/kit/rules/*.md` free of relative links. `/kit:setup` copies them into projects, where those links break.
- Edits reach sessions only after commit and plugin update: sessions read installed copy, never this checkout.

## Commands

- Run `./check.sh` before reporting task done. For Markdown-only change, run `./check.sh docs`.
- After fresh clone, run `git config core.hooksPath .githooks`, so commits run same checks.
- `plugins/kit/evals/sources/recipe/grade.test.mjs` stays outside `check.sh`: it needs React and jsdom installed.
