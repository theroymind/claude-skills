# Feature review

Rules for Review in Deliver of [orchestrate](SKILL.md): one review of whole feature, after its last task is approved.

## Steps

1. **Mark** feature in review.
2. **Dispatch** reviewers at once (Reviewers). Launch them and wait for reports as Launching in [dispatch](dispatch.md) says. Give each `kit:reviewer` repo path, feature ref, feature's commits, lenses it walks, and concerns: each line implementor reports list as less simple than they'd like, or noticed but not touched. List commits by trailer, never from memory or range, since other features land in between: `git log --reverse --format='%h %s' -E --grep='^Ticket: (FEATURE|TASK|TASK)$'`, with trailer values of feature and each of its tasks (Delivery in [landing](../../references/landing.md)).
3. **Merge** findings into one ranked list, one row per issue. When two reviewers give different fixes for same issue, or two findings contradict, read code they cite and pick one. Give reason in Report. Merge Refactor notes into one list, one per problem, numbered R1 on, at most three.
4. **Fix** critical findings, as Good enough in [review](../review/SKILL.md#good-enough) says. List rest in Report. Leave Refactor notes as they are: they are outside feature. Start fix of Bug from its repro: give implementor repro's command and output, and keep it as test where test merits it. Use fresh implementors in parallel, one per group of findings that share no files, or fix small ones yourself. Run gates and each repro. Start no second review. Commit fixes with feature's `Ticket:` trailer. With Stack, commit them as Fixes in Stack of [landing](../../references/landing.md) says. With Direct, push them when `CLAUDE.md` says to push.
5. **Close.** Set `review=done` on every task review covered, and start feature again.
6. **Report** findings, what was fixed, what was left, and every Refactor note.

## Reviewers

- **Correct.** Alone.
- **Shape.** Modular and Composed, plus language rules and lenses project's review profile adds, when change has any.
- **Other harness.** When review profile's Reviewers section names harness for reviewer, and session's instructions say how to launch that harness, launch that reviewer there. Give it path of [review](../review/SKILL.md) as its role file. Otherwise launch `kit:reviewer`, and say in Report that reviewer ran on same model.
- **Performance.** Alone only when change adds or changes loop, allocation, or file or network work in code that runs per frame, per request or per row. Otherwise Shape reviewer walks it too. Drawing one more widget each frame is not enough.

## Stack

- **Review commits.** Add `--branches` to feature review's `git log`, since commits sit on task branches.
