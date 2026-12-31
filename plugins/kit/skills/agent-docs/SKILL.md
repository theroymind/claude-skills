---
name: agent-docs
description: Writing documents for agents. Use when creating or editing skills, or modifying AGENTS.md or CLAUDE.md.
---

# Agent Docs

Reference for any document agents read: skills, `AGENTS.md`, `CLAUDE.md`, docs reached by pointer. Goal: agent takes same process every run.

## Pointers

Pointer: always-loaded line that names material outside context and says when to reach it. Examples: skill description, `CLAUDE.md` line naming doc. Its wording decides how reliably agent reaches material.

- **Say what material is.** List its branches: distinct cases that should trigger reaching it.
- **One trigger per branch.** Treat synonyms for one branch as duplicates.
- **Sharpen before inlining.** When agent misses must-have target, sharpen pointer first. Inline material only if that fails.

## Pruning

- **No-ops.** Delete instructions model already follows by default. Test by running document against default. Replace weak phrases (_be thorough_) with specific behaviour.
- **Environment.** Leave out what build scripts, config, directory layout and `--help` already say. Write what agent can't find by looking: unwritten conventions, reasons behind choices, gotchas no config admits. Restate environment only when lookup is expensive.
- **Enforced rules.** When hook, linter or check enforces rule, write at most how to resolve its failure.
- **Invented rules.** Write only what user gave and what agent can't find by looking. Add no limits, pre-checks or failure branches of your own. Keep user's facts as given: "re-run until X" stays unbounded.
- **Positive targets.** State target behaviour ("write one-line comments"). Bans put banned behaviour in context. Keep ban only as hard guardrail, paired with target.

## Style

Write rules in Simplified Technical English style (ASD-STE100), trimmed.

- **One rule per sentence.** Split combined rules.
- **Imperative.** Start rules with verbs.
- **Condition first.** Write "When X, do Y".
- **Short.** Keep sentences under 20 words.
- **Plain words.** Pick one term per meaning and keep it.
- **No articles or filler.** Drop "the", "a", "just", "simply", "generally".

## Completion criteria

End every step on condition that tells agent step is done.

- **Checkable.** Avoid vague bounds ("understanding reached"). Later steps pull attention forward, so vague bounds invite stopping early.
- **Exhaustive.** Write "every modified model accounted for", not "produce change list". Exhaustive bounds force digging. Apply them to flat reference too: "every rule applied".

## Skill layout

Build every skill on one skeleton:

- **Title.** `# <Name>`: skill name in title case.
- **Intro.** One to three sentences: what skill produces, when to skip it.
- **`## Steps`.** One numbered list, items `1. **Verb.** text`, no blank lines between. Put sub-cases in bullets under their step. When step detail runs past short paragraph, keep only action and name reference section holding rest.
- **Reference sections.** `##` headings named for subject. Fill with bullets (`- **Term.** text`), table or template. Move reference that only some branches reach to separate file behind pointer.
- **`## Done when`.** Last section, whenever skill has completion criterion.
- **Questions.** Make every question to user _choice_, _review_ or _round_. Name which in asking step, linking [`references/asking.md`](../../references/asking.md).

## Invocation

- **Skill commands.** When suggesting commands, show only syntax for current client. In Codex, use `$kit:NAME`. In Claude Code, use `/kit:NAME`.
- **User-invoked by default.** Set `disable-model-invocation: true`. Write `description` as one-line summary for human, no trigger list. Costs no context; only human typing its name reaches it.
- **Model-invoked when needed.** Use only when agent or another skill must reach skill on its own. Omit `disable-model-invocation`. Write description as pointer. Stays loaded every turn.
- **Shared reference.** When two user-invoked skills need same reference, put it in plain file both point at. Neither can invoke the other.
