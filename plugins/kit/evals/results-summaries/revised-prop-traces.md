# Revised prop traces

**Use the standalone command when a changed component forwards a decision. Keep routine build and review integration pending.** The four-row ThreadPanel index now shows both the unchanged edit check and the delegated button. A full run still asks the reader to triage dozens of groups. There is no evidence yet about everyday diffs in an independent project, or how often the result changes a review.

## Read the panel first

From the repository root use the [setup below](#reproduce). Pass changed TSX paths relative to the project config. Start with one intermediary.

```sh
node plugins/kit/scripts/trace-props.mjs --review "$scratch/after/tsconfig.json" src/thread/ThreadPanel.tsx
```

The first nine lines of the reworked panel report are enough to locate the two decisions. “Confirmed” refers to a syntactic use. The 21 project notices remain available in JSON.

```text
Coverage incomplete (21 project diagnostics)
Paths 4 · Groups 4 · Source evidence only. Guards do not prove reachability.
Omit --review for JSON with every path, site, binding and diagnostic.

Consumers (one sample use each)
ThreadConversation.root · confirmed · ThreadConversation.tsx:21 root.text
IconButton.onClick · confirmed · IconButton.tsx:11 button.onClick
ThreadComposer.channel · confirmed · ThreadComposer.tsx:16 Composer.MentionSuggestions.channelId +2
MessageList.currentUserId · confirmed · MessageList.tsx:29 message.authorId === currentUserId
```

| Consumer in the index | What the details explain | Review consequence |
|---|---|---|
| ThreadConversation.root at [line 21](../sources/composer/after/src/thread/ThreadConversation.tsx#L21) | The panel already uses the root timestamp to load and key replies. Its child renders the root text. | Preserve the local reads. |
| IconButton.onClick at [line 11](../sources/composer/after/src/ui/IconButton.tsx#L11) | ChannelView:28 clears threadRoot. ThreadPanel:13 delegates to ThreadConversation:19, which wires the labelled Close button. Rest carries onClick to the native button. | Keep onClose. Moving the control leaves the panel contract intact. |
| ThreadComposer.channel at [line 16](../sources/composer/after/src/thread/ThreadComposer.tsx#L16) | The panel reads channel.id. Conversation displays channel.name. The composer uses the channel for suggestions and the broadcast option. | Inspect each local use. The tracer cannot follow the entire compound control. |
| MessageList.currentUserId at [line 29](../sources/composer/after/src/message/MessageList.tsx#L29) | OpenChannel:20 → ChannelView:28 → ThreadPanel:13 → ThreadConversation:27. Neither thread intermediary needs the ID locally. The list tests `message.authorId === currentUserId` before Edit. | If moderators gain editing rights, keep eligibility with editing. Review the separate editLast read in ChannelConversation before moving anything. |

The [frontend standard](../../references/frontend-engineering.md#judge-forwarding-by-responsibility) supplies those judgments. The tracer reports source reads and branch evidence. Neither the UI condition nor the path establishes server authorization. Calibrated lint stayed at 66 / 0. The [original comparison](composer-prop-traces.md#what-the-reviewer-gains) explains why the unchanged condition is useful beyond the diff.

<details>
<summary>Compare the two routes exactly as printed</summary>

```text
IconButton.onClick (confirmed transfer)
  IconButton.onClick confirmed @ src/ui/IconButton.tsx:11:85 button.onClick {...rest}
  1 × ThreadPanel.onClose → ThreadConversation.onClose → IconButton.onClick
    ChannelView @ src/channel/ChannelView.tsx:28:88 onClose={() => setThreadRoot(null)} [truthy threadRoot @ src/channel/ChannelView.tsx:27:8]
    ThreadPanel @ src/thread/ThreadPanel.tsx:13:105 onClose={onClose}
    ThreadConversation @ src/thread/ThreadConversation.tsx:19:60 icon="close" aria-label="Close thread" onClick={onClose}

MessageList.currentUserId (confirmed transfer)
  MessageList.currentUserId confirmed @ src/message/MessageList.tsx:29:39 message.authorId === currentUserId [falsy message.id === editingId @ src/message/MessageList.tsx:21:12]
  1 × ChannelView.currentUserId → ThreadPanel.currentUserId → ThreadConversation.currentUserId → MessageList.currentUserId
    OpenChannel @ src/app/OpenChannel.tsx:20:80 currentUserId={currentUser.id}
    ChannelView @ src/channel/ChannelView.tsx:28:58 currentUserId={currentUserId} [truthy threadRoot @ src/channel/ChannelView.tsx:27:8]
    ThreadPanel @ src/thread/ThreadPanel.tsx:13:75 currentUserId={currentUserId}
    ThreadConversation @ src/thread/ThreadConversation.tsx:27:11 currentUserId={currentUserId} editingId={editing.editingId} [truthy state.status === 'loaded' @ src/thread/ThreadConversation.tsx:24:8]
```

</details>

## Two mute sites, one guarded action

Run the same command with `"$scratch/before/tsconfig.json" src/sidebar/Sidebar.tsx`. Follow App:43 → Workspace:48 → [Sidebar:33 and :44](../sources/composer/before/src/sidebar/Sidebar.tsx#L33) → [ChannelList:33](../sources/composer/before/src/sidebar/ChannelList.tsx#L31) → [ChannelListItem:29](../sources/composer/before/src/sidebar/ChannelListItem.tsx#L24). One group retains both sites. The DM call supplies `isDmList`, forwarded as `isDm={isDmList}`. The handler sits inside `!isCollapsed && !isDm`. The DM branch therefore lacks this button. Counting two clickable actions would still be a false positive. This conclusion requires reading those facts together.

<details>
<summary>Inspect both render sites and the guard in one group</summary>

```text
ChannelListItem.onToggleMute (confirmed transfer)
  ChannelListItem.onToggleMute confirmed @ src/sidebar/ChannelListItem.tsx:29:26 IconButton.onClick onToggleMute(channel.id) [truthy !isCollapsed && !isDm @ src/sidebar/ChannelListItem.tsx:24:8]
  2 × Workspace.onToggleMute → Sidebar.onToggleMute → ChannelList.onToggleMute → ChannelListItem.onToggleMute
    App @ src/app/App.tsx:43:7 onToggleMute={toggleMute}
    Workspace @ src/app/Workspace.tsx:48:11 onToggleMute={onToggleMute}
    Sidebar @ src/sidebar/Sidebar.tsx:33:9 title="Channels" onToggleMute={onToggleMute}
    ChannelList @ src/sidebar/ChannelList.tsx:33:13 isCollapsed={isCollapsed} isDm={isDmList} onToggleMute={onToggleMute}
  Another path differs at
    Sidebar @ src/sidebar/Sidebar.tsx:44:9 title="Direct messages" isDmList onToggleMute={onToggleMute}
```

</details>

After the rewrite there are zero onToggleMute routes. The [store action](../sources/composer/after/src/sidebar/MuteButton.tsx#L9) still exists. The tracer can locate uses of channel in MuteButton. Following store selection, context and updates requires source inspection. The diff is more useful here.

## Coverage and cost against 6b969b1

Final tracer at `af1953e`. The tables use the original and reworked composer trees throughout. “Unknown” means at least one unresolved step. “Possible” means a qualified transfer or read anywhere on a retained path. An unresolved path may also contain a possible transfer. “Incomplete” counts distinct project and traversal notices, including unrelated project limitations when filtering.

| Tree and selection | Paths old → new | Groups → index rows | Unknown old → new | Possible new | Incomplete old → new |
|---|---:|---:|---:|---:|---:|
| Original full | 92 → 77 | 57 → 49 | 39 → 16 | 4 | 20 → 21 |
| Original ThreadPanel | 5 → 5 | 5 → 5 | 2 → 1 | 0 | 14 → 9 |
| Original Sidebar | 18 → 18 | 12 → 12 | 1 → 0 | 1 | 13 → 8 |
| Reworked full | 87 → 49 | 32 → 22 | 49 → 1 | 1 | 31 → 22 |
| Reworked ThreadPanel | 4 → 4 | 4 → 4 | 1 → 0 | 0 | 25 → 21 |
| Reworked Sidebar | 3 → 1 | 1 → 1 | 2 → 0 | 0 | 26 → 21 |

**Account for what disappeared.** Every multi-hop baseline sequence survived all six comparisons. Of the original 39 unknown paths, 24 direct one-step reports dropped out, eight retained paths gained reads and seven stayed unknown. The revision exposed nine more unresolved transfers into ComposerInner through a spread, bringing the total to 16. On the reworked tree, 38 of 49 were direct one-step reports, ten retained paths gained reads and CurrentUserContext.value remains unresolved. A reduction in unknowns from suppressing direct wiring is a reduction in review noise. Credit only the eight and ten new reads to better resolution of previously unknown routes.

**Count the reading.** Sixteen reworked IconButton.icon → Icon.name paths form one group. The three routes to the same author comparison share an index entry but retain separate details. The detailed JSON grows because it includes caller arguments, bindings, local uses, excerpts and guards. The full original review is still about 40 KB. Use the file filter. A second run of the documented commands in fresh copies reproduced all six review outputs and all twelve JSON results after removing the absolute config path.

| Selection | Lines old JSON / review / new JSON | Bytes old JSON / review / new JSON | Median ms old JSON / review / new JSON |
|---|---:|---:|---:|
| Original full | 1,644 / 490 / 5,859 | 40,568 / 40,099 / 149,086 | 326 / 329 / 329 |
| Original ThreadPanel | 160 / 52 / 662 | 4,799 / 3,939 / 17,205 | 327 / 330 / 327 |
| Original Sidebar | 513 / 136 / 1,671 | 12,963 / 9,979 / 41,749 | 326 / 330 / 328 |
| Reworked full | 1,448 / 295 / 4,059 | 36,994 / 23,017 / 101,161 | 326 / 322 / 326 |
| Reworked ThreadPanel | 238 / 51 / 702 | 8,311 / 4,118 / 19,786 | 321 / 324 / 323 |
| Reworked Sidebar | 165 / 14 / 222 | 6,366 / 542 / 7,462 | 324 / 326 / 324 |

Fresh Node 26.15.1 processes, macOS arm64, TypeScript 5.9.3. Three sequential runs of each variant per selection, rotating which ran first. The wall times include startup and output capture with a shared filesystem cache. For example, reworked ThreadPanel took 330 / 321 / 321 ms for the old command and 323 / 324 / 324 ms in review mode. All repeated outputs matched byte for byte within each variant. JSON includes the absolute config path so byte counts depend on the scratch path. The setup used one temporary install of pinned packages above both copies. Installation, human reading time and CI cost are outside the timings. An additional shell timing took about five seconds for **both** versions. The local Node launcher alone took 5.71 s for `node --version`. The resolved executable took 11 ms for the version check and 323 / 321 ms for the old JSON / revised full review on the reworked tree, with identical output to the measured runs. Resolve Node once for the comparison. Small median differences are inconclusive.

## What the measurements count

The comparison uses exactly `6b969b1` and the same two source trees. It compares a path by the ordered prop names and JSX coordinates. A group can share the same sequence of resolved inputs across several calls. The index samples one use per resolved consumer and certainty level. A use in a JSX argument can be confirmed in source even if the receiving wrapper is unsupported. Look at the coverage notices before treating it as a final destination.

- **Ten source routes.** Two before-only mute calls, one Close per tree and three ID routes per tree. No false joins or missing routes in this sample. Both Close handlers used to stop at IconButton. The revision locates both native attributes. Both mute sites now have guard evidence. The six ID paths share one eligibility rule.
- **Independent controls below.** Of six expected confirmed or possible consumer routes (three checkout, two quiz and one conditional job), the baseline locates the two quiz routes. The revision locates five, including the possible override. Both miss the dynamic job link and report incomplete coverage. Neither joins the shadowed select with the supplied callback. The revision does not attribute the cancel handler to approve. The sample is too small to estimate precision.
- **Coverage limits.** Each version analyzes 23 / 72 TSX files and lists 7 / 18 other sources as ignored. No explicit excludes or truncation in either composer. An unresolved import, unsupported wrapper or other diagnostic can remain when a filtered result has zero unknown endpoints. In a separate clean control, Direct.tsx yields zero paths and zero incomplete notices. The tracer does not inspect Vue templates, execute callbacks or replace the project compiler.

**Counterexamples found during review.** Explicit JSX children, reassigned rest fields, mutations through aliases and replaced inline callbacks produced false confirmations before repair. The [regression tests](../../scripts/trace-props.test.mjs) check those cases along with two simultaneous override sites, repeated guard expressions at different columns and an unrelated expanding spread. The original repros now suppress displaced targets, preserve local references or qualify possible reads. A defaulted parameter is treated as possible even for a concrete caller. Mutations through arbitrary calls can still be missed.

## Decision for Eric

| Choice | Evidence for it | Cost or risk |
|---|---|---|
| **Keep standalone and target a changed intermediary** | Four rows expose a legitimate delegation and an unrelated eligibility rule. The unchanged consumer saves a source search. | A reviewer has to select the config and files. |
| Add an advisory step in review | A changed-file filter can retain both ends of a route. | A large change can approach the full report. Missing imports, wrappers and spreads can give an incomplete result. The command has no baseline of introduced routes. |
| Add it to every build or make it blocking | A build author could see downstream decisions while changing the API. | No reliable violation follows from a route alone. The TypeScript project must load on each run. There is no evidence of net time saved during builds. |
| Retire it | Removes the cost of maintaining the analyzer. | Loses a reproducible way to locate the use outside the diff and distinguish repeated render sites. |

**Recommendation.** Keep the first option. Before revisiting routine review, compare review with and without the filtered view on independent TSX diffs. Record whether the first screen identified a decision absent from the diff, any misleading associations, time to find the edit and whether a reviewer changed their conclusion. Keep project lint, typecheck and behaviour tests independent. No routine invocation has been added.

## Reproduce

From the repository root, prepare `kit`, `scratch` and copies of both trees with the [pinned comparison setup](../../../../docs/features/frontend-diagnostics/comparison.md#reproduce-the-composer-measurements). No Git worktree or model evaluation is needed. Run the current command from the checkout. Only the old standalone script needs extracting.

```bash
export PATH="$scratch/node_modules/.bin:$PATH"
git show 6b969b1:plugins/kit/scripts/trace-props.mjs > "$scratch/old.mjs"
tool="$kit/scripts/trace-props.mjs"
runtime=$(node -p 'process.execPath')
export PATH="$(dirname "$runtime"):$PATH"
node --test "$kit/scripts/trace-props.test.mjs"
cp -R "$kit/evals/sources/prop-tracing" "$scratch/"
tsc --noEmit -p "$scratch/prop-tracing"
node "$tool" --review "$scratch/prop-tracing/tsconfig.json" Direct.tsx
node "$tool" --review "$scratch/after/tsconfig.json" src/thread/ThreadPanel.tsx
node "$tool" --review "$scratch/before/tsconfig.json" src/sidebar/Sidebar.tsx

measure_trace() {
  local label=$1 run=$2
  shift 2
  time "$runtime" "$@" > "$scratch/$label.$run" || return 1
  cmp "$scratch/$label.1" "$scratch/$label.$run" || return 1
  if [ "$run" = 3 ]; then wc -lc "$scratch/$label.1"; fi
}
for tree in before after; do
  config="$scratch/$tree/tsconfig.json"
  tsc --noEmit -p "$config"
  for focus in full panel side; do
    files=()
    case "$focus" in
      panel) files=(src/thread/ThreadPanel.tsx) ;;
      side) files=(src/sidebar/Sidebar.tsx) ;;
    esac
    label="$tree.$focus"
    modes=(old view new)
    for run in 1 2 3; do
      for offset in 0 1 2; do
        mode=${modes[$(((run - 1 + offset) % 3))]}
        case "$mode" in
          old) args=("$scratch/old.mjs") ;;
          view) args=("$tool" --review) ;;
          new) args=("$tool") ;;
        esac
        measure_trace "$mode.$label" "$run" "${args[@]}" "$config" "${files[@]}" || exit 1
      done
    done
    jq '[.analyzed,.ignored,.incomplete,.paths,
      [.paths[]|select(any(.[]; .unknown))],
      [.paths[]|select(any(.[]; .possible or .possibleReads))]] | map(length)' \
      "$scratch/old.$label.1" "$scratch/new.$label.1"
  done
done
```

The JSON counts list analyzed files, ignored files, incomplete notices, paths, paths with unknown destinations and paths with possible transfers or reads. These last two categories can overlap. For the original sample, compare ordered `[at, column, to]` values for paths containing `Workspace.onToggleMute`, `ThreadPanel.onClose` or `MessageList.currentUserId`. Verify the final uses against the [source locations](composer-prop-traces.md#what-the-reviewer-gains).

## Independent controls

These four small TSX cases were written separately from the implementors’ test fixtures. Save each block in the same temporary folder under `$scratch`, copy the [fixture tsconfig](../sources/prop-tracing/tsconfig.json) and typecheck with `tsc --noEmit -p "$scratch/held"`. Run each version from the checkout with `"$scratch/held/tsconfig.json"`. The declarations supply types only. Nothing executes the JSX.

**Checkout.tsx** changes the order of a known handler, an opaque bag and a replacement. Follow only the value from Receipt.approve through Control to the button. Count two definite transfers, one possible transfer and one overwritten input.

```tsx
declare const pay: () => void, cancel: () => void, extras: {onClick?: () => void};
function Checkout() { return <Receipt approve={pay}/> }
function Receipt({approve: go}: {approve: () => void}) {
  const attrs = {onClick: go};
  return <>
    <Control {...attrs} />
    <Control {...attrs} {...extras} />
    <Control {...extras} {...attrs} />
    <Control {...attrs} onClick={cancel} />
  </>;
}
function Control(props: {onClick: () => void}) {
  return <button {...props}/>;
}
```

**Quiz.tsx** calls the same Question twice on one line. Both reach the same source read. The locked branch omits the button. A single printed consumer without branch or site evidence would hide the difference.

```tsx
declare const answer: () => void;
function Quiz(){ return <Round answer={answer}/> }
function Round({answer}: {answer: () => void}) {
  return <><Question submit={answer} locked /><Question submit={answer} locked={false}/></>;
}
function Question({submit,locked}: {submit: () => void, locked:boolean}) {
  return locked ? <span>Locked</span> : <button onClick={submit}/>;
}
```

**Noise.tsx** forwards select to a component that invokes a different local binding. An observed read of the supplied callback would be a false positive.

```tsx
declare const select: () => void;
function Library(){ return <Shelf select={select}/> }
function Shelf({select}: {select: () => void}) { return <Book select={select}/> }
function Book({select}: {select: () => void}) { return <button onClick={() => { const select = () => 0; select() }}/> }
```

**Dynamic.tsx** gives a job a callback through a conditional object expression. A reviewer can see the possible destination. A tool that reports an unsupported spread still misses that link.

```tsx
declare const printCopy: () => void, online: boolean;
function PrintQueue() { return <Queue run={printCopy}/> }
function Queue({run}: {run: () => void}) {
  return <Job {...(online ? {execute: run} : {})}/>;
}
function Job({execute}: {execute?: () => void}) { return <button onClick={execute}/> }
```
