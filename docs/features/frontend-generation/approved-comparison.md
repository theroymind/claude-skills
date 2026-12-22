# Approved balance between props and parts

Eric approved this caller on 21 December 2026 with "now we're cookin'. that's beautiful". It is the reference for [how far to split](composition-decisions.md#how-far-to-split). Keep it out of any prompt, rule or skill while a blind redo of the same component is pending.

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
