---
name: deliver
description: "Reviews a built feature, collects answers to its hand checks, pushes or opens its request, and finishes it once delivered. Use when a feature's tasks are all built, or when its hand checks or request need finishing."
argument-hint: [feature]
---

# Deliver

Takes feature whose tasks are all done through review, hand checks and delivery, and finishes it once its Delivery row says so. Send feature with tasks still to build to `orchestrate`.

## Steps

1. **Pick features.** With feature in `$ARGUMENTS`, take that feature. Otherwise take every feature with no task left, and every feature with recorded request. Send feature with task still to build to `orchestrate`, and drop it from this run. Steps name tracker actions by verb: [tix](../../references/tix.md) maps them, and [upstream](../../references/upstream.md) maps upstream verbs.
2. **Merged.** Read state of each recorded request, as Merged in [delivery](delivery.md) says. Finish each feature whose every request is merged (Finish).
3. **Review.** When any task of feature has `review` `pending`, review feature as [feature review](feature-review.md) says.
4. **Tick proven criteria.** Tick each feature criterion that is not hand check from its proof: test, script or command you run. List in Report each one you cannot prove.
5. **Hand checks.** When user is there and feature has open hand check, list each one, numbered, with command that shows it. End turn asking in text: "Reply pass, fail with a note, or skip for each number." When user replies, record each answer, then go to step 6. Unattended, skip this step: nobody is there to answer.
   - **Pass.** Tick check. Tick it only on user's pass.
   - **Fail.** Log task under feature, written and sized as [breakdown](../breakdown/SKILL.md) says (Notes, Task sizing), with user's note in its description. Open it. Stop for that feature: leave its request as draft, and name `/kit:orchestrate FEATURE` in Report.
   - **Skip.** Leave check open.
6. **Deliver** feature as its Delivery row says. With Request or Stack, push, and open each request not open yet, as [delivery](delivery.md) says: draft while feature has open hand check, ready otherwise.
7. **Mark ready** each draft request whose feature has no open hand check left, and set in review upstream, as [delivery](delivery.md) says.
8. **Finish** feature when its Delivery row says it is finished. Fold anything that must outlast feature into project's architecture docs, when it has them. Delete feature's doc and its tasks. When that changes file git tracks, commit it as `Finish <feature>` with feature's `Ticket:` trailer. With Direct, push it when `CLAUDE.md` says to push.
9. **Report** per feature: review findings and fixes, hand checks passed and failed, each request's URL and whether it is draft or ready, and whether feature is finished. List every open hand check, each with command that shows it, and name `/kit:deliver FEATURE` to answer them. List every Refactor note from Review, numbered R1 on across features, and end as Refactor notes says.

## Modes

- **Unattended.** Applies when `orchestrate` loaded this skill in unattended mode. Go from each step straight to next, without ending turn. Feature with open hand check stays unfinished. State in Report every call made in user's place.
- **Attended.** Applies otherwise. Ask as [asking](../../references/asking.md) says.

## Refactor notes

Refactor note is structural problem reviewer saw in code feature left alone ([review](../review/SKILL.md)).

- **Attended.** End turn asking which to log, as review ([asking](../../references/asking.md)): "Reply with the R numbers to log as ideas." Log picked notes as Refactor notes in [review](../review/SKILL.md) says.
- **Unattended.** Log none. Hand every note to `orchestrate` in Report, with its feature, so `orchestrate` asks at end of run.

## Delivery

Delivery says how work leaves machine, and when feature is finished. [Landing](../../references/landing.md) says which row applies, and its fork, land and trailer columns. With Request or Stack, read [delivery](delivery.md) before step 2.

| Variant | Push | Request | URL on | Finished when |
|---|---|---|---|---|
| Direct | review fixes and Finish commit, when `CLAUDE.md` says to push | none | none | every criterion is ticked, hand checks included |
| Request | at delivery, after feature review | one, from session's branch to default branch | feature | its request is merged |
| Stack | at delivery, after feature review, every task's branch | one per task, bottom first, from its branch to its dependency's branch, else default branch | each task | every request is merged |

## Done when

Every picked feature is accounted for: review ran with fixes committed, its Refactor notes listed in Report, hand checks answered or listed in Report, feature delivered as its row says, each draft request with no open hand check marked ready, and each feature its row calls finished deleted with its tasks.
