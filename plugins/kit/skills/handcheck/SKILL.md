---
name: handcheck
description: Walk the open hand checks with the user, record each answer, and finish features left with none
disable-model-invocation: true
argument-hint: [feature]
---

# Handcheck

Walks user through every open hand check: shows product in state each check needs, records user's answer, and finishes each feature left with none open. Skip it for criterion that test or script can prove: tick that one from its proof.

## Steps

1. **List** open hand checks (Tracker). With `$ARGUMENTS`, keep only that feature's. Group checks that one state of product shows. When none is open, say so and stop. Done when every open check sits in one group.
2. **Show** one group. Bring product to that state (Showing). Tell user, one line per check, what to do there and what to look for.
3. **Ask** one choice per check in group ([asking](../../references/asking.md)): Pass, Fail or Skip. Quote check's text in question, with its feature.
4. **Record** every answer of group (Answers) before showing next group.
5. **Repeat** steps 2 to 4 until every group has its answers. Then stop everything you started.
6. **Finish** each feature that has every task done and every criterion ticked, as step 8 and Delivery of [implement](../implement/SKILL.md) say: feature delivered by request stays open until its requests merge. Push when Delivery says to.
7. **Report** per feature: checks passed, task logged for each fail, checks skipped, and whether feature is finished. When any task was logged, end with `/kit:implement` and those task ids.

## Showing

Take first way that applies:

- **Recorded way.** Use command, script, link or story that check, its feature doc or its tasks name.
- **Project way.** Use way `CLAUDE.md` names for hand checks, or for running product.
- **Run command.** Start product with its run command. Bring it to state yourself, or give user steps when you cannot drive it.

Rules for every way:

- **User's device.** When session cannot run or show product, such as remote session, deployed preview or phone build, give user command or link. Then ask.
- **Real product.** Show running product, not screenshot or test output: hand check judges feel.
- **Keep setup.** When you worked out setup and project has place for such setups, save it there and name it in report.
- **One state at a time.** Close one state before opening next.

## Answers

- **Pass.** Tick check.
- **Fail.** Take user's note on what was wrong. Ask for one line when answer has none. Log task under check's feature, written and sized as [feature](../feature/SKILL.md) says (Notes, Task sizing), with note in its description. Open task. Leave check unticked.
- **Skip.** Leave check unticked.
- **User decides.** Tick hand check only on user's Pass, however right product looks to you.

## Tracker

Steps name tracker actions by verb. With tix they are commands in [tix](../../references/tix.md). Other tracker that `CLAUDE.md` names has its own. Without tracker, hand checks are unticked criteria that start with `Hand check: ` in feature docs [artifacts](../../references/artifacts.md) locates.

## Done when

Every hand check listed has recorded answer, every fail has open task, every feature with nothing left open is finished, and nothing you started still runs.
