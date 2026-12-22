# What a reader should learn from a composition

Eric confirmed these decisions on 18 December 2026 after a blind read and six rounds of React examples. Use them with the [earlier dialog, editor and table decisions](../frontend-guidance/tasks/settle-composition-examples.md#discussion). The examples explain the preferences. Other designs can serve them equally well.

> Make the responsibilities of a composition apparent at the level where they are owned. Encapsulate the details that would distract from those responsibilities.

Keep the [standard’s existing principle](../../../plugins/kit/references/frontend-engineering.md) alongside this one. Encapsulate what should remain consistent. Expose what the consumer should be free to change.

## What belongs in view

Open the forwarding dialog. A reviewer should see the recipient picker, the preview and the available actions. Removing Save Draft belongs here. A wrapper called `ForwardMessageDialogActions` would force the reviewer to open another file just to learn what the dialog offers. The formatting controls can stay inside the composer.

Open the weaving workspace. A reviewer should see which stations it constructs, their order and what the workspace coordinates. Each station handles its own controls. Showing every button here would bury the lineup. A wrapper called `BoardStations` hides the lineup. Show the stations by name and let the reader jump straight to Birch.

**The test for extracting a component** is what the reader gains by opening it. Compare the decisions visible before and after the split. A single caller can justify a useful name. Keep siblings at a similar level of detail.

## Six decisions from the walkthrough

The letters below identify alternatives in the discussion. The [blind builds](composition-benchmark.md#what-we-observed) used a separate set of labels.

### 1. Pass a working instance

Eric preferred F for the initial request. The caller constructs the interaction near its presentation. A named prop exposes one cohesive dependency. The project’s button convention still applies inside the station.

```tsx
function Board() {
  const birch = useStation(Loom.Birch, Yarn.Wool)
  const ash = useStation(Loom.Ash, Yarn.Wool)
  const elm = useStation(Loom.Elm, Yarn.Linen)

  return (
    <main>
      <Station station={birch} />
      <Station station={ash} />
      <Station station={elm} />
    </main>
  )
}
```

Passing a bag of inputs makes each caller reconstruct the configuration. Spreading `{...birch}` obscures the contract. A hook that just returns these three declarations hides the lineup. Repeating all the wiring or putting a long loop in the middle of this board costs readability. Count what the reader has to reconstruct, even when the JSX is short.

### 2. Give behaviour a home

Keep domain state, derived quantities and named actions together. A hook or composable can expose `metres`, `skeins`, `add` and `order`. A second surface can sum the numbers without parsing labels or importing a view. Local presentation state can stay in its component.

A short calculation used once inside that core is fine (I). Extract it when other code needs it, or complexity makes independent testing valuable (J). A many-argument factory that only repackages values as `preview` adds a lookup (K). Keep one calculation behind the preview and outgoing order.

Use named domain identifiers in production examples. Eric accepts enums and `as const` objects. Follow project conventions. Two clear arguments can be enough. Introduce `useBirchStation` when construction becomes hard to scan, Birch gains its own behaviour, or several consumers must construct Birch consistently. Any one reason can be sufficient. Ash may keep calling `useStation` directly (O). If every setup is substantial, giving each a name can help (P). Matching one-line wrappers buy little.

Birch and Ash both use wool. Share the wool rule. Keep the freedom to change Birch independently of Ash. Specialize around the thing that varies.

### 3. Let an actual change justify parts

Move Order above the preview for Birch alone. Two short presentations with similar markup are a reasonable first edit (R). A placement flag makes the shared station responsible for knowing every layout (S). Passing the same station into every extracted child makes the dependency repetitive (T).

At the first real variation, compound parts with a scoped context are already worth considering (U). Parts let callers arrange controls. Context lets several parts use one instance. Make those decisions independently. Structural regions alone can be useful without context.

### 4. Keep the workspace readable

Eric preferred X once the layouts diverged. Keep `BirchStation` and `StandardStation` beside one another at the call site. Encapsulate both layouts when expanding only Birch interrupts the scan. Repeating every compound part or making callers learn `Station.DefaultContent` adds noise here.

### 5. Give the collection one membership rule

Adding totals and Order All changes the problem. With separate declarations and a second list like `useBoardOrders([birch, ash, elm])`, a developer can add Oak to the screen and silently omit it from the totals. Eric preferred 5L.

```tsx
function WeavingWorkspace() {
  const stations = {
    birch: useBirchStation(),
    ash: useStation(Loom.Ash, Yarn.Wool),
    elm: useStation(Loom.Elm, Yarn.Linen),
  }
  const orders = useBoardOrders(stations)

  return (
    <Workspace>
      <Toolbar>
        <OrderAllButton orders={orders} />
      </Toolbar>
      <Board>
        <BirchStation station={stations.birch} />
        <StandardStation station={stations.ash} />
        <StandardStation station={stations.elm} />
      </Board>
      <Footer>
        <OrderTotals orders={orders} />
      </Footer>
    </Workspace>
  )
}
```

The collection holds functioning instances. Order All and totals derive membership from the same collection. JSX shows placement. Adding a member automatically includes it in those operations. This still allows a registered station to be left out of the layout. Check both. A uniform collection can justify a short loop. Avoid a second table of renderers, presentation switches or extra layers just to remove repeated JSX.

Keep conditional placement visible to the caller, for example `{showElm ? <StandardStation station={stations.elm} /> : null}`. Whether a hidden member participates is a product decision. Letting children register themselves on mount (5M) silently ties membership to visibility and makes data flow harder to trace.

### 6. Specialize construction and distribution separately

Birch now needs calibration. The specialized hook assembles the behaviour. Its order action must enforce eligibility even when called from Order All outside the visual provider. A disabled button alone cannot protect both paths.

If the controls belong together, show one meaningful calibration component. If callers place status and recalibration separately, give them parts. A feature already using context should have a predictable way to reach the same capability. Pick names by ownership.

| Owner | Example | What stays local |
|---|---|---|
| Every station | `Station.Calibration` | The shared station interface supplies it. |
| Birch alone | `Birch.Calibration` | Ordinary stations need no calibration fields or flags. |
| Several kinds of equipment | `Calibration.Status` and `Calibration.Recalibrate` | The reusable interaction owns its parts. |

Eric liked 6D when repeated provider wiring obscured the presentation. Here is one possible split if Birch alone needs calibration.

```tsx
function BirchStation({ station }: BirchStationProps) {
  return (
    <BirchStationProvider station={station}>
      <Station.Order />
      <Station.Preview />
      <Birch.Calibration />
      <Station.Add />
    </BirchStationProvider>
  )
}
```

The provider supplies the existing station and its calibration to descendants. Creating a second station there would separate the individual action from the board’s instance. One simple control may need no additional provider.

## Fixed choices are placed, not looped

On 21 December 2026 Eric read the two dialog arms blind and liked neither. He called Q slightly better. In both he objected to the loop over the choices, the number of props on each toggle and the noise of the toggle itself. Q was the arm with Kit.

The snapshot Q read allowed a loop when a surface always offers every choice, which that dialog does. The [standard](../../../plugins/kit/references/frontend-engineering.md#let-each-file-explain-its-own-decisions) no longer makes that exception. The caller places each choice by name and one specific button owns the repeated wiring. This replaces the loop recorded as a valid alternative in [round 3](tasks/review-dialog-composition.md#decision-record). Records from data still use a loop.

One verdict on one dialog prompted this change. The next refactor will show whether it transfers.

## Rows are written where they are listed

On 22 December 2026 Eric read Codex's sketch for the Review App dashboard. Eric wrote: "too many props on the `Headline`, looks like the Resume might be borderline too. the "rows" are a lot of encapsulation and I don't think it's a great design typically to isolate a row like that".

`Headline` took three values only to print them. `Resume` took a saved review and its action separately. Each row was one component around its whole contents. Offered the rows written out in one 218-line page, or in a section file of their own with the controls left in the page, Eric chose the section. So the cut goes by region of the screen.

The later rounds below revised one part of this. The filters now live inside the section, because they no longer sit in the page.

## A page lists its regions

The same day Eric stopped the next dashboard sketch before the build and asked to rethink it from the earlier Codex sessions. Four versions followed.

| Version | Eric's words | What it ruled out |
|---|---|---|
| A provider around some sections, props for the others | "I'm not entirely convinced" | Two ways of sharing on one page. Eric had called the same mix "inconsistent" on the weaving board (5G). |
| Every section takes its own prepared value | "all this pre-prepped data and I don't like this level of wiring to get these components functional" | A hook that prepares data per section |
| Sections all take the records | "is it not a smell if we're passing the same prop to every component?" | The same prop repeated across a page |
| Everything written in one 224-line page | "still far too large, it seems to me we could better organize it futher" | Visibility as a reason for a long page |

Eric then approved a 37-line page. It lists the regions, each in its own file with its rows written out. One provider covers the whole page, because the regions share the filters, the opening action and its single error and Retry. Conditions stay inline in the page.

This is close to 5M, which Eric found "very clear to read" but hard to trace through many layers. Here there is one layer and one provider.

## How far to split

On 21 December 2026 Eric rejected two refactor shapes for prop explosion and drilling. He then called a sketch with a provider that took nothing and a separate part for every button much better, but at the extreme end of compound components. His earlier Codex sessions explain the balance. These reasons were missing from this record.

- **Props.** On passing setup values he said it "leans too heavily on props, something I dislike and doesn't scale". Loose option objects "lead to horrible consistency problems". Repeating the instance on each part is "a bad pattern".
- **Abstracting early.** He starts explicit and refactors when the next consumer needs it, to avoid "over-abstracting early for little gain and adding an extra click to see what's happening".
- **Providers that take nothing.** He found the self-registering version (5M) "very clear to read". Its drawback is that with more layers "it gets difficult to track where data has come from". He prefers an inline condition to a part that hides itself.
- **Thin parts.** A component that only wraps a heading "doesn't provide much benefit".
- **Extra providers.** He would avoid "another wrapper provider for a subset" and look to the existing one first.
- **One prop for a choice.** Offered a separate button per verdict or one button that takes the verdict, he chose the single button.

He also said his own answers vary and that no option for the collection was fully satisfying. Treat the [standard's version](../../../plugins/kit/references/frontend-engineering.md#decide-how-far-to-split) as a default to test on real refactors.

## How to apply these decisions

Replace the draft’s seven first-match questions with independent decisions. Ask what the caller owns, what must stay consistent, which parts vary, who needs the same instance and where the next edit should land. A change may answer several questions. There is no required progression to a provider.

Keep safety and scope together. Handle rejected promises, protect writes whose contract forbids duplicates, and keep late responses from overwriting current state. Respect an explicit request for one submission per click. Avoid introducing status panels, counters, restrictions or response tracking without a user need, project convention or concrete failure they address.

Use the [benchmark plan](composition-benchmark.md) to check these judgments against actual edits. The names, hooks, JSX and number of files above carry no points.

## Shared parts speak interface language

On 22 December 2026 Eric read a design for the Review App's Results page. Two rounds changed it.

First, the page called a hook, then passed the result to its own provider. Eric wrote: "it's the whole hierarchy that's confusing me". The sketch had also left out the provider file. Eric called the issue list "still super noisy" and asked "to consolidate random styles into brand specific variants instead of all these one-off classes creating inline ternareis". Eric had seen `state` kept apart from `actions` in other providers and wanted it considered.

The next version gave the route's inputs to the provider, left the page without props, grouped the context value as `{ state, actions }` and moved repeated classes into shared components. Its shared badge had `pass` and `flag` variants, and an `IssueStatusBadge` chose between them. Eric wrote:

> a status badge should not necessarily be aware of specific app related states, for example, "pass" and "flag" are not app agnostic, instead prefer something like "success" state and "error" state or something along those lines. where `IssueStatusBadge` comes in would be a translation layer from what a "pass" maps to but at that point, it might be irrelevant and solved by a simple util that maps an issue status into a generic UI status.

Eric also asked for "these are the kinds of rules and thinking I want the kit to consider with suggestions", and called the design "so much better".

- **Generic variants.** The shared badge and bar now use `success`, `warning` and `neutral`. In this app a flag asks for a second look, so it maps to `warning`.
- **Mapping function.** `issueStatusVariant` replaced the wrapper component.
- **Wrapper that stays.** The dashboard's `QuestionStatusBadge` reads shared records and chooses the wording, so it does more than translate.
- **State and actions.** This is an option in the kit, not a rule. Eric has not settled on it.

The kit now asks its own [boundary questions](../../../plugins/kit/references/frontend-engineering.md#suggest-the-better-boundary) when it proposes or reviews a design. No proposal has tested them yet.
