# Typed lint trial

Keep both rules opt-in. For projects that adopt typed lint, **error on floating promises** and **warn on unsafe assertions**. Run project typecheck separately. Neither rule answers questions about component ownership or composition.

## What the rules added

Paths below are relative to the [composer](../../../plugins/kit/evals/sources/composer/) trees under `src`.

- **`typescript/no-floating-promises`** added five before and zero after. Before, `app/App.tsx:17` and `composer/useMentionSearch.ts:20` supplied only success callbacks. A failed channel load or mention search can reject unobserved. After, `app/useChannels.ts` records failure and `composer/state/useMentions.ts` clears results through second callbacks to `.then`.
- The other three hits are Enter and two schedule choices in `before/src/composer/MessageComposer.tsx:156,266,275`. One implementation, `ComposerContext.tsx:100–129`, already catches and logs request errors. Treat these as three intentional-discard candidates, not three proven lost failures. Check the whole function for escaping errors before marking a discard explicit. The expression callbacks `onClick={() => send()}` at lines 251 and 258 return the promise and escape this check. Lines 89 and 238 use explicit `void`. A UI callback consumer can still ignore it.
- After, Input, Send, Submit and Schedule explicitly discard submission promises with `void`. The store catches submission failures. In both trees `sendTyping` in `api.ts` discards a request with `void` and no rejection handler. Require a failure policy for best-effort work too. Awaiting transfers responsibility to the caller. Prefixing with `void` only quiets this rule.
- **`typescript/no-unsafe-type-assertion`** added two before and three after. In both trees `api.ts:45` assumes the response is `Promise<T>`. An HTTP status check leaves the body unchecked. After also casts parsed event data to `Message` at `api.ts:82`. Validate unknown input at both boundaries. A trusted server contract may justify a documented exception. Removing the cast alone can let `any` pass through.
- Both trees also narrow `event.target` to `Node` in `ui/Popover.tsx:16`. A document mousedown listener makes this plausible, but the declared target can be null or another kind of event target. Prefer a guard or document the invariant. This context-dependent finding in each tree supports warning while projects audit exceptions. None of the reported narrowings proves a runtime failure.

## Measurements

The [earlier comparison](comparison.md#cost-on-both-composer-trees) predates calibration. Starting from the feature baseline `f9ab8fb`, use the calibrated template at `1ea1783` for every row here. Plain lint now reports 66 / 0 errors. Every typed pass retained all plain findings. Combined diagnostics equal the union of individual runs.

Node 26.15.1 on macOS arm64, Oxlint 1.98.0, oxlint-tsgolint 7.0.2008 and TypeScript 5.9.3. The pinned dependencies were already available. Installation was unmeasured. Fresh source and template copies took 5.8 / 14.9 ms once, outside the timings. Each cell gives three sequential wall times in ms and the median in bold. Processes start fresh with shared filesystem caches. Lint checked 30 / 90 files on every run. Both rules used error severity for counting.

| Command | Before | After | Errors before / after | Added vs plain |
|---|---|---|---|---|
| tsc --noEmit | 341, 342, 342 **342** | 359, 356, 355 **356** | 0 / 0 | independent |
| Plain | 91, 94, 91 **91** | 94, 94, 95 **94** | 66 / 0 | — |
| Floating | 107, 108, 109 **108** | 108, 110, 109 **109** | 71 / 0 | 5 / 0 |
| Unsafe | 103, 102, 101 **102** | 108, 103, 102 **103** | 68 / 3 | 2 / 3 |
| Both | 110, 109, 109 **109** | 109, 109, 109 **109** | 73 / 3 | 7 / 3 |

Combined overhead was 18 / 15 ms. All nonzero lint counts exited 1, all zero counts and compiler passes exited 0. Using the recommended warning level on the after tree yielded three warnings and exit 0. Two related snapshots and three launches give no general performance or false-positive rate.

## Controls and reproduction

Run the [standalone command](../../../plugins/kit/templates/oxlint/README.md#optional-typed-lint) for six temporary files. Plain lint, both rules without typed mode and typed mode alone each exited 0 with no diagnostics. With typed mode, floating alone reported only the bare rejection, unsafe alone reported unchecked JSON and the DOM cast, and both together reported all three. Catch, await, void, checked JSON and an instanceof guard stayed clear. Each positive lint run exited 1. Only `--type-aware --type-check` and independent `tsc --noEmit` reported the planted TS2322 assignment (exit 1 and 2 respectively).

Hiding the helper from PATH alone still allowed sibling resolution. Copying only npm's Oxlint package and native binding into a separate temporary project with an empty PATH produced exit 1 and “Failed to find type-aware linter executable”. Treat that as incomplete analysis. The control assumes npm's package layout.

For timings, run the [composer setup](comparison.md#reproduce-the-composer-measurements) from the checkout through the copy loop in fresh scratch space. Then run this in Bash. Inspect the JSON files for rule, location and file counts. Compare medians separately for each command.

```bash
export PATH="$scratch/node_modules/.bin:$PATH"
measure() {
  local name=$1
  shift
  for i in 1 2 3; do
    time "$@" > "../$tree-$name-$i.log"
    echo "$tree $name $i exit $?"
  done
}
for tree in before after; do
  (
    cd "$scratch/$tree" || exit 1
    measure compiler tsc --noEmit
    measure plain oxlint -f json src
    measure floating oxlint -f json src --type-aware -D typescript/no-floating-promises
    measure unsafe oxlint -f json src --type-aware -D typescript/no-unsafe-type-assertion
    measure both oxlint -f json src --type-aware -D typescript/no-floating-promises -D typescript/no-unsafe-type-assertion
  )
done
```
