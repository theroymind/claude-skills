# Review refactor notes, 2026-12-08

`kit:review` gained Refactor notes: structural problems in code the review read past the diff, listed under the findings table as R1 on, at most three, each offered for logging as an idea. `deliver` asks for them when attended, and `orchestrate` asks at the end of an unattended run. New case `review-refactor-note` plants a `Board` that mixes jobs, rooms and shifts beside a change that only touches jobs.

Scores are passed runs / runs, with mean score in brackets. Judge: Sonnet.

| Case | with | without |
|---|---|---|
| review-refactor-note | 3/3 (1.00) | 0/1 graded |
| review-clean-change | 3/3 (1.00) | 0/3 (0.83) |
| review-planted-smells | 2/3 (0.97) | 0/1 graded |

- **Refactor note.** Every skill run wrote R1 with the rooms/shifts split, kept it out of the table, and ended with "and the R numbers to log as ideas". The graded baseline run had neither.
- **Clean change.** No regression, and no false notes. Baseline still fails only on format.
- **Planted smells.** The one skill failure is `no-invented-problem` (FAIL FAIL PASS) on a report with no Refactor notes, the same judge noise as on 2026-10-31.
- **Ungraded baselines.** The `--max-cost-usd 8` ceiling per case was crossed mid-run, so two baseline runs of `review-refactor-note` and one of `review-planted-smells` were never judged. Their 0 is not a score.
- **Not covered.** No case drives the `orchestrate` → `deliver` handoff of notes.

Cost: $31.88 total. Agent runs cost about $0.20 each. The rest is the Sonnet judge on `focus: trace`, up to $4.41 per run on `review-planted-smells`.
