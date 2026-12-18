---
type: task
status: completed
feature: frontend-diagnostics
scope: medium
review: pending
depends_on: [assign-frontend-checks]
summary: "Follow imported components and renamed props across files using TypeScript bindings."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T05:19:05Z
---

# Prototype a read-only TSX prop tracer

## Description

Eric approved the standalone experiment. Write fixtures first, then build a standalone advisory command with the project’s TypeScript compiler API. The [comparison](../comparison.md#six-boolean-cases) assumed a known function name and used a fixture compiler on PATH. Resolve real component identities and imports from the owning project instead. Follow unchanged values across the project even when only an intermediate file changed.

## Files

- plugins/kit/scripts/trace-props.mjs
- plugins/kit/scripts/trace-props.test.mjs
- plugins/kit/evals/sources/prop-tracing/

## Acceptance criteria

- [x] Document compiler resolution, selected tsconfig and analyzed files. Report excluded inputs or unsupported projects explicitly.
- [x] A renamed prop produces one stable path with a file and line per hop.
- [x] A changed intermediate file exposes the full path to the consumer.
- [x] Direct button wiring and unrelated same-named components produce no false chain.
- [x] A local key or class read remains visible alongside forwarding.
- [x] An unresolved spread or import reports incomplete coverage. Known hops remain visible.
- [x] A path includes local uses and its consumer without assigning ownership by depth or prop count.
- [x] A missing dependency produces a distinct failure from a clean scan.

## Prototype evidence

[Fixture and CLI guide](../../../../plugins/kit/evals/sources/prop-tracing/README.md). From the checkout root with the [comparison scratch setup](../comparison.md#reproduce-the-composer-measurements) and its two unchanged composer copies, run

```sh
kit="$PWD/plugins/kit"
export PATH="$scratch/node_modules/.bin:$PATH"
node --test plugins/kit/scripts/trace-props.test.mjs
tsc --noEmit -p "$kit/evals/sources/prop-tracing"
for tree in before after; do
  node "$kit/scripts/trace-props.mjs" "$scratch/$tree/tsconfig.json" src/thread/ThreadPanel.tsx
done
node "$kit/scripts/trace-props.mjs" "$scratch/before/tsconfig.json" src/sidebar/Sidebar.tsx
git diff --check
```

Node 26.15.1 and TypeScript 5.9.3. Four tests passed, fixture typecheck and whitespace check passed. The tests link the PATH compiler only inside temporary copies. The CLI resolves TypeScript from the selected config directory, here through its parent. One config per run. Project references fail explicitly. JSON lists analyzed TSX, ignored project sources and exclusion patterns. Missing or excluded file arguments appear under `incomplete`. Arguments filter paths after analysis. No Git history comparison.

- Fixture middle filter kept App:5 → Workspace:9 → Row.onMute at List:3. Workspace:7–8 reads the user ID for key and class before forwarding at line 10 to Row.user, read at List:4. Direct.tsx produced zero paths.
- Before, 23 TSX files. ChannelView:69 → ThreadPanel:24 → IconButton.onClick. Workspace:55 → ChannelView:69 → ThreadPanel:32 → MessageList:29 for currentUserId. Sidebar:33 and :44 are separate mute renders reaching ChannelListItem:29.
- After, 72 TSX files. ChannelView:28 → ThreadPanel:13 → ThreadConversation:19 → IconButton.onClick. OpenChannel:20 → ChannelView:28 → ThreadPanel:13 → ThreadConversation:27 → MessageList:29 for currentUserId.

Both close paths stop at IconButton’s rest spread (before line 12, after line 11). The native handler remains unknown. MessageList reads the ID in the edit condition. Unsupported wrappers and unresolved tags can truncate paths. These observations leave responsibility, usefulness and integration to review.

## Review repair

All five new regressions failed against `c49cdbb`. The commands above now pass with nine tests, TypeScript 5.9.3 and Node 26.15.1. Missing configured roots and invalid compiler options exit 1 with empty stdout. An ordinary unresolved import still exits 0 with known hops and incomplete coverage. Indexing const aliases before JSX restored the captured callback path. Sharing the named function and variable bindings left exactly two Workspace paths from App.

File selection now skips branches that cannot reach the selection. Each path extension charges the resulting prefix’s steps and reads against 8,192 per run. Ten levels with two renders each retained 388 complete paths out of 1,024 and reported truncation. Selecting Direct.tsx alone returned zero paths without truncation. The budget bounds path expansion only. Later paths can be missing.

Full JSON matched `c49cdbb` byte for byte on both composer trees (92 paths before and 87 after), both ThreadPanel selections (5 and 4) and the original Sidebar (18). To repeat with the setup above, run in Bash.

```bash
trial=$(mktemp -d "$scratch/trace.XXXXXX")
git show c49cdbb:plugins/kit/scripts/trace-props.mjs > "$trial/original.mjs"
compare_trace() {
  node "$trial/original.mjs" "$@" > "$trial/original.json" &&
  node "$kit/scripts/trace-props.mjs" "$@" > "$trial/current.json" &&
  cmp "$trial/original.json" "$trial/current.json"
}
for tree in before after; do
  compare_trace "$scratch/$tree/tsconfig.json" || break
  compare_trace "$scratch/$tree/tsconfig.json" src/thread/ThreadPanel.tsx || break
done
compare_trace "$scratch/before/tsconfig.json" src/sidebar/Sidebar.tsx
```
