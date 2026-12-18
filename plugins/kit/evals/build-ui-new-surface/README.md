# Grade saved recipe builds offline

For an approved generation run, use `--keep-temp` to retain each scaffold directory. Grade each saved tree in both arms from the repository root with `node plugins/kit/evals/sources/recipe/grade.mjs "/saved/project"`. Only **Build: pass** with exit 0 passes. The case score alone never qualifies a build. An absent grade is incomplete.

Use a trusted scaffold project with `src/` and `tsconfig.json`. From the repository root, reuse the [composer test dependencies](../../../../docs/features/frontend-diagnostics/tasks/test-composer-writes.md#run) or prepare a disposable install once. Tested on Node 26.15.1.

```sh
scratch=$(mktemp -d)
npm install --prefix "$scratch" --ignore-scripts --no-audit --no-fund --no-save \
  typescript@5.9.3 react@19.3.1 react-dom@19.3.1 @types/react@19.3.4 \
  @types/react-dom@19.3.0 jsdom@26.1.0
export PATH="$scratch/node_modules/.bin:$PATH"
```

## Replay

Use Node 26.15.1 and Bash. Ruby with YAML and JSON reads the case patterns for design evidence and is required for the regression suite. Without Ruby, design is untested. No model or network is needed.

```sh
node plugins/kit/evals/sources/recipe/grade.mjs "/saved/project"
node plugins/kit/evals/sources/recipe/grade.mjs --control working
node plugins/kit/evals/sources/recipe/grade.mjs --control disconnected
node plugins/kit/evals/sources/recipe/grade.mjs --control starter
node --test plugins/kit/evals/sources/recipe/grade.test.mjs
```

| Exit | Verdict | Evidence |
| --- | --- | --- |
| 0 | pass | Working passes New Recipe, Edit and Suggest. |
| 1 | fail | A completed test fails. Disconnected misses both writes. Starter misses both initial GETs. |
| 2 | incomplete | Missing runner, input, compiler, compilation failure, timeout (60 seconds), interruption, skipped or absent tests, or results inconsistent with the runner exit. |

The grade runs `pages.mjs` and checks the three named Node test outcomes and final counts on a separate pipe against the process exit. Project logs, self-reports and source scores cannot establish correctness. For local assertion or setup details run `node plugins/kit/evals/sources/recipe/pages.mjs` with the same arguments. Its exit alone can miss an early termination. Keep raw logs private.

Design lists unweighted case regex results on available files. A missing target is unavailable. Even empty pages can avoid forbidden patterns. File-specific composition judgments remain separate and no component count is required. Changeability needs a follow-up edit.

For workflow, the report inventories root CLAUDE.md and AGENTS.md and the recipe’s local TS and TSX overrides. The [installation audit](../../../../docs/features/kit-installation-audit/audit.md) describes matching both rules for TSX and preferring same-name project copies over bundled ones. Its installed versions differed from checkout at that revision. Record independently verified active versions, reads and executed checks separately if known. The case’s `fired` records an invocation only. See the [offline results](../results-summaries/2026-12-18-recipe/SUMMARY.md).

## Test scope

The controls run the source portion of `scaffold.sh` up to Git initialization. Working overlays `working/` onto `src/recipe/`. Disconnected keeps both pages, forms and providers and replaces just the submit bodies with no-ops. New Recipe should publish in all three.

The runner copies saved inputs to a temporary directory, links dependencies from the first real TypeScript installation on PATH and emits CommonJS into a separate output folder. It executes project code directly. The fetch mock handles the scaffold API and provides no security isolation.

The tests mount the named page exports with the scaffold props. They assume English loading and error messages, Retry/Try again/Reload buttons, native header buttons with the requested labels, and the scaffold's labeled inputs and textareas. The suggestion note label or placeholder should mention note, reason or explain. A read-only title or plain text works. jsdom checks DOM content and events without verifying CSS visibility, layout or routing.

Each existing recipe page gets a deferred GET, a 503 and a successful retry. The tests change and revert fields, click disabled actions, then compare the complete fetch history including JSON bodies. They click again while each write is pending, return a 500, retry the same draft and require exactly one navigation callback after success. This assumes immediate requests and a retryable form. The checks cover separate clicks across React renders, leaving same-event reentry and delayed background work untested.
