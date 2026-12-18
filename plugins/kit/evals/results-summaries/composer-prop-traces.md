# Composer prop traces

**Historical verdict.** Eric chose revision. See the [new evidence and pending decision](revised-prop-traces.md). The original evaluation follows.

**Revise before routine review.** Keep the standalone command available for a changed intermediary. Filtering to ThreadPanel reduced 92 and 87 paths to five and four, retaining the caller and an unchanged edit decision missing from the diff. Full output buries that gain. Group repeated routes while preserving render sites, show guards beside reads and distinguish a possible spread destination from a confirmed read. Keep ownership a human decision.

## What the reviewer gains

The [composer](../sources/composer/) sources match the f9ab8fb baseline. The before-to-after diff spans 95 files (+1,761 / −1,232). Calibrated lint reported 66 errors before (including ChannelList’s text prop) and zero after. Neither run identifies forwarding. The diff shows mute moving and the panel gaining a delegate. It takes source reads to establish who uses each value. Below, file stems and lines identify JSX arguments up to the final read.

**Mute before.** App stores muted IDs at 13 and defines toggleMute at 28–29. The tracer starts at App:43 → Workspace:48 → Sidebar:33 (channels) or :44 (direct messages) → ChannelList:33 → ChannelListItem:29. Both pass onToggleMute unchanged until the row wraps it in an onClick calling it with channel.id. The two sites are real. [The guard](../sources/composer/before/src/sidebar/ChannelListItem.tsx#L24) requires an expanded sidebar and a non-DM row. Sidebar sets isDmList for DMs and ChannelList:31 passes it as isDm. Counting clickable routes would give **one false positive**. The trace saves assembling both routes from deleted lines but omits reachability.

**Mute after.** Zero onToggleMute paths. The diff explains more here. Workspace:20 scopes NavigationProvider, :26 maps rooms to ChannelItem and :32 maps DMs to DmItem without mute. Sidebar renders children. The tracer follows channel from Workspace:26 through ChannelItem:13 to [MuteButton](../sources/composer/after/src/sidebar/MuteButton.tsx#L8) at 8, 14 and 17. Both label branches read the name at 14, printed twice. Source inspection supplies the missing action link. NavigationProvider:10 creates the workspace store, useNavigation selects muted state and toggleMute at MuteButton:8–9, and :17 calls it with channel.id. app/state/navigationStore.ts:30–33 updates the IDs. ChannelButton:10–12 suppresses muted unread badges. The callback chain disappeared while the action survived.

**Close.** ChannelView:69 → ThreadPanel:24 → IconButton.onClick becomes ChannelView:28 → ThreadPanel:13 → ThreadConversation:19 → IconButton.onClick. Both callers clear threadRoot. Both buttons say “Close thread”. The tracer links the renamed callback but marks both ends unknown at IconButton:10 / :9. Reading the source shows onClick stays in rest and spreads onto button at :12 / :11. Moving Close to a footer leaves the panel contract intact. Keep onClose.

**Edit.** The following currentUserId paths all end at unchanged [MessageList:29–30](../sources/composer/after/src/message/MessageList.tsx#L29), where author equality controls the Edit button calling onEdit(message.id). The tracer locates that read outside the diff. It cannot determine authorization.

| Route | Before | After |
|---|---|---|
| Thread | Workspace:55 → ChannelView:69 → ThreadPanel:32 | OpenChannel:20 → ChannelView:28 → ThreadPanel:13 → ThreadConversation:27 |
| Main | Workspace:55 → ChannelView:40 | OpenChannel:20 → ChannelView:22 → ChannelConversation:37 |
| DM | Workspace:52 → DmView:40 | OpenChannel:17 → DmView:13 → DmConversation:24 |

These origins are currentUser.id projections. Before, App:34 supplies the object separately. After, OpenChannel:12 reads the user from context provided at App:13. The local editLast filter moves from ChannelView:24 to ChannelConversation:22. Preserve that use when reconsidering eligibility. Neither thread intermediary decides who can edit. Let message editing consult the existing user source so adding moderator eligibility need not change the panel API.

## Coverage and cost

- **False joins** — zero observed among the two mute, two close and six ID routes checked. No same-name Row or shadow binding joined in the control. No claim about every path. Even accurate routes can distract, including 13 / 16 ending in Icon.name.
- **Misses** — zero expected explicit routes missing in that sample. The store action, context origins and DM guard require manual follow-up. Both native close reads escape analysis.
- **Partial results** — 23 / 72 TSX analyzed, 7 / 18 other sources ignored, no config excludes. 20 / 31 incomplete messages, distinct from 39 of 92 / 49 of 87 paths carrying unknowns. Button and IconButton account for 32 / 47 of those paths. Unsupported wrappers, context tags and the unresolved CSS import after also limit coverage. Exit 0 permits partial results. [Scope](../sources/prop-tracing/README.md) is one project with resolvable TypeScript and simple bindings. File filters run after analysis. No control-flow proof or substitute for typecheck.

Three sequential launches per command and tree on macOS arm64, Node 26.15.1, TypeScript 5.9.3, Oxlint 1.98.0. Wall milliseconds include startup and JSON output with shared filesystem caches. Copying both trees and templates took 37 ms total. Pinned dependencies were already available. Installation and human review time were unmeasured.

| Command | Before runs (median) | After runs (median) |
|---|---|---|
| 16-rule lint, 30 / 90 files | 95, 99, 96 (**96**) | 101, 100, 100 (**100**) |
| Additional full trace | 325, 328, 323 (**325**) | 323, 323, 325 (**323**) |

## Reproduce c49cdbb

Use a temporary archive of `c49cdbb` for the original tracer and tests. From its root use the [comparison setup](../../../../docs/features/frontend-diagnostics/comparison.md#reproduce-the-composer-measurements) for kit, scratch, pinned dependencies and copied templates. Use a shell without errexit. The diff exits 1 for differences and before lint exits 1 on every run. After lint and all traces exit 0.

```sh
export PATH="$scratch/node_modules/.bin:$PATH"
node --test plugins/kit/scripts/trace-props.test.mjs
git diff --check
cd "$scratch"
git diff --no-index before/src after/src
for tree in before after; do
  (
    cd "$tree"
    for i in 1 2 3; do
      time oxlint -c .oxlintrc.json -f json src > "../$tree.l$i"
    done
    for i in 1 2 3; do
      time node "$kit/scripts/trace-props.mjs" tsconfig.json > "../$tree.t$i"
    done
    for file in src/thread/ThreadPanel.tsx src/sidebar/Sidebar.tsx; do
      node "$kit/scripts/trace-props.mjs" tsconfig.json "$file"
    done
  )
  jq '[.analyzed,.ignored,.incomplete,.paths,[.paths[]|select(any(.[]; .unknown))]]|map(length)' "$tree.t1"
done
cp -R "$kit/evals/sources/prop-tracing" .
for file in Workspace Direct; do
  node "$kit/scripts/trace-props.mjs" prop-tracing/tsconfig.json "$file.tsx"
done
```

All three full outputs matched byte for byte per tree. Sidebar filtering retained 18 / 3 paths including two / zero mute callbacks. The existing Workspace control retained App:5 → Workspace:9 → List:3 onClick and the key/class reads at :7–8 before :10 → List:4. Direct’s unrelated Row wired straight to a button returned zero paths and zero incomplete messages with four TSX files analyzed and Ignored.tsx excluded.
