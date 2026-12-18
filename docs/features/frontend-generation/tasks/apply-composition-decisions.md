---
type: task
status: completed
feature: frontend-generation
scope: medium
review: pending
depends_on: [pair-vue-transfer-case]
summary: "Align generation and review on what the caller owns and when an abstraction helps the reader."
created_at: 2026-12-18T22:12:14Z
updated_at: 2026-12-18T22:26:39Z
---

# Apply the composition decisions

## Description

Use the [six decisions](../composition-decisions.md) to revise the shared standard, replacing the first-match growth path if the draft is present. Teach each choice once and keep framework details in language rules. Walk the same edits through Build, UI and Review because they can give conflicting advice.

## Files

- plugins/kit/references/frontend-engineering.md
- plugins/kit/skills/ui/SKILL.md
- plugins/kit/skills/build/SKILL.md
- plugins/kit/skills/review/SKILL.md
- plugins/kit/skills/review/references/composed.md
- plugins/kit/skills/review/references/correct.md
- plugins/kit/skills/review/references/web-frontend.md
- plugins/kit/rules/tsx.md
- plugins/kit/rules/ts.md

## Acceptance criteria

- [x] The standard explains which decisions belong to a caller using a useful extraction and a counterexample.
- [x] Independent choices replace the mandatory hook, pure function and first-match rules in the draft.
- [x] Generation and review preserve the [earlier decisions](../../frontend-guidance/tasks/settle-composition-examples.md#discussion) and agree on the new walkthrough.
- [x] A repeatable write keeps its contract without inventing status UI or dropping failure handling.
- [x] A walkthrough distinguishes shared eligibility from provider wiring and collection membership from presentation.
- [x] Local links, copied React rule guidance and [rule selection checks](../../../../plugins/kit/evals/sources/rule-selection/README.md) pass.
- [x] Record the guidance commit before designing the unfamiliar case.

## Verification

Starting at `7af97f1` with the three local draft edits, I walked Build’s Simplify and Rules through UI, React and TypeScript. I then checked the same proposed edits against Review’s Correct, Modular, Composed, Web frontend and Fix parts. These are manual readings of this checkout. They establish neither agent compliance nor an independent review. Find the guidance checkpoint with `git show ':/Ticket: apply-composition-decisions'`.

| Change | What generation shows | Repair to accept or decline |
|---|---|---|
| Remove Save Draft, add formatting | The dialog shows its explicit footer and actions. The single-use composer hides formatting detail. | Preserve both boundaries. An actions wrapper or named slot hides a dialog decision, even for a fixed layout. |
| Move Close, allow moderator edits | The panel delegates Close. Message editing owns eligibility. | Keep the panel’s close prop. Solve the role change at editing regardless of forwarding distance. |
| Reorder a column, edit a title | Headings and plain cells stay together. Title editing groups focus, validation and Escape. | Decline a size-driven split. Respect project file placement. |
| Move Save, add a shortcut, then a second editor | A button and shortcut can call one local guarded action. Independent parts may share the nearest draft per editor. | Try the pending shortcut and a second editor. Keep invalid and duplicate single submissions out. Layout alone needs no provider. |
| Construct three stations, change a yarn rule | Show the lineup. A named instance exposes quantities and actions. One calculation can serve preview and order. | Check both wool callers and unchanged linen. Keep a small calculation inline or extract for sharing or testing. Avoid mandatory hooks, matching wrappers and formatted numbers as inputs. |
| Move only Birch’s Order | Birch and the ordinary layout can sit side by side. | Two short layouts can earn their place. Evaluate rearrangeable parts separately from context. A layout mode would make the ordinary station track Birch. |
| Add totals and a fourth station | Derive totals and bulk orders from one collection. Show placement separately. | Check the new member in display, totals and requests. Mounting alone cannot define hidden membership. |
| Require Birch calibration and expose it twice | Birch’s action enforces eligibility. Individual and bulk callers use it. A provider can distribute that instance. | Reject a button-only guard, separate instance or shared calibration flag. Keep simple controls together until placements diverge. |
| Send one order per click | Two clicks during one pending request still send two orders. Handle rejection and unsuccessful responses. | Decline an automatic lock, counter or status panel. Check a concrete stale-response risk before adding tracking. Keep required project button labels and domain identifiers. |

`node plugins/kit/evals/sources/rule-selection/check.mjs` passed with Node 26.15.1 and Oxlint 1.98.0. Both entry points retained the project override and both planted lint errors directly, through the wrapper and with the scan unavailable. The [selection walkthrough](../../../../plugins/kit/evals/sources/rule-selection/README.md#walkthroughs) still separates path candidates from React evidence. Checked 88 local links and 42 incoming fragments across the nine guidance files. Copied the React rule into a disposable project and followed its `kit:ui` instruction to resolve all 13 standard links from kit. `git diff --check` passed.
