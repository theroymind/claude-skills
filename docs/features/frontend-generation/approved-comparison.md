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

He rejected three earlier versions.

| Version | Why it failed |
|---|---|
| Provider fed by seven props, with flag data split across four components | Prop explosion and drilling |
| Controller hook with all inputs kept and wired to each region | Prop explosion |
| Provider that took nothing, with a part for every playback button | Much better, but at the extreme end of compound components |

It is a sketch. No build has tested it.

## Blind redo by Codex

Codex repeated the refactor proposal at kit `ff6066d` with the original brief. Its log shows no read of this file, the first proposal or earlier sessions.

- **Matched.** One `review` instance is the only input beside the key. A hook builds the comparison, a provider takes it by name and optional parts have visible conditions. Codex rejected its own prop-heavy and config-object options.
- **Differed.** The stage built its own toolbar and transport, so the caller showed neither the flag nor the onion skin control. Moving the flag control took edits in two files. The approved caller needs one.
- **Skipped.** The sketches were outlines. The brief said to write no code, which may be why the instruction to sketch in code was missed.

The standard, `ui`, the React rule and `refactor` now say that a frame takes the surface's controls as children. `refactor` also says a sketch is part of the proposal. One run on one component cannot show whether this carries over.
