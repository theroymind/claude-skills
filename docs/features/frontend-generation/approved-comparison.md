# Approved balance between props and parts

Eric approved this caller on 21 December 2026 with "now we're cookin'. that's beautiful". It is the reference for [how far to split](composition-decisions.md#how-far-to-split).

```tsx
export function ReviewComparison({ review }: ReviewComparisonProps) {
  const comparison = useReviewComparison(review)

  return (
    <Comparison.Provider comparison={comparison}>
      <Comparison.Shortcuts />

      <Comparison.Stage>
        <Comparison.Artwork />

        <Comparison.Toolbar>
          <BackdropToggle />
          {comparison.isMotion && <OnionSkinToggle />}
        </Comparison.Toolbar>

        {comparison.hasFrames && (
          <Comparison.Transport>
            <Comparison.Playback />
            <FlagFrameToggle />
          </Comparison.Transport>
        )}
      </Comparison.Stage>

      <DirectionGrid />
    </Comparison.Provider>
  )
}
```

Eric rejected three earlier versions.

| Version | Why it failed |
|---|---|
| Provider fed by seven props, with flag data split across four components | Prop explosion and drilling |
| Controller hook with all inputs kept and wired to each region | Prop explosion |
| Provider that took nothing, with a part for every playback button | Much better, but at the extreme end of compound components |

Codex has since [built it](#first-build).

## Blind redo by Codex

Codex repeated the refactor proposal at kit `ff6066d` with the original brief. Its log shows no read of this file, the first proposal or earlier sessions.

- **Matched.** One `review` instance is the only input beside the key. A hook builds the comparison, a provider takes it by name and optional parts have visible conditions. Codex rejected its own prop-heavy and config-object options.
- **Differed.** The stage built its own toolbar and transport, so the caller showed neither the flag nor the onion skin control. Moving the flag control took edits in two files. The approved caller needs one.
- **Skipped.** The sketches were outlines. The brief said to write no code, which may be why the instruction to sketch in code was missed.

The standard, `ui`, the React rule and `refactor` now say that a frame takes the surface's controls as children. `refactor` also says a sketch is part of the proposal. One run on one component cannot show whether this carries over.

## First build

Codex built the approved caller at kit `575bd32`, in four tasks on pixel-art-trainer's `refactor/review-comparison` branch. The first version is `d0d312a`.

- **Held.** The caller matches the sketch line for line. Moving the flag control changed one file. Seven screenshots match the old screen pixel for pixel. Of eleven requested breaks, the tests caught every one that changed behaviour.
- **Repacked props.** The caller above builds `review` as an inline object of 15 fields. The old component took 19 props. The plan told Codex to leave that file alone, so the plan shares the blame.
- **Misleading name.** `isMotion` came from the sketch, but the code reads which keyboard shortcuts apply.

The kit's review ran without hints. It found a real test gap and an action exposed for no reason. It missed the repacked props and the name. Its log does not say why. One likely cause is the rule that drops findings against recorded decisions, because the feature doc recorded both.

The standard, `ui`, the React rule and `refactor` now say that the owner of the state builds the instance. The review checks how each instance is built. It treats an approved sketch as settling parts and order only. The next refactor tests whether these changes work.

## Claude's turn

Claude refactored the review screen that supplies `review`, at kit `00c0da8`, with an ordinary brief.

- **Proposal.** The diagnosis and the split into five hooks were sound. The 15-field object had only moved into a helper function, and one hook still took nine arguments. Two sentences of ordinary pushback fixed both. Eric approved the result.
- **First build.** The caller and six hook signatures match what Eric approved. The component went from about 330 lines to 89, while source overall grew by 106. Two trial edits touched the files the plan predicted. Seven screenshots match pixel for pixel.
- **Behaviour.** The review found one regression. A note saved on one question ended the wait and moved the page on after the reader had opened another. Of 24 planted breakages the tests missed five, three of which the old tests missed too.

The kit now covers helpers and long hook argument lists, follow-ups of late saves, and actions that no test would miss. No build has used these additions.

## Verify fix dialog

Claude refactored the dialog behind [design C](tasks/review-dialog-composition.md#confirmed-design-c) at kit `cfbb930`, starting from an ordinary brief. Its log shows no read of earlier dialog material. The fixed-choice rule came from this dialog, so following it here shows little.

- **Proposal.** Hooks took two arguments and each verdict was placed by name without being asked. It still kept the comparison provider inside the loaded artwork, tied the keys to the verdict bar, forwarded an action through an owner that did not need it and let two hooks hold the same state. One round of pushback was sent to correct these.
- **First build.** It matched the sketch. All 22 screenshots are identical. Tests caught 47 of 48 planted breakages, against 19 of 24 in Claude's previous build. The two sets of breakages differ.
- **Edits.** Moving the reporting button changed one file. Dropping a verdict changed two, because the keys have their own component.
- **Review.** It found no bugs in the new code and three test gaps.

The rules on argument lists and silent actions were followed. Provider scope and single ownership still took pushback. The kit already covers scope, so no rule was added after one case. Watch for it in the next proposal.

## Two verdict fixes by Codex

Codex fixed two older bugs in saving verdicts at kit `cfbb930`. They are bug fixes, so they say little about composition.

- **Followed.** No long hook argument lists or gathering helpers. A late save left the open question alone, though no test checks it.
- **Partly followed.** Closing a dialog on an error had no test, which hid a bug that kept the reviewer on the page. Approval was decided from the copy on screen while the service had a newer one.
- **Reviews.** The first version missed three cases. A second review found the last one, where two dialogs could be open at once and one key answered both.

The test for silent actions was only in the long standard. `ui` and the React rule now state it, along with reading the latest values after a wait. Codex has not used either line.

## Dashboard

Codex rebuilt the Review App dashboard at kit `4683e89`, from the caller sketch Eric approved on 22 December 2026. The sketch came from Claude, after [several rejected versions](composition-decisions.md#a-page-lists-its-regions) by both tools. This shows Codex building an approved shape. It does not show either tool proposing one.

- **First build.** The page matches the sketch and went from 173 lines to 37. Source overall grew from 604 lines to 635. No region gained an extra prop.
- **Behaviour.** All 42 before-and-after screenshots and the keys match. Tests caught 27 of 35 planted breakages. Seven of the eight misses have tests now. The "Ready to verify" badge has none.
- **Edits.** Moving a badge in a question row changed one file. Moving Next review beside Resume changed two.
- **Review.** One review found no bugs.

The proposals were the weak part. Codex's first one had too many props on a heading, isolated each row and gave a provider to part of the page. Claude's went from data prepared per section to one 224-line page. The rule on [pages of regions](../../../plugins/kit/references/frontend-engineering.md#list-a-pages-regions) came from this work, so no build has tested it.
