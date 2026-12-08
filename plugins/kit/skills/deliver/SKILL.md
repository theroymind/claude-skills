---
name: deliver
description: "Reviews a built feature, walks its hand checks, pushes or opens its request, and finishes it once delivered. Use when a feature's tasks are all built, or when its hand checks or request need finishing."
argument-hint: [feature]
---

# Deliver

Takes feature whose tasks are all done through review, hand checks and delivery, and finishes it once its Delivery row says so. Send feature with tasks still to build to `orchestrate`.

## Steps

1. **Pick features.** With feature in `$ARGUMENTS`, take that feature. Otherwise take every feature with no task left, and every feature with recorded request. Steps name tracker actions by verb: [tix](../../references/tix.md) maps them, and [upstream](../../references/upstream.md) maps upstream verbs.
2. **Merged.** Read state of each recorded request, as Merged in [delivery](delivery.md) says. Finish each feature whose every request is merged (step 7).
3. **Review.** When any task of feature has `review` `pending`, review feature as [feature review](feature-review.md) says.
4. **Hand checks.** When user is there, load `kit:handcheck` with Skill tool for feature. Unattended, skip this step: nobody is there to answer.
   - **Failed check.** `handcheck` logs task for it. Stop for that feature: leave its request as draft, and name `/kit:orchestrate FEATURE` in Report.
5. **Deliver** feature as its Delivery row says, when it is not delivered yet. With Request or Stack, push, open each request, record its URL and link it upstream ([delivery](delivery.md)). Open request as draft while feature has open hand check. Open it ready otherwise.
6. **Mark ready** each draft request whose feature has no open hand check left ([delivery](delivery.md)). Set feature and its tasks in review upstream only when its request is ready, never when draft opens.
7. **Finish** feature when its Delivery row says it is finished. Fold anything that must outlast feature into project's architecture docs, when it has them. Delete feature's doc and its tasks. When that changes file git tracks, commit it as `Finish <feature>` with feature's `Ticket:` trailer.
8. **Report** per feature: review findings and fixes, hand checks passed and failed, each request's URL and whether it is draft or ready, and whether feature is finished. List every open hand check, each with command that shows it, such as `/kit:handcheck FEATURE`.

## Modes

- **Unattended.** Applies when `orchestrate` loaded this skill in unattended mode. Go from each step straight to next, without ending turn. Feature with open hand check stays unfinished. State in Report every call made in user's place.
- **Attended.** Applies otherwise. Ask as [asking](../../references/asking.md) says.

## Delivery

Delivery says how work leaves machine, and when feature is finished. [Landing](../../references/landing.md) says which row applies, and its fork, land and trailer columns. With Request or Stack, read [delivery](delivery.md) before step 2.

| Variant | Push | Request | URL on | Finished when |
|---|---|---|---|---|
| Direct | none left: landing pushed it (Worktrees in landing) | none | none | every criterion is ticked, hand checks included |
| Request | at delivery, after feature review | one, from session's branch to default branch | feature | its request is merged |
| Stack | at delivery, after feature review, every task's branch | one per task, bottom first, from its branch to its dependency's branch, else default branch | each task | every request is merged |

## Done when

Every picked feature is accounted for: review ran with fixes committed, hand checks walked or listed in Report, feature delivered as its row says, each draft request with no open hand check marked ready, and each feature its row calls finished deleted with its tasks.
