# What frontend checks can establish

[Task](tasks/assign-frontend-checks.md) · [All 17 checks and fallbacks](../../../plugins/kit/templates/oxlint/README.md#scan-coverage) · [Recommendation and decisions](../../frontend-quality-handoff.md#which-tool-should-do-the-work)

Measured against the unchanged production tools and composer sources at `387d23a`. Node 26.15.1, npm 11.21.3, Git 2.54.0, Oxlint 1.98.0 and TypeScript 5.9.3 on macOS arm64. The typed lint experiment alone adds `oxlint-tsgolint@7.0.2008`.

**Historical results.** This document records the comparison committed in `f9ab8fb`. For the original test expectations, export that revision into an empty temporary directory with `git archive f9ab8fb | tar -x -C "$baseline"` and run the commands there. Current tests use calibrated expectations. See [current results](../../frontend-quality-handoff.md#implementation-results) and the [typed trial](typed-lint.md) for subsequent measurements.

## Six boolean cases

Run the [comparison tests](../../../plugins/kit/scripts/frontend-comparison.test.mjs) from the repository root. They write disposable projects. The expected design verdict is part of each input. The tests record observed hits separately so a known false positive never becomes a design requirement.

```sh
npm exec --yes --package=oxlint@1.98.0 --package=typescript@5.9.3 -- node --test plugins/kit/scripts/frontend-comparison.test.mjs
```

**Flag** means that the caller should place the toolbar itself in these examples. **Hit** means the tool found its own target. The scan column counts only `shape-flag`, lint only `kit/no-flag-props`. The original TypeScript question was whether a `showToolbar` property signature in the file resolved to boolean. A second query asks whether the first parameter of the known `Panel` function has that boolean property.

| TSX input | Expected | Scan | Lint | Boolean member | On Panel input |
|---|---|---|---|---|---|
| `showToolbar: boolean` | Flag | Hit | Hit | Hit | Hit |
| `showToolbar:boolean` | Flag | Miss | Hit | Hit | Hit |
| Line break after the colon | Flag | Miss | Hit | Hit | Hit |
| `// showToolbar: boolean` | Clear | Hit | Clear | Clear | Clear |
| `type Visible = boolean` then `showToolbar: Visible` | Flag | Miss | Miss | Hit | Hit |
| Unrelated `ServerResponse.showToolbar` | Clear | Hit | Hit | Hit | Clear |
| **Misses / false positives** | | **3 / 2** | **1 / 1** | **0 / 1** | **0 / 0** |

Syntax removes formatting and comment errors. A file-local alias could be followed by hand, but resolving imported types, inheritance and re-exports that way would duplicate compiler work. In a separate control, `Panel.tsx` imported `Props` from `contract.ts`. Only the parameter query saw the flag. With a missing import, both scan and lint still missed it and the probe stopped with TS2307.

The fixture supplies the component's identity. No query discovers components, follows a prop to a consumer or checks whether a boolean really controls layout. Optional and generic props, wrappers, inferred JS inputs and Vue remain untested. A full set of hits on these six cases gives no accuracy estimate for other projects.

## Where the tools disagree

The other inputs are syntax snippets. Only the boolean and import probes require a valid TypeScript program. The [wrapper tests](../../../plugins/kit/scripts/check-frontend.test.mjs) also run a clean file, a missing executable and a broken configuration. A missing compiler fails the comparison. The scan can run alone in all these situations.

- **All 17 signals.** The same four files produced identical scan text with and without kit-lint. Only enum and non-null assertions failed lint on this deliberately selected set. Several differences are desirable. The theme token and computed indentation are allowed. An aliased handle import and a double assertion deserve inspection. Three unrelated `mode` bindings generated a single combined count. Matching spelling cannot establish identity.
- **Shell alone.** In a directory containing just a copy of `after/src`, `PATH=/bin:/usr/bin bash "$kit/scripts/check-frontend.sh" src` found 91 candidates including the [broadcast setter](../../../plugins/kit/evals/sources/composer/after/src/thread/ThreadComposerProvider.tsx#L9). Node, Oxlint and tsc were absent from that path on this machine. Passing a nonexistent path printed the no-files message and exited 0. Require positive file coverage before reporting a clean pass.
- **Composition.** The [four prior conflicts](../../frontend-quality-handoff.md#composition-lint-audit) reproduced. Contract fields trigger all three prop rules in TSX, renaming the dialog context module changes the boundary result, the handle message prescribes a provider, and the focus helper looks like a setter. Also, `href="#abc"` triggers the colour rule. The ref caller, contract flag, bundled Save, forwarded props and hidden actions pass lint. These tests pin present behaviour for comparison. Revisit those assertions when a rule changes.
- **Enum policy.** With `-D oxc/no-const-enum` on `enum Status { Active }` and `const enum State { Idle }`, the built-in reported only the latter. `kit/no-enum` reported both. Keep the custom rule where the project bans both.
- **Existing TypeScript hook.** [standards-check.mjs](../../../standards-check.mjs) loads project TypeScript, parses one file and reports on added lines. In a disposable Git repo, feeding `{"tool_input":{"file_path":"Panel.tsx"}}` on stdin for an untracked file gave exit 0 for the alias case and for `export const count: number = "1";`. It returned 2 for `export const title = <span>{formatTitle(value)}</span>;`. It has no project type checker. The frontend wrapper and landing script do not invoke it.

### Effects

The last comparison test runs the kit rule alongside two extra React rules. The desired signal is a copy of a value computable in render. Storage and fetch may deserve a different review.

| Effect | kit/no-derived-state | react/no-deriving-state-in-effects | react/set-state-in-effect |
|---|---|---|---|
| DOM helper `setFocus(field)` | Hit | Clear | Clear |
| `setReady(field.trim() === '')` | Hit | Hit | Hit |
| Rename the same setter to `changeReady` | Clear | Hit | Hit |
| Read storage then set text | Clear | Clear | Hit |
| Set loading then fetch | Clear | Clear | Hit |
| Composer reports before / after | 3 / 0 | 0 / 0 | 5 / 1 |

The narrower built-in missed [the actual derived emptiness check](../../../plugins/kit/evals/sources/composer/before/src/composer/ComposerContext.tsx#L88). The broader rule also reports [setting loading before a request](../../../plugins/kit/evals/sources/composer/after/src/message/useMessages.ts#L13). Neither is a drop-in replacement. Test whether binding the local setter and inspecting its inputs keeps the real copy while excluding DOM calls. Keep ambiguous cases advisory.

## Cost on both composer trees

Median wall time in milliseconds over three sequential launches per command and tree, including process startup, excluding installation. The runs used fresh processes and shared filesystem caches. The syntax and checker probes measure different amounts of work. Neither runs a proposed analyzer.

| Pass | Before, 30 files | After, 90 files | Observed evidence before / after |
|---|---:|---:|---|
| Shell scan | 606 | 1,802 | 99 / 91 candidates, including 30 / 90 declaration counts |
| Template lint | 84 | 84 | 68 / 0 errors |
| Lint plus two React effect rules | 85 | 85 | 73 / 1 errors including overlaps |
| Lint plus two typed rules | 107 | 110 | 75 / 3 errors |
| `tsc --noEmit` | 341 | 362 | Both passed |
| TypeScript parse only | 91 | 98 | 175 / 465 top-level statements |
| TypeScript program and member query | 243 | 251 | 19 / 17 boolean property signatures |

The shell starts multiple processes per file. It was the slowest pass here. Timing alone cannot tell us which evidence to drop. The project query loaded dependencies and requested selected types, without collecting all diagnostics. We have no timings for a real trace, large monorepos, cold dependency installs or incremental runs.

**Typed lint added useful evidence.** `typescript/no-floating-promises` found five sites before, including [a search without a rejection handler](../../../plugins/kit/evals/sources/composer/before/src/composer/useMentionSearch.ts#L20), and none after. `typescript/no-unsafe-type-assertion` added two before and three after. Inspect [the JSON response](../../../plugins/kit/evals/sources/composer/after/src/api.ts#L45), [event payload](../../../plugins/kit/evals/sources/composer/after/src/api.ts#L82) and [DOM target](../../../plugins/kit/evals/sources/composer/after/src/ui/Popover.tsx#L16). The first two assume external data has the expected shape. The last narrows a browser event target. A reviewer should assess the invariant before choosing a repair. These rules also reach beyond the scan's `as unknown as` pattern.

### Reproduce the composer measurements

Run from the checkout root. Put binaries and pinned direct dependencies above the copies so each resolves the same versions. The fixtures have no lockfiles. For comparison, run each command three times in each copy and use the median elapsed time. Lint exits 1 where the table lists errors. Inspect JSON and file counts before interpreting exit codes.

```sh
kit="$PWD/plugins/kit"
scratch=$(mktemp -d)
npm install --prefix "$scratch" --ignore-scripts --no-audit --no-fund --no-save \
  oxlint@1.98.0 oxlint-tsgolint@7.0.2008 typescript@5.9.3 \
  react@19.3.1 react-dom@19.3.1 @types/react@19.3.4 @types/react-dom@19.3.0 zustand@5.1.0
for tree in before after; do
  cp -R "$kit/evals/sources/composer/$tree" "$scratch/"
  cp -R "$kit/templates/oxlint/kit-lint" "$kit/templates/oxlint/.oxlintrc.json" "$scratch/$tree/"
done
```

For each copy use `cd "$scratch/before"` or `cd "$scratch/after"` in the same shell. The two short Node probes below count statements and boolean signatures only.

```sh
time sh "$kit/scripts/scan.sh" src
time ../node_modules/.bin/oxlint -f json src
time ../node_modules/.bin/oxlint -f json src -D react/no-deriving-state-in-effects -D react/set-state-in-effect
time ../node_modules/.bin/oxlint -f json src --type-aware -D typescript/no-unsafe-type-assertion -D typescript/no-floating-promises
time ../node_modules/.bin/tsc --noEmit
time node -e '
  const ts = require("typescript")
  const paths = ts.sys.readDirectory("src", [".ts", ".tsx"])
  let count = 0
  for (const path of paths) {
    const file = ts.createSourceFile(path, ts.sys.readFile(path), ts.ScriptTarget.Latest, true)
    if (file.parseDiagnostics.length) throw Error(path)
    count += file.statements.length
  }
  console.log(paths.length, count)'
time node -e '
  const ts = require("typescript")
  const config = ts.getParsedCommandLineOfConfigFile("tsconfig.json", {}, ts.sys)
  const program = ts.createProgram(config.fileNames, config.options)
  const checker = program.getTypeChecker()
  let count = 0
  function visit(node) {
    if (ts.isPropertySignature(node) && (checker.getTypeAtLocation(node).flags & ts.TypeFlags.Boolean)) count++
    ts.forEachChild(node, visit)
  }
  for (const path of config.fileNames) visit(program.getSourceFile(path))
  console.log(config.fileNames.length, count)'
```

### Separate typed lint from compiler diagnostics

In the temporary copy, add this file as `src/Controls.tsx` **after** measurements. Run the plain and typed lint commands above on that file alone. Repeat with only `--type-aware`, only the two `-D` options, and `--type-aware --type-check` without the extra rules.

```tsx
type Visible = boolean;
export function Panel({showToolbar}: {showToolbar: Visible}) {return showToolbar ? <>Toolbar</> : null;}
export const count: number = "1";
Promise.resolve(1);
export const id = "1" as unknown as number;
```

Plain lint, typed mode alone and the extra rules without typed mode exited 0. Combining typed mode and both rules reported the floating promise and double assertion. Adding compiler checks to typed mode alone reported TS2322, as did `tsc --noEmit`. All lint variants missed the aliased flag. A green process without the right rules and mode provides no evidence that the typed checks ran.
