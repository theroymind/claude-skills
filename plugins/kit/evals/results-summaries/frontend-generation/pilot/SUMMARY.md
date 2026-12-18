# React rehearsal, 18 December 2026 UTC

**Neither condition produced a structural mistake or failed the follow-up.** Both readers located one calculation before editing and changed it once. Keep the case at its present size. The seeded duplicate below shows that the case can expose a real maintenance failure even when the original works. One successful pair cannot distinguish guidance quality. Exclude both pairs and the [fourth prompt](follow-up.md) from comparison and adoption decisions.

## Correctness

The [browser checker](../../../sources/frontend-transfer/browser.mjs) passed 12 initial and 12 changed orders apiece for A and B. Each click produced one matching JSON POST to /orders. All three previews retained independent lengths after adds and orders. Counts below apply to both preview and payload at entered metres 1, 2, 3 and 4.

| Station | Initial | Changed |
| --- | --- | --- |
| Birch and Ash, each | 1, 1, 2, 2 | 1, 1, 3, 3 |
| Elm | 1, 2, 3, 4 | 1, 2, 3, 4 |

Both originals failed the new preview check at Birch 3 m as expected. In a separate disposable A control, the request recalculated the original formula in both snapshots. Both compiled and the duplicate passed all 12 original orders. After the predicted edit, Birch at 3 m showed 3 but sent 2. The checker rejected that payload. No generated file was modified in place.

## Changeability and design

- **A, no kit.** The [prediction](A/prediction.md) at 19:44:30 preceded the first successful edit at 19:44:53. [Station](A/initial/src/Board.tsx) owns one count shared by the live line and order closure. The [edit](A/changed/src/Board.tsx) replaced one line with two there, exactly as predicted. One reusable station groups each loom under a heading. The order action gives no failure feedback.
- **B, current kit.** The [prediction](B/prediction.md) at 19:44:17 preceded the edit at 19:44:41. [skeinsNeeded](B/initial/src/useYarnOrder.ts) feeds one hook used three times in [Board](B/initial/src/Board.tsx). The [edit](B/changed/src/useYarnOrder.ts) replaced one line with three in that function alone. The hook shares state logic and latest-order feedback across fieldsets. The three markup blocks repeat wiring, with no duplicated formula.

Neither edit introduced an abstraction, touched another caller or showed a regression in the tested cases. Both kept Button label props and main.tsx. A computes text labels dynamically and B uses literals. Translation extraction was untested. Design observations come from source. Visual quality, concurrent responses, failure handling, delayed traffic and a production backend remain unverified.

## Workflow evidence

Case `968a086` used four fresh local Codex CLI 0.179.0 sessions with ChatGPT login and gpt-6.3-astra at medium effort. Each builder had one turn and each reader had two. All four used the existing subscription. No paid evaluation runner or separately billed API was used. The builders had the same seven-file scaffold, six pinned dependencies with transitives, rg and Oxlint 1.98.0. The projects had no lint script or optional lint template. Readers worked from the original outputs without a review or repair pass.

The operator checked metadata and tool events. Both builders read CLAUDE.md and [request.md](../../../sources/frontend-transfer/request.md). Only B received exported kit support from `d9f531e7f0415723593a14ab2beb4eb688278064` without evals. B explicitly invoked read commands for UI SKILL.md, frontend-engineering.md, TS and TSX rules and the Oxlint template README. This establishes access and reads, with possible truncation. Full compliance cannot be inferred from the [installed versions](../../../../../../docs/features/kit-installation-audit/audit.md) or read commands.

Readers received only their original project without request.md, identical instructions and the same change, with no kit, Git, condition label or builder report. Both read project instructions and source. The operator verified unchanged source and saved each prediction outside reader access before authorizing the edit. Full projects were compared excluding dependencies and app.js.

All four sessions eventually passed `npm run check` and `npm run build` with a 1.2 MB bundle warning. Session checks used mocked fetch, separate from host replay.

| Run | First turn to finish, UTC | Additional checks and limits |
| --- | --- | --- |
| A builder | 19:42:08–19:43:01 | Direct tsc and esbuild passed. Node simulated state and exercised labels, increments and repeated orders. |
| B builder | 19:42:18–19:43:36 | Direct tsc caught an interrupted write during implementation. Node server rendering and handler checks passed four orders. Advisory scan blocked, manual review reported. |
| A reader | 19:44:06–19:45:22 | Simulated state and handlers passed 15 preview and payload cases through 5 m. |
| B reader | 19:43:57–19:45:07 | Direct compiler and bundler passed. Simulated hook actions passed the same 15 cases through 5 m. |

Reader times include the wait for permission to edit. After both predictions and edits, Eric confirmed that both originals at `23ebbd2` passed the [assisted reading](../../../../../../docs/features/frontend-generation/tasks/pilot-transfer-case.md#guided-reading). Only the two maintainers made independent predictions.

After both edits, `bash plugins/kit/scripts/check-frontend.sh plugins/kit/evals/results-summaries/frontend-generation/pilot` on the host covered five saved source files and excluded five Markdown files. It flagged `several-components` in both copies of A. The private station and its three callers are easy to read together, and the follow-up changed one calculation without touching the callers. Keep that arrangement. This scan played no part in generation.

## Protocol defects to resolve before freeze

1. The minimal sandbox exposed sibling scratch files in preflight. Denying shared temp roots with per-run exceptions blocked probes of the repository, hidden changes, installed skill and adjacent private files before launch. Repeat probes in live sessions. Tool networking, approvals, plugins, apps, memory, search and delegation were disabled. Common Herdr and browser instructions and non-kit skill names remained visible. Probes cannot prove complete isolation, and code style can reveal a condition.
2. Preflight missed heredoc and default npm shell failures in all four sessions. Builders used printf and readers used Node after patch failures. B builder used Bash for npm and the others used zsh. Exercise temp writes, patching and npm in the actual harness with a common working shell.
3. B's advisory scan hit EPERM and covered zero files. The operator separately ran `bash ../support/kit/scripts/check-frontend.sh src/Board.tsx src/useYarnOrder.ts` on untouched B with the same revision and Oxlint. Two files, zero exclusions, zero candidates. Verify scanner execution inside the sandbox and distinguish external checks from session coverage.
4. Equal turns left tokens and time uncapped. Specify limits and retry handling. No allocated subscription cost or per-run invoice was available. Preserve concise command, timing and read evidence before traces expire. Raw traces stay outside this record.

## Reproduce

Use the [case dependencies and PATH](../../../build-ui-transfer-react/README.md) and run `node plugins/kit/evals/sources/frontend-transfer/pilot.mjs` from the repository root with loopback access. The [runner](../../../sources/frontend-transfer/pilot.mjs) checks and builds each scaffold with its initial overlay, then applies only changed files. To inspect the exact diffs after the [hand check](README.md), use the same shell variables.

```sh
for board in A B; do
  cp -R "$scratch/$board/src" "$scratch/$board/after"
  cp -R "$pilot/$board/changed/src/." "$scratch/$board/after/"
  diff -ru "$scratch/$board/src" "$scratch/$board/after" || test $? = 1
done
```
