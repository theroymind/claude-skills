---
name: build
description: Implements a change in thin, verified slices. Use when adding or changing code directly, from a one-line fix to a small feature, or when building a task for `implement` or `orchestrate`.
---

# Build

Build one thin slice at a time, and leave system working after each one. Send planned work through `implement` or `orchestrate`, whose implementors follow this skill.

## Steps

1. **Implement** smallest complete piece.
2. **Test** behaviour that merits it: logic reader could get wrong, contract other code relies on, case that has broken before. Skip tests that only cover lines or restate code: they break on every refactor and catch nothing. Start bug fix with test that reproduces bug and fails before fix. Run tests before you have written about 100 lines.
3. **Simplify.** Reread diff top to bottom as newcomer would. Cut every line, parameter, branch and type task doesn't need. Inline helpers that add a lookup without clarifying a responsibility. Rename anything you had to stop and think about. Flatten nesting into early returns. Run tests again. Done when each function reads as short sequence of named steps, and removing more would cost behaviour or clarity.
4. **Verify** with repository's own commands: tests, build, type check where stack has one, and lint. Before commit, use the adopted [project verification command](../../templates/oxlint/README.md#project-verification) (`npm run verify` in the example). Keep required checks it doesn't cover. Reuse a clean run on unchanged code subject to [landing gates](../../references/landing.md#gates), including retries and slow checks.
5. **Commit** slice with `commit` as soon as its gates pass, naming files slice touched. Then start next slice. Commit quick fix made directly same way, without waiting to be asked: uncommitted fix in shared tree blocks other sessions. Under `implement` or `orchestrate`, leave slice uncommitted: they commit task once.
6. **Report** what changed and why, decisions made, what you noticed but didn't touch, and what user or reviewer should check. Size report to change: for small change, one or two lines on what changed and anything to check.

## Rules

- **Simplest thing that works.** Build nothing for hypothetical requirements. For UI, apply the standard’s [extraction](../../references/frontend-engineering.md#let-each-file-explain-its-own-decisions) and [business rule](../../references/frontend-engineering.md#give-business-rules-a-home) guidance even on first use. Outside UI, wait for the third use before abstracting.
- **Plain over clever.** Write version reader already knows how to read: straight-line control flow, one idea per line, intermediate values named for what they mean, concrete types before generic ones. Choose familiar language feature over compact idiom. When simple version and fast version differ, write simple one unless task names cost.
- **One owner per rule.** Reuse the rule across entry points. For UI, check [what varies](../../references/frontend-engineering.md#sketch-the-caller) before merging similar layouts or wiring.
- **UI through `ui`.** When slice touches UI code (components, layout, styling, theme), load `kit:ui` before writing and meet its Done when.
- **Stay in scope.** Touch only what task needs. List anything else you notice under *Noticed but not touching* in report, and offer to make tasks for it.

## Done when

Every behaviour that merits test has one. Every bug fix has its reproduction test. Full suite and build pass. Feature works end to end. Nothing is left uncommitted, except under `implement` or `orchestrate`, which commit.
