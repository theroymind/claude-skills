---
name: review
description: "Reviews a diff, PR, branch or module for bugs, shape and cost through four lenses and returns ranked findings, no edits. Use when the user asks for a review or a second opinion on structure."
argument-hint: [diff | PR | branch | path]
---

# Review

Reads change as second engineer would and returns **findings**: each one located, verified in code, and paired with concrete fix. Review changes nothing; caller decides what to apply.

## Lenses

Each lens is catalogue of what to look for, in its own file. Read file for every lens you walk. When brief names your lenses, read only those.

- [Correct](references/correct.md): does code do what its callers assume, for every input they can send, including ones today's data never sends.
- [Modular](references/modular.md): one owner per concept, dependencies one way, contracts at boundaries.
- [Composed](references/composed.md): small parts assembled at call site, over one big part configured by flags.
- [Performance](references/performance.md): static reasoning about what code does at scale, no profiling.

## Steps

1. **Scope.** Take target from the request: diff, PR number, branch or path (Target). Read `git diff --stat`, then every hunk. Then read past diff: callers and callees of each changed public surface, far enough to see every boundary change crosses. When change belongs to feature or ticket, read it: its acceptance criteria, types and boundaries are contract change is held to. Done when every changed file and every boundary it crosses has been read.
2. **Load extra lenses** (Extra lenses). Done when you have read every file profile names for changed paths, every matching language rule, and web frontend reference when it applies, and lint or scan has run on changed files.
3. **Look through each lens.** Walk change once per lens: Correct, Modular, Composed, Performance, each with its web frontend items when they apply, then each language rule and each lens profile adds. Write down every candidate, with line that triggered it.
   - **Correct pass.** Hunt, don't glance. For each function, pick inputs its callers can send, and inputs today's data never sends. Follow them through.
   - **Modular and Composed passes.** Read each changed call site with entries around it: new `case` or registry entry is judged against its neighbours.
   - **Code past diff.** When code step 1 read past diff shows structural problem any lens names, write it down as Refactor note candidate. Search no further than step 1 read.

   Done when every lens has its candidates, or line saying what it checked and found nothing. These lines become report's Lenses line.
4. **Verify.** Drop every candidate that fails any check below. Review's value is that every finding is real.
   - **Real.** Confirm problem in code: trace concrete call path or input that hits it. For cost candidate, name scale at which it matters (per frame, per request, per row, n of what). When only run you can't make would confirm candidate, put it in note under table that says what would confirm it.
   - **Bug runs.** Reproduce every Bug (Repro). Bug you cannot reproduce stays Bug only when trace is complete: mark its Issue "traced, not run" and say in its note why no run reaches it. Otherwise rank it Latent or drop it.
   - **Introduced.** Read finding's lines in diff hunk, which shows what change put there; file alone cannot. Bug on line change left alone is Follow-up. Structural problem there is Refactor note. Cite code change deleted by its old line (`file.js:old 44`). Anchor comment change made false to line that made it false.
   - **Fix resolves.** Every identifier in Fix exists where fix puts it.
   - **Fix parts.** When Fix proposes new components or compound parts, keep only parts caller makes choice about (places, omits, swaps, fills) or that hide logic of their own. Fold rest into part that owns them. Part every caller renders in same place is layout: root renders it. When one caller renders fixed layout, propose no compound. Apply this check to findings from profile rules too.
   - **Fix passes lenses.** Fix that adds what lens flags (text prop, flag, ref handle, part that only prints context value) trades one finding for another. Rework it.
   - **Not settled.** Drop finding that reverses decision already recorded for this work: in feature doc, plan, ticket, or where profile says decisions live.
   - **Refactor note.** Hold Refactor note to Real, Fix resolves and Not settled. Skip Introduced: note is about code change left alone.
5. **Check claims.** Treat every comment, doc line and test name change adds as claim to falsify. Check inward claim (about code it sits on) against that code. Search for outward claim (another module, caller, ticket, library's guarantee): nothing in diff can disprove it. Claim you cannot confirm is finding: cite it or delete it.
6. **Rank.** Order by consequence:
   1. **Blocking:** finding that would stop merge on its own, such as pull request's failing CI.
   2. **Bug:** one today's inputs can hit.
   3. **Latent:** bug today's data can't reach. Say what unlocks it, such as planned change.
   4. Boundary change damages: contract broken, dependency reversed, leak of internals.
   5. Coupling that will spread.
   6. Cost at scale project reaches.
   7. Local shape.

   Open Issue of first three with their label. Keep findings worth acting on. Keep at most three Refactor notes, ranked by branches, duplicate paths and pass-through layers their move removes. Cut nit that changes nothing for next reader. Then read list once for two findings that contradict, and settle them. Done when list is in this order, with no contradictions.
7. **Report** in Findings format, and end turn without editing. Under `orchestrate`, send back report and nothing else. For pull request, end as [pull requests](references/pull-request.md) says. Otherwise end turn asking which findings to apply, as review ([asking](../../references/asking.md)): "Reply with the numbers to apply." When report holds Refactor notes, add: "and the R numbers to log as ideas."
8. **Log** each Refactor note user picks as idea (Refactor notes). Done when every picked note is logged, or user picked none.

## Dispatch

- **Inline.** Review inline by default.
- **Agent.** Dispatch `kit:reviewer` with target only when context already holds other work that reading would crowd. `orchestrate` always dispatches.
- **Agent's findings.** Finding or Refactor note from agent you dispatched by hand enters your report once it passes step 4 in your own reading.

## Target

- **Pull request.** When target is pull request or merge request, follow [pull requests](references/pull-request.md) first. It sets up worktree, ticket and readiness checks.
- **No target.** Review working tree against base branch: `git diff <base>...HEAD` plus uncommitted changes.
- **Module.** When target is module, not change, list what it owns before reading for problems: each group of functions and state it keeps. List of three or more groups is Modular candidate. Report it as finding, or as "Seen, no action" line with its reason.

## Extra lenses

- **Profile.** Find project's review profile at location in [artifacts](../../references/artifacts.md) and apply it as [profile](references/profile.md) says. With none, four lenses are whole review.
- **Language rules.** For each changed file whose path matches kit [language rule](../../rules/) by its `paths` frontmatter, read project's copy in `.claude/rules/kit/` when it has one, else kit's. Each one is extra lens.
- **Lint, else scan.** When change touches `.ts`, `.tsx` or `.jsx` files, run one mechanical pass on changed files, or on module's folder.
  - **Lint.** When project's lint config loads kit's rules (its `.oxlintrc.json` names `kit-lint`), run project's lint command. Each error is fact, not judgement: it becomes finding under lens that owns its rule, and errors that share cause become one finding. Treat disable comment change adds as claim: judge its reason. Skip scan.
  - **Scan.** Otherwise, or when lint cannot run in this checkout, run `sh <skill folder>/../../scripts/scan.sh PATH...`. `<skill folder>` is `${CLAUDE_SKILL_DIR}`, or folder that holds this file when that shows unexpanded. It prints what pattern can find, one line each: `file:line: check: what to judge`. Each line is candidate for step 3 under lens that owns it. Lines that share cause become one finding. Account for every line: finding that covers it names its check in plain words ("file defines two components; one component per file") even when larger redesign would remove it, and line that does not hold is dismissed with reason. `several-components`, `enum`, `non-null`, `any`, `index-key` and `click-on-static` lines are facts, not judgement: dismiss one only when pattern misread code.
  - **Lenses line.** End it with `lint (N errors: K in findings)` or `scan (N candidates: K in findings, D dismissed)`. Neither pass finds bug or judges design, so lenses still walk whole change.
- **Web frontend.** When change touches browser UI code (React, Vue, Angular or Svelte component, template, hook, composable, service or store), read [web frontend](references/web-frontend.md). Its sections join lenses of same name.

## Findings

One table, ranked and numbered, so caller can answer with numbers.

- **Size.** Size of fix: S (one or two lines), M (one function or file), L (several files or boundary).
- **Issue.** Problem and its consequence, in one sentence.
- **Fix.** The move, in one sentence.
- **Note.** Finding that needs more gets short note under table, keyed by its number. Finding that spans several files or several groups of functions always gets one, listing each file, or each group with its functions.

```markdown
## Findings

| # | File | Size | Issue | Fix |
|---|------|------|-------|-----|
| 1 | `src/crew.js:42` | M | `crew.tick` iterates `board._jobs`, so the board can't change its storage without breaking crew. | Add `board.next_open(kind)` and call it here. |
| 2 | `src/grid.js:118` | S | `cells.map(c => () => draw(c))` allocates a closure per cell, per frame, over 4,000 cells. | Draw in the loop directly, or build the closures once when the grid changes. |

Seen, no action: the `Hotel` import in `economy.js` is unused since this change.

Follow-up: `src/payroll.js:12` rounds each wage before summing, which predates this change.

Refactor notes:
- R1. `src/board.js` (L): `Board` keeps jobs, room states and shift rosters, three groups that share no state, so a change to one group edits the file every caller of all three imports. Move rooms and shifts into `rooms.js` and `shifts.js`, keeping `Board` methods as facade.

Lenses: Correct (none; traced `tick` with an empty board), Modular (1), Composed (none; no new options or flags), Performance (2), `rules/js.md` (none), `docs/money.md` (none; no money math changed).
```

- **Concrete change.** Finding without concrete change is observation. Cut it or find the move.
- **Follow-up.** Put Follow-up on its own line under table, never in it.
- **Refactor notes.** List them under table, never in it, numbered R1 on, each as file, Size, Issue and Fix in one or two sentences. They never block merge and are never fixed in this change.
- **Pipes.** Escape `|` inside cell as `\|`, so table holds together.
- **Project rule.** Cite project rule from profile by its file, in Issue.
- **Lenses line.** End every report with Lenses line: each lens from step 3 and each file step 2 read, by name, with its finding numbers or what it checked, and lint or scan with its count. When lens or file is missing from that line, review is not done: go back and walk it.
- **Clean.** Clean is valid result: "No findings" and Lenses line. Refactor notes can sit under "No findings".

## Repro

Run that shows Bug's wrong result on change's real code.

- **Smallest run.** Use failing test, short script that calls changed function, or driver script when profile has Drive section ([driver](../../references/driver.md)).
- **Scratch.** Write repro in scratch folder outside repo, so no repo file is edited. Run it against checked-out change.
- **In note.** Give Bug a note with repro's command, output it printed, and output caller needs.
- **Passing repro.** When run shows right result, candidate is wrong. Drop it.

## Refactor notes

Refactor note records structural problem in code review read past diff, so it outlives review.

- **Log.** Log each picked note with tracker's log idea verb ([tix](../../references/tix.md)). Without tracker, write it to Ideas location in [artifacts](../../references/artifacts.md).
- **Idea.** Title is Fix's move. Summary is Issue. Free text holds file list, Fix, and change under review that found it.
- **Duplicate.** Before logging, list notes of type idea. When one already covers note's problem, skip note and name that idea in reply.

## Done when

Report holds every verified finding in rank order, its Lenses line names every lens walked and every file step 2 read, every Bug has its repro or is marked "traced, not run", and no file in repo was edited. Only logged ideas are written, after user picks them.
