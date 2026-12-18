# oxlint template

Lint config that enforces the code-quality rules in kit's `rules/tsx.md` and `rules/ts.md` that a pattern can decide, so review spends its reading on judgement. Built-in oxlint rules where they exist; the rest are a small JS plugin in `kit-lint/`.

Needs oxlint 1.97 or later (JS plugins are alpha upstream and not covered by semver) and Node 22 or later.

## Adopt

1. Copy `.oxlintrc.json` and `kit-lint/` to the project root.
2. `npm install -D oxlint`.
3. Copy the `lint` script from [Project verification](#project-verification). Adjust the paths to cover your project.
4. Edit the settings block at the top of `.oxlintrc.json` (below).
5. Run it. Fix what it finds, or turn a rule off with a comment saying why.

Run the project's type checker separately. With Oxlint 1.98.0, none of the six enabled built-ins requires type information. The ten kit rules inspect syntax, paths and settings. For example, `kit/no-flag-props` reads a literal `boolean` annotation. It cannot tell that a field typed as `Visible` is boolean. Plain `oxlint` can pass a string assigned to a number.

## Project verification

When adopting this pattern, define one required command in the project. Merge the relevant example into `package.json`. Keep existing required checks, including the project's own build and tests. Use its package manager and locked local dependencies. No global kit, hook or automatic installation is needed.

```json
{
  "scripts": {
    "typecheck": "tsc --noEmit -p ./tsconfig.json",
    "lint": "(test -f .oxlintrc.json || oxlint -c .oxlintrc.json) && oxlint src",
    "verify": "npm run typecheck && npm run lint && npm run build && npm test"
  }
}
```

Point `-p` at the package's config so a missing file fails even when a parent has a valid project. Both lint scripts use a POSIX shell. They name the root config only when it is missing so Oxlint reports the setup error. Leave `-c` off the source check so Oxlint discovers nested rules. In 1.98.0, passing `-c` skips those rules even when the file count looks right.

For a JavaScript project with its own lint, build and tests, omit the inapplicable compiler step. Neither example requires kit-lint if you keep your own lint command.

```json
{
  "scripts": {
    "verify": "npm run lint && npm run build && npm test"
  }
}
```

Run **`npm run verify`** before commit and in a required CI job on the candidate revision. Pass the same arguments to `sh "${CLAUDE_PLUGIN_ROOT}/scripts/land.sh" <task> npm run verify` on first landing and every retry. Follow [landing gates](../../references/landing.md#gates) for existing hooks and slow checks. Leave separate batch checks on their usual schedule.

Keep raw output and exit status. A failure stops the chain. Report later steps as skipped. A missing tool or config fails setup. Check file coverage and plant a known violation when adopting a rule. Report excluded files, partial runs and optional checks left off separately from clean results.

For advisory evidence, set `kit` to the checkout’s `plugins/kit` directory and run `bash "$kit/scripts/check-frontend.sh" src -- npm run verify` locally. The scan prints first. Review its candidates even when verification succeeds. Keep the scan outside the required script.

## Optional typed lint

Run the [verification fixtures](../../scripts/verify-frontend.mjs) and [isolated controls](../../scripts/typed-lint.mjs) from the kit checkout with Node 22+ and npm. This experiment sits outside the ordinary script test glob. It needs the helper even when you only want to test setup failure.

```sh
npm exec --yes --package=oxlint@1.98.0 --package=oxlint-tsgolint@7.0.2008 --package=typescript@5.9.3 -- node --test plugins/kit/scripts/verify-frontend.mjs plugins/kit/scripts/typed-lint.mjs
```

To adopt the [trial severities](../../../../docs/features/frontend-diagnostics/typed-lint.md) in a TypeScript project with this template, run `npm install -D --save-exact oxlint@1.98.0 oxlint-tsgolint@7.0.2008`. Merge these scripts into the TypeScript example above. Keep using `npm run verify`. Floating promises now block and unsafe assertions warn.

```json
{
  "scripts": {
    "lint:typed": "(test -f .oxlintrc.json || oxlint -c .oxlintrc.json) && oxlint --type-aware -D typescript/no-floating-promises -W typescript/no-unsafe-type-assertion src",
    "verify": "npm run typecheck && npm run lint && npm run lint:typed && npm run build && npm test"
  }
}
```

Adjust `src` to match the project. Keep both the mode and rule flags. Either alone can exit successfully with the planted failures present. Check file coverage and verify a known failure before relying on this command. A missing helper is a setup failure. Review deliberate `void` calls for rejection handling and check runtime invariants before exempting assertions.

## Adapt

Everything a project changes is in `settings.kit`. The rules read it; don't edit the rules.

| Setting | What it decides |
|---|---|
| `ui.files` | Globs for the display-only UI primitives. |
| `ui.forbiddenImports` | Globs for data access and app state those primitives must not import. A relative import is resolved to a path from the project root, without extension (`src/api`); a package or alias matches as written (`zustand`, `@/api`). |
| `layers` | Source layers, top first, each with `name` and `files` glob. A file imports from its own layer or one below. Folders directly under an `isolated` layer don't import each other. Delete the setting when the project has no layers. |
| `aliases` | Import alias prefixes and the paths they stand for, as tsconfig `paths` maps them, so `layers` can place an aliased import. |
| `themeFiles` | Files allowed to hold raw hex colours, such as token definitions. |
| `allowProps` | Prop names exempt from the three prop rules, such as a third-party API you must match. |

Globs are relative to the directory oxlint runs in. A rule that doesn't fit the project at all is turned off in `rules`, with the reason beside it.

oxlint's default `correctness` category is off, so only the rules listed in `rules` run. To add more of oxlint's rules, list them there or turn a category back on.

## Rules

| Rule | Source | Catches |
|---|---|---|
| `react/no-multi-comp` | built-in | Several components in one file, a primitive's parts included. |
| `kit/no-text-props` | custom | `title`, `label`, `description` and similar typed `string` on component inputs. `aria-label` passed through is fine. |
| `kit/no-content-props` | custom | `renderX`, `xContent`, `xItems`, `xSlot`, or a `ReactNode`/`JSX.Element` prop other than `children`. |
| `kit/no-flag-props` | custom | `show*`/`hide*` booleans. |
| `kit/no-raw-colour` | custom | Hex literals outside theme files, except direct JSX `href` strings and braced string literals. |
| `kit/no-inline-spacing` | custom | `margin*`, `padding*`, `gap` with a fixed value in `style={{…}}`. Computed values are left alone. |
| `jsx-a11y/no-static-element-interactions`, `click-events-have-key-events` | built-in | `onClick` on a `div`, `span` or similar. |
| `react/no-array-index-key` | built-in | Array index as `key`. |
| `typescript/no-non-null-assertion`, `no-explicit-any` | built-in | `!` and `any`. |
| `kit/no-enum` | custom | `enum` and `const enum`. |
| `kit/ui-boundary` | custom | A UI primitive importing data access or app state. |
| `kit/layers` | custom | An import from a layer above, such as a module importing a page, or from a sibling folder of an isolated layer, such as one page importing another. |
| `kit/no-imperative-handle` | custom | Calls to React’s `useImperativeHandle`, including aliased imports. |
| `kit/no-derived-state` | custom | React effects with a nonempty dependency array that only call local React state setters with simple values, optionally behind `if`. |

The prop rules inspect the first parameter of capitalized functions and variable-bound functions with a direct JSX return in JSX or TSX files. Returns inside branches and switch cases count. Returns inside nested functions belong to those functions. They also check React `forwardRef<Ref, Props>` and inline render parameters. Both checks read annotations on defaulted parameters. They follow local interfaces (including merged declarations), aliases, intersections and unions to direct identifier fields once per rule. Nested data such as `contract.title` stays clear. Imported types, inherited fields, inferred props, other wrappers and indirect returns can escape detection.

React checks resolve value bindings for named, default (including `default as React`) and namespace imports from `react`. The effect rule recognizes the second binding of a destructured `useState` result regardless of spelling. It accepts simple reads, operators, conditionals and `.trim()`. It skips reads through `.current` on local React `useRef` bindings, even in guards. It skips other calls, including storage, fetch and clock reads. A property read can still hide work. Review ambiguous effects and wrappers separately.

## Scan coverage

[scan.sh](../../scripts/scan.sh) produces advisory candidates. The [template](.oxlintrc.json) sets all 16 enabled rules to error. The tables compare **current** overlap in Oxlint 1.98.0 with **proposed** enforcement. Full (2) covers the source construct in valid code. Partial (10) leaves some matches to the scan, including deliberate exceptions. Missing (5) has no enabled equivalent. [Comparison fixtures](../../scripts/frontend-comparison.test.mjs) exercise all 17 signals.

- **Block** means a project can gate on that narrow rule after adopting the policy and testing exceptions. **Advise** means show the evidence for review. No threshold establishes ownership or readability.
- **Local checks** should use the existing Oxlint parse and lexical scope. Prefer built-ins, then small custom rules for gaps. Reserve a separate TypeScript program and type checker for project types, symbols and links between files.
- **Fallback** is what the existing shell scan can still show without kit-lint. Text can match comments and miss valid formatting. Keep independent project lint and typecheck where available.
- **Without TypeScript** all current template syntax rules still work. Where a row calls for project types or symbols, leave those facts unknown. With neither dependency, use text and inspection. Never infer rule coverage just because lint ran.

The default scan emits 16 signals. For the seventeenth, run `KIT_SCAN_DECLARATIONS=1 bash plugins/kit/scripts/check-frontend.sh src` from the checkout with your source path. Each matching declaration adds a candidate with its name, export modifier if present and lines mentioning that word in the file. Inspect those lines for shared responsibilities. No count warrants splitting a file.

### Local syntax and bindings

| Scan check | Lint now | Recommended evidence and policy | Fallback without kit-lint |
|---|---|---|---|
| `enum` | Full | **Block** enum declarations with `kit/no-enum`, including `const enum`. The built-in `oxc/no-const-enum` alone covers only the latter. | Declaration-shaped lines can miss modifiers or split tokens. |
| `non-null` | Full | **Block** assertion nodes with `typescript/no-non-null-assertion`. | Punctuation around `!` misses expressions and can match prose. |
| `any` | Partial | **Block** explicit `any` with `typescript/no-explicit-any`. **Advise** on nested assertions through `unknown` with a small AST rule if needed. Typed `typescript/no-unsafe-type-assertion` checks a broader set of narrowings when enabled with the typed helper. | Selected annotations, casts and `as unknown as` text. No proof of unsafe narrowing. |
| `several-components` | Partial | **Block** multiple components recognized by `react/no-multi-comp` under the one-component rule. **Advise** on unrecognized array returns such as `choices.map(...)` until component detection is reliable. Extraction itself is a reader decision. | Capitalized top-level functions and selected const forms can include helpers. |
| `index-key` | Partial | Use `react/no-array-index-key`. **Block** proven index keys under an explicit ban. Extend local scope analysis to bind `Array.from(rows, (row, i) => …)`. **Advise** when list stability matters. | `key={i}`, `idx` or `index` alone misses renamed parameters and can name a real ID. |
| `click-on-static` | Partial | **Block** violations of `jsx-a11y/no-static-element-interactions` and `jsx-a11y/click-events-have-key-events`. A clickable `li` with a key handler can pass. **Advise** on custom controls and test focus, Enter and Space. | Selected tags with `onClick` and no `role`. Attribute text cannot verify keyboard behaviour. |
| `raw-colour` | Partial | Keep `kit/no-raw-colour` for valid hex literals with `themeFiles`. **Block** confirmed colour use outside tokens. Direct JSX `href="#abc"` passes. Review ambiguous strings stored in variables. | Quoted 3–8 hex digits include invalid lengths and allowed theme tokens. |
| `inline-style` | Partial | **Block** fixed spacing with `kit/no-inline-spacing` under the token policy. **Advise** on other object styles only with a reason. Computed indentation can be intentional. | `style={{` includes computed values and misses split syntax and references. |
| `declarations` | Missing | **Advise** on named, apparently independent exports and their local references from a file AST. Suppress routine totals by default. An export group cannot prove multiple concepts. | Opt-in shell inventory matches column-one declarations. It can miss split declarations, destructuring and re-exports. Comments, strings and shadowed names can look like uses. It cannot resolve bindings or external callers. |

### Component roles and project relationships

All eight are **advisory** at the architectural level. Local syntax can identify candidates. For imported types, re-exports or cross-file consumers, use a project checker only where it adds evidence. Honour `allowProps` and show the source of any exception.

| Scan check | Lint now | Recommended evidence and limit | Fallback without kit-lint |
|---|---|---|---|
| `text-prop` | Partial | Use `kit/no-text-props` on component inputs. Inspect string unions locally and resolve imported aliases with the checker. Confirm caller copy versus native attributes or domain data. | Name plus `: string` also finds `title: string \| null` and unrelated records. |
| `content-prop` | Partial | Use `kit/no-content-props` on inputs and inspect union-valued fields. Resolve node aliases and uses for ambiguous names. Prefer explicit compound parts for a footer. `lineItems` may be business data. | Suffixes, `renderX` and node text including `icon: ReactNode \| null`. No component role. |
| `shape-flag` | Partial | Use `kit/no-flag-props` for direct `show*` and `hide*` boolean inputs. Resolve aliases with the checker and inspect conditional JSX. A boolean alone cannot prove placement. | Spelling also covers `with*` and `no*`. Misses aliases and compact or multiline annotations. |
| `mode-prop` | Missing | A local AST can find literal unions and reads. Resolve aliased discriminants with the checker. Distinguish a surface switch from an ordinary tagged value. | Selected single-quoted `mode` or `kind` unions. No links to use sites. |
| `ref-handle` | Partial | `kit/no-imperative-handle` checks React bindings, including aliases. A project graph can relate a handle to `ref.current?.save()`. Review direct wiring versus shared actions. | The name also occurs on aliased imports. A caller alone can be invisible. |
| `mirror-callback` | Missing | Find boolean callback signatures locally. Resolve JSX arguments and setter bindings across callers. Compare `onEmptyChange={setIsNoteEmpty}` with a notification that stores nothing. | Narrow `on…Change` signature text. No evidence of a state copy. |
| `setter-in-context` | Missing | Bind the setter returned by `useState` to the actual provider value in one file first. Follow imported values or aliases by symbol where possible. Review the action contract. | `createContext` and setter-like text in one file. A `set…` action may enforce a rule. |
| `repeated-switch` | Missing | Group comparisons and switch sites by resolved binding or proven shared origin. Local scope can distinguish shadowed names. Across files require symbol and value links. Repetition alone may be correct. | Three matching lines on bare `mode` or `kind` across supplied paths trigger it, even for unrelated bindings. It misses actual `switch` syntax. |

### Review limits

- A contract record only triggers prop checks when used directly as a component input. Check ownership before changing an API.
- Wire a local action directly. Consider a scoped provider when independently placed parts need to coordinate.
- `kit/ui-boundary` and `kit/layers` have no scan fallback. **Block** explicit forbidden dependencies and configured layer edges. The default permits local `./DialogContext`. Add project app context paths to `ui.forbiddenImports` where needed. Check alias configuration and indirect imports separately.
- `kit/no-derived-state` also has no scan equivalent. **Advise** on ambiguous effects outside the local rule. The [effect comparison](../../../../docs/features/frontend-diagnostics/comparison.md#effects) found gaps in both built-in alternatives. See [calibration results](../../../../docs/features/frontend-diagnostics/tasks/calibrate-frontend-lint.md) for updated local counts.

[check-frontend.sh](../../scripts/check-frontend.sh) runs the full scan on paths before `--` and preserves the optional command's output and status. A missing command, broken config, skipped pass and completed pass with zero findings need distinct reports. Check file counts and diagnostics. Group duplicate evidence by cause.

## Test scan and lint together

From the kit repository root, run the regression tests with Bash, Node 22+ and npm. They use a temporary project and the template above. No model call is needed.

```sh
npm exec --yes --package=oxlint@1.98.0 -- node --test plugins/kit/scripts/check-frontend.test.mjs
```

With `oxlint` already on `PATH`, run `node --test plugins/kit/scripts/check-frontend.test.mjs` directly.

Run the [comparison](../../scripts/frontend-comparison.test.mjs) separately to see expected verdicts alongside actual hits. It uses the compiler package behind npm's `tsc` executable on `PATH`. Missing tools fail the comparison. The fixture-only probe resolves `showToolbar` on a known parameter. It performs no prop tracing. The two React effect rules are enabled only in their experiment.

```sh
npm exec --yes --package=oxlint@1.98.0 --package=typescript@5.9.3 -- node --test plugins/kit/scripts/frontend-comparison.test.mjs
```

To include [enforcement tests](../../scripts/frontend-enforcement.test.mjs), run the following with Git available. They exercise the compiler, lint, the scan wrapper, a fixture-only pre-commit hook and `land.sh` in disposable repositories. After a failed gate, retries must rerun the checks. Omitting the command blocks landing even after a correction commit. The tests also verify cleanup after success and the fast path for unrelated work. See [landing gates](../../references/landing.md#gates) for the limits of this protection.

```sh
npm exec --yes --package=oxlint@1.98.0 --package=typescript@5.9.3 -- node --test plugins/kit/scripts/*.test.mjs
```

## Test the plugin

In a temporary copy of this template with Oxlint installed, run `node --test kit-lint/rules.test.mjs`.
