---
type: task
status: todo
feature: frontend-generation
scope: medium
review: none
depends_on: [observe-frontend-change]
summary: "Walk through the dialog commits with Eric and reconstruct his preferred composition one decision at a time."
created_at: 2026-12-19T00:05:22Z
updated_at: 2026-12-19T00:05:22Z
---

# Walk through the dialog commits with Eric

## Description

Show Eric the actual code before implementation, at the initial implementation commit and after review. Build his preferred version in chat, one decision at a time. Use the [earlier dialog discussion](../../frontend-guidance/tasks/settle-composition-examples.md#discussion) and [six composition decisions](../composition-decisions.md) as precedents. This is a guided reading with Eric, so no separate code review is due.

## Find the revisions

From the Kit checkout, locate the 18 December 2026 run under `../*/runs/kit/*/` with `initial/commit.patch` and `final/repair.patch`. Read the three saved commit IDs in place. With `run` set to that directory, verify the inputs without switching branches.

```sh
project=$(git -C "$run" rev-parse --show-toplevel)
baseline=$(cat "$run/baseline/commit.txt")
initial=$(cat "$run/initial/commit.txt")
repaired=$(cat "$run/final/commit.txt")
git -C "$project" diff "$baseline" "$initial"
git -C "$project" diff "$initial" "$repaired"
```

Read the original brief, acceptance criteria and adjacent callers. Use `git show REV:PATH` for full files. The run README identifies the later tracker and documentation commits. Check their claims separately. If the archive is missing, recover the two code commits and their parent from the experiment branch history.

## How to run a round

Show the relevant code directly in chat with file and line references. Start with the caller. Include enough surrounding code to trace one action. Mark any shortened excerpt or proposed rewrite. Keep behaviour and project constraints equal across alternatives unless the decision concerns behaviour.

Ask Eric to predict the next edit before revealing the review result. Show the actual edit beside one or two plausible alternatives. Label the snippets A, B and C so he can refer to specific lines. Vary one decision at a time. Explain what each exposes, hides or forces another file to change. Ask what he would keep, change or reject and why. Accept a different sketch. Wait for his response before advancing. Carry his edits into the next round and revisit assumptions he challenges.

## Rounds

| Round | Code to compare | Decision to test |
|---|---|---|
| 1. Read the dialog | Show the baseline caller and the initial caller before opening their children. | Which actions can Eric find? Which details interrupt the outline? Ask him where he would move one action. |
| 2. Draw boundaries | Open the former wrapper, its replacement and the new button. Compare inline markup, named parts and an explicit compound region. | Which responsibilities earn a name? What belongs in the dialog, comparison, playback and validity check? Try adding one control. |
| 3. Order the choices | Show the shared valid values, first rendering loop and review repair. Compare the typed table with explicit controls or an ordered list. | Reorder one choice. Then omit it on one surface. Who owns membership, order, wording, tone and exhaustive coverage? |
| 4. Move a control | Compare the margin before extraction, inside the extracted part and at the repaired call site. | Move it before its siblings, then beside the close action. Trace alignment, wrapping and access to the current selection across the provider boundary. |
| 5. Remove an action | Follow the click, shortcut registration, hint and callback. Compare a binding on the part with one on the surrounding interaction. | Remove the button, remove the capability, then try two controls. What stays active during loading, invalid input and teardown? Identify any behaviour change. |
| 6. Follow a write | Trace each choice from label to request, response, item update and later persistence. Compare existing state ownership with Eric’s sketch. | Try a second click while pending, rejection and retry. Separate inherited identity assumptions from changes introduced by either commit. |
| 7. Judge the tests | Show the committed rendered tests, browser assertions and separate manual evidence. Compare one passing path with checking each outgoing choice. | Which failures escape if all controls send the same value? Which claims require the real parent or service? What belongs in a lasting test? |

Finish by showing Eric the initial, repaired and preferred callers together. Walk the same move, removal and write through all three. Identify each repair he would retain, revise or undo. Ask him to correct the combined sketch before recording agreement.

## Decision record

After each answer, save an anonymous entry here using the [decision record](../../../frontend-quality-handoff.md#decision-record-to-reuse). Include the original choice, repair, Eric’s preference, reason, counterexample and scope. Distinguish general guidance, framework convention, project constraint and feature choice. Mark unanswered questions open. Keep project identifiers, code, diffs and traces in the originating project.

| Round | Baseline → first implementation → repair | Eric’s choice and reason | Where another design wins | Scope and open questions |
|---|---|---|---|---|
| 1 | | Awaiting Eric’s reading | | |

Compare confirmed decisions with the existing standard. Note where a rule already suffices and where an example, test or guidance change would help. Leave implementation and rule changes for separate work.

## Files

- docs/features/frontend-generation/tasks/review-dialog-composition.md
- docs/features/frontend-generation/frontend-generation.md
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [ ] Eric sees the baseline and initial callers before the review repairs.
- [ ] The implementation note records what Eric would keep, change or reject and why.
- [ ] Each repair has Eric’s verdict against the same follow-up edit.
- [ ] Each round distinguishes observed behaviour from proposed changes.
- [ ] Each confirmed preference has a scope and a counterexample.
- [ ] The record identifies any gaps in Kit’s existing guidance or tests.
- [ ] Hand check: Eric confirms or corrects the combined caller and the decisions behind it.
