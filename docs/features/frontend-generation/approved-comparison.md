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
