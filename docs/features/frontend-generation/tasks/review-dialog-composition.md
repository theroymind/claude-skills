---
type: task
status: completed
feature: frontend-generation
scope: medium
review: none
depends_on: [observe-frontend-change]
summary: "Walk through the dialog commits with Eric and reconstruct his preferred composition one decision at a time."
created_at: 2026-12-19T00:05:22Z
updated_at: 2026-12-19T02:37:39Z
---

# Walk through the dialog commits with Eric

## Confirmed design C

On 18 December 2026, Eric confirmed the combined sketch after comparing the first implementation (A), the review repairs (B) and his preferred composition (C). A and B ran in the project. C records the design he would have wanted Kit to produce. The [implementation note](#implementation-note) compares the same edits across all three.

**Read the dialog.** The feature provider shares one verification workflow between the issue summary and the dialog. The dialog shows the discussion, affected frames and error feedback. A comparison provider covers the comparison, history and footer. The shortcut component registers one action for the open interaction. The caller places each verdict button, the status and the reporting action explicitly. The caller controls alignment.

**Open the comparison.** A named component shows the mode and zoom controls, the earlier and current artwork with their overlays, a difference summary and shared playback. Both sides advance together. The content region handles loading and retry so history and close stay available. A reporting control moved to the footer can still reach the selected frame.

**Follow an action.** Business logic resolves the corresponding item once. Both the button and the shortcut invoke the same action on the inspected frame. A verdict keeps its intended item through the save. Test the target and value sent by each distinct choice.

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

These seven rounds follow the [decision record](../../../frontend-quality-handoff.md#decision-record-to-reuse). Letters inside a round identify alternatives explored during that discussion. The final C combines the choices below. Project identifiers, code, diffs and traces stay in the originating project.

| Round | Baseline → first implementation → repair | Eric’s choice and reason | Where another design wins | Scope and open questions |
|---|---|---|---|---|
| 1 | The original delegated the comparison and actions together. The first pass moved the toggle loop into the dialog and named one action. Review changed order and alignment, leaving the comparison boundary intact. | Revise both outlines. Eric found the named action and would move it above the loop. He still could not tell what the two sides represented, how they were shown or whether the action could leave the row. | A named comparison can hide its layout if the name tells the reader where to look for those decisions. | Feature reading. See rounds 3 and 4 for the follow-up edits. |
| 2 | Both versions shared playback below the caller. The first pass exposed the playback control but left both sides inside the preview. The repairs kept this boundary. | Both proposed outlines work. Explicit parts make the layout easy to scan. A named comparison immediately signals where the issue-specific logic lives. Scope the provider to the comparison. | A wider provider could earn its place if consumers outside the comparison need the same business logic and state. | Readability is general. Provider scope is a React decision for this feature. The exact API and separate contexts for each side remain open. |
| 3 | The original and first pass took display order from the shared valid values. The repair took it from the local presentation table. | Keep order local. Place each choice explicitly and let one specific button handle the repeated wiring. Share the workflow across the row and dialog, with a separate comparison inside. | A loop over a complete table suits a surface that always offers every choice. A read-only comparison needs only its own state. | The visible lineup belongs to this feature. The provider is a React implementation choice. |
| 4 | The alignment was visible beside the siblings. Extraction hid it in the button. Review returned it to the caller. | Keep the repair for flexibility. Lift the comparison provider so a control moved into the footer still has access to the selected frame. | A layout primitive can standardize recurring alignment or wrapping. A named group can help when its contents belong together. | Layout is a feature choice. Sharing a single selection is general. |
| 5 | The original comparison registered the shortcut. The first pass extracted the button and left the binding on the parent. Neither repair changed the binding. | Use one shared action and a dedicated shortcut component per active interaction. Adding a button should leave the number of registrations unchanged. | Keeping the hook in the owner is sufficient when the binding always follows its lifetime. | The principle is general. Listener and hint behaviour are project-specific. Invalid input remains a product question. |
| 6 | The baseline and both code revisions rely on the earlier item's identifier when applying a decision in the current review. The repairs left that assumption intact. | Eric agreed to resolve the current item once in the business logic. Sharing the result keeps display, navigation and approval consistent. | A decision already submitted must keep its intended target if the reviewer selects a different item during the save. | The principle applies across frameworks. How to match a renamed item and what to do without a match are project decisions. |
| 7 | The first pass added rendered checks for rejection and retry through one choice. Review left those tests and the existing browser assertions unchanged. | Eric expected the suites to detect every button sending the first value. He wants Kit to test all three verdicts. Each button can send a different decision. | One rejection and retry sequence can exercise shared failure handling. Repeat that sequence for another choice when its failure behaviour differs. | Test each distinct write through its control. Which records to inspect for persistence depends on the project. |

### Round 1 reading

Eric saw too much data passing through the original caller and found the element supplied to the dialog controls distracting in both. The first pass still made him read the toggle wiring and wonder why the dialog needed an artwork lookup. He suggested a specific control that accepts a choice and a shared interface for both revisions, with coordination above them.

**What the source clarifies.** Both versions already share a frame through a provider below the caller. A separate hook owns saving. The project supplies a button element to its dialog primitive. The example uses no rendering callback. These details were hard to infer from the caller. Keep the project convention separate from the general question of what the caller should reveal.

**What to test next.** The [existing standard](../../../../plugins/kit/references/frontend-engineering.md#sketch-the-caller) already asks who owns a choice and who needs one instance. A useful example would ask a reader to identify the two revisions, predict what advances together and locate a control that applies to just one side. A source check can trace the provider and lookup. The reader judges whether the composition communicates their purpose.

### Round 2 boundaries

Eric would keep either proposed composition. In C2 the dialog shows both sides and their controls. The extra markup takes a moment to read, then the structure is clear. In C3 the dialog names the issue comparison. Opening that component reveals the same parts. Both were easier to read than the original and first pass. A new marking toggle would go beside zoom in the dialog for C2 or inside the named comparison for C3.

At this point Eric wanted a wider provider only if other consumers needed the business logic. Round 3 identified those consumers. Round 5 settled where to bind the shortcut.

The standard already covers [what an extraction reveals](../../../../plugins/kit/references/frontend-engineering.md#let-each-file-explain-its-own-decisions) and [provider scope](../../../../plugins/kit/references/frontend-engineering.md#scope-state-to-the-interaction). The example adds a useful reading check. Can someone predict where to add the marking toggle in either outline? A test can check that both views advance together. It cannot tell us whether a name gave the reader a useful lead.

### Round 3 prediction and evidence

The saved experiment moved a single entry from last to first in the dialog table. The rendered control stayed last in the first pass. It moved first with the repair. The shared values still validate saved records. The experiment covered reordering only. The second surface and its conditional omission are hypothetical.

Eric expected moving the local entry to move the control. He suggested an inline condition for an optional choice and questioned whether the action bar was too narrow a place to share the workflow.

**C4 with C5.** The issue row shows status with the dialog closed. The dialog handles linking and errors outside the artwork area. A feature provider distributes one workflow instance to all of them. The nested comparison still serves readers that only need the artwork and timeline. The action bar needs no provider of its own.

For the order repair, carry forward the local control of order and revise how it is expressed. The dialog places each button explicitly. The button uses a typed table for wording and tone and shares the workflow's pending state and save action. The table checks presentation coverage. A new choice can still be absent from a surface, so check the intended lineup separately.

The standard already distinguishes [shared behaviour and provider scope](../../../../plugins/kit/references/frontend-engineering.md#scope-state-to-the-interaction) and [fixed presentation on a specific action](../../../../plugins/kit/references/frontend-engineering.md#separate-behaviour-from-presentation). This example helps distinguish a complete set of valid values from the choices one screen offers.

### Round 4 placement

Eric predicted moving the action ahead of the other controls. With the first pass the automatic margin would move as well, pushing later siblings on the same line toward the end. With D1 the caller moves the button and drops the margin. Eric also liked structured regions and raised an alignment option for a reusable primitive. Whether grouping helps depends on what the group should keep together when space runs out.

**Footer move in C.** The saved code makes the current selection available only inside the loaded comparison. Wrapping the footer in that same loading check would hide the close action and history during loading or failure. C lifts the comparison provider to cover the body and footer. The body displays loading, errors and retry. The saved run did not exercise the footer move.

The [provider scope example](../../../../plugins/kit/references/frontend-engineering.md#scope-state-to-the-interaction) covers a shared selection across regions. A useful additional check is whether unrelated controls stay available when the shared data fails to load.

### Round 5 shortcut ownership

**Saved evidence.** The click and shortcut both returned to the inspected frame with stable item identities. Removing the button alone left the shortcut active. Loading and failed artwork had no active shortcut. A simulated invalid crop hid the button but left the shortcut active because registration preceded validation. Normal import rejects that geometry. Moving registration into the button changed this behaviour.

**Additional check during the walkthrough.** In a small React and jsdom harness using the saved shortcut hook and keymap, one parent registration invoked the action once with zero, one or two controls. Both buttons and the shortcut saw the updated frame. Two separately bound controls invoked the action twice on one keypress even though the shortcut list showed one entry. Removing the action or unmounting the parent left the key unconsumed. Remounting restored a single call. The harness used a recording callback and did not navigate or close a real dialog.

**Dedicated component in C.** Eric suggested extracting registration. A second isolated check mounted a component that consumed the provider action and called the existing shortcut hook once. A keypress invoked it once with two buttons or no buttons. Unmounting only that component left the key unconsumed and both clicks working. Remounting used the latest selection. Removing the action or closing the harness left the key unconsumed.

The live shortcut list dropped the binding on unmount, but the static hint lookup still returned a key. If the feature can omit the binding, derive both the key hint and its accessibility attribute from the same enabled binding. The [existing check](../../../../plugins/kit/references/frontend-engineering.md#start-with-explicit-behaviour) covers removal. A second control and a check for stale hints would strengthen the example. Suppressing the shortcut on invalid input would change the saved behaviour. Keep that proposal separate from the refactor.

### Round 6 reading

The reviewer marks an earlier issue fixed and approves a checklist item in the current review. In the saved checks, the first change succeeded. When the item identifier changed, the current review recorded approval under the old identifier and its visible item kept the previous choice. The original implementation already had this problem.

**Agreed with Eric.** Resolve the current item once and let consumers follow its latest details. Eric used a Vue composable as an example. The app can display an earlier issue while a different checklist item is selected behind the dialog. The relevant item is the counterpart of that issue in the revision under review. The project assumes stable identifiers. The experiment imported a replacement with a changed identifier and no link between them.

The [existing standard](../../../../plugins/kit/references/frontend-engineering.md#sketch-the-caller) asks which consumers need the same instance. This example clarifies timing. A change before the click should reach the controls. A later selection change must leave the submitted action tied to the item the reviewer chose.

**Proposed check.** Rename an item before opening the comparison, then switch to an unrelated item while saving. Check that the display follows the current data and the accepted decision still applies to the item reviewed at click time. A stable identifier or explicit correspondence would support the first case. Whether to support renames or block an unmatched decision remains open.

### Round 7 tests

**Result.** In the [independent experiment](observe-frontend-change.md#observation), both committed suites passed when all three controls sent the first value. Checking one outgoing request per choice caught the two incorrect values. The same three checks passed on the unchanged implementation. The fault was deliberately introduced in a disposable copy.

**What each check establishes.** The rendered test used a test parent and a stubbed service. It submitted the first choice, blocked a second click while pending, preserved the previous choice after rejection and updated it after retry. A browser path read the saved verdict and item decision for that first choice. Another opened the comparison from results. A separate browser exercise submitted a second choice and then interrupted and retried the first. That exercise was outside the committed suites.

**Agreed with Eric.** Kit should generate tests for all three choices. Use a table of expected labels and outgoing values independent of the production table. Click each control and check the issue, candidate and verdict in the request. Use the real parent to check which item changes and read the service records to establish persistence. Keep the shared pending, failure and retry case.

The [interaction standard](../../../../plugins/kit/references/frontend-engineering.md#verify-the-interaction) and [web review](../../../../plugins/kit/skills/review/references/web-frontend.md#correct) gained this check in `3295a42` after the trial. The trial found a coverage gap. It cannot establish whether the later guidance closes it in a fresh build.

### Implementation note

Eric kept the named action, shared playback and save rules in C. He replaced the inline toggle wiring with explicit choices and gave the comparison a clear boundary. He accepted the alignment repair and revised the order repair.

| Edit | Initial (A) | Repaired (B) | Confirmed sketch (C) |
|---|---|---|---|
| Put the last choice first | Changing the display table has no effect. | Moving the table entry works. | Move the specific control. Retain local order and revise how the repair expresses it. |
| Move the reporting button first | The hidden margin moves too. | Move the button and drop its margin at the call site. | Keep the alignment repair. The caller can also move the button beside close if the provider reaches the footer. |
| Remove reporting entirely | Removing the button leaves the shortcut active. | Same as the first pass. | Withdraw the shared action. The button, binding and hint follow its availability. |
| Submit the second choice | The shared loop sends the selected value. The item update assumes stable identifiers. | Same path and assumption. | The specific button calls the shared action. Resolve the item once and retain its identity through the save. Check the outgoing value independently. |

### Remaining decisions

The product still needs a policy for an item that has no reliable match in the new revision. Suppressing a shortcut on invalid artwork would change existing behaviour. Neither question was settled by approving C. The project implementation, new regression tests and any further guidance changes are separate work.

## Files

- docs/features/frontend-generation/tasks/review-dialog-composition.md
- docs/features/frontend-generation/frontend-generation.md
- docs/features/frontend-generation/tasks/observe-frontend-change.md
- docs/features/frontend-generation/composition-benchmark.md
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [x] Eric sees the baseline and initial callers before the review repairs.
- [x] The implementation note records what Eric would keep, change or reject and why.
- [x] Each repair has Eric’s verdict against the same follow-up edit.
- [x] Each round distinguishes observed behaviour from proposed changes.
- [x] Each confirmed preference has a scope and a counterexample.
- [x] The record identifies any gaps in Kit’s existing guidance or tests.
- [x] Eric confirmed the combined caller and the decisions behind it in [design C](#confirmed-design-c).
