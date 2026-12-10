# Review of UI structure, 2026-12-09

`kit:review` was tuned against a deliberately flawed React chat app (`evals/sources/composer/before`) and its accepted rework (`after`). Each verdict Eric gave on the rework is a grader; the verdicts and every run are in `evals/sources/composer/log.md`. This summary covers the state after the seventh run: eleven `review-ui-*` cases, three of them in other domains.

Scores are mean score over three runs. Agent: Opus 5.5. Judge: Sonnet. "Not run" means that arm was last run on an older skill.

| Case | with | without | Where |
|---|---|---|---|
| review-ui-banner | 1.00 | not run (0.56) | composer app |
| review-ui-clean-composer | 1.00 | not run (0.90) | composer app, accepted design |
| review-ui-card-props | 1.00 | 0.56 | composer app |
| review-ui-forward-handle | 1.00 | 0.43 | composer app, fifth run |
| review-ui-composer-modes | 0.96 | 0.22 | composer app |
| review-ui-drilling | 0.93 | 0.40 | composer app |
| review-ui-card-context | 0.90 | not run (0.48) | composer app |
| review-ui-surface-wiring | 0.79 | 0.25 | composer app |
| review-ui-transfer-invoice | 1.00 | 0.15 | transfer, third run |
| review-ui-transfer-booking | 1.00 | 0.56 | transfer |
| review-ui-transfer-shipment | 0.89 | 0.52 | transfer |

- **The rules transfer.** In the three cases outside the chat app the baseline failed the main grader in every run and the skill passed it in 8 of 9.
- **Accepted design is left alone.** `clean-composer` raised no false finding in three runs, including on a caller-written native `aria-label`.
- **What moved the scores today.** "Decides and draws" took `banner` from 1 of 3 to 3 of 3. Making the review account for every scan line took `one-component-per-file` from 0 of 9 to 6 of 9. "Feature welded into part" took the mention part from 0 of 3 to 3 of 3.
- **Remaining failures are single runs.** Each was read and is the review's miss, not the grader's: a partial fix proposed (`card-context`, `transfer-shipment`, `drilling`), a scan line folded into the redesign (`composer-modes`), or the real fix demoted to a refactor note because it sat outside the reviewed folders (`surface-wiring`).
- **Judge cost.** 31 of 33 LLM graders moved from `focus: trace` to `focus: last_message`. Judge cost per review fell from about $1.60 to $0.15; a three-run arm costs $1.50 to $3.50.
- **Not covered.** B2 to B8 and B16 (behaviour bugs in the composer) have no grader.

## What this suite does not show

It grades what a review says about planted code, on three runs, mostly in one app. Two things were started to close that:

- **Lint for what a pattern can decide.** `templates/oxlint` is an oxlint config with a `kit` plugin of eight custom rules and one block of project settings. It raises 67 errors on `before` and none on `after`. It covers ten of the checks in `skills/review/scan.sh`; those stay in the scan until a project adopts the template. oxlint's JS plugins are alpha.
- **Cases that grade built code.** `build-ui-new-surface` and `build-ui-status-notice` grade the files the agent writes. On the first runs build, with the plugin, wrote a part that reads context only to print a title, put several components in one file, and did not separate deciding from drawing: it had loaded `kit:ui` but never `rules/tsx.md`, which only review fell back to. `kit:ui` now reads the language rule, states "Decide, then draw" itself, and checks its own files with lint or the scan; `kit:build` sends UI work to it. After that, three runs per arm: 1.00 against 0.81 on `new-surface`, and 0.96 against 0.22 on `status-notice` (one grader replayed on the same runs after a fix, not rerun). None of the earlier defects is in any plugin run.

Run the suite when the skill changes, as a regression check. Transfer cases are the test; the composer cases are what the skill was tuned on.

Cost on 2026-12-09 after the judge change: $34.40 up to the seventh run, of which $31.28 is `review-ui-*` and $3.12 the build cases. The build-side runs after it cost $10.25.
