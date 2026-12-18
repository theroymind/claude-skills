# oxlint template

Optional starting point for project lint. The [rule decisions](../../../../docs/features/frontend-lint-defaults/rule-decisions.md) explain the three errors, seven warnings and six disabled rules. Project policy determines what blocks delivery.

Needs oxlint 1.97 or later (JS plugins are alpha upstream and not covered by semver) and Node 22 or later.

## Adopt

1. For a new setup, copy `.oxlintrc.json` and `kit-lint/` to the project root and add Oxlint with the project's package manager.
2. For existing lint, merge only the plugins, rules and settings you choose. Preserve existing severities, enabled categories, nested overrides, ignores and deliberate exceptions. Copying the template's disabled category or rules over a project config can silently drop checks.
3. Adapt paths and exemptions in `settings.kit`. Enable import restrictions only after mapping the project's layers, aliases and UI boundaries. Set a rule to `"error"` in the project config to require it.
4. Keep existing lint commands, warning limits and required checks. Use [Project verification](#project-verification) to fill gaps. Check file coverage and confirm known violations still block and deliberate exceptions still pass.

Run the project's type checker separately. With Oxlint 1.98.0, none of the five enabled built-ins requires type information. The ten kit rules inspect syntax, paths and settings. For example, `kit/no-flag-props` reads a literal `boolean` annotation. It cannot tell that a field typed as `Visible` is boolean. Plain `oxlint` can pass a string assigned to a number.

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

Choose severities in `rules` and adapt these settings in `settings.kit`.

| Setting | What it decides |
|---|---|
| `ui.files` | Globs for the display-only UI primitives. |
| `ui.forbiddenImports` | Globs for data access and app state those primitives must not import. A relative import is resolved to a path from the project root, without extension (`src/api`); a package or alias matches as written (`zustand`, `@/api`). |
| `layers` | Source layers, top first, each with `name` and `files` glob. A file imports from its own layer or one below. Folders directly under an `isolated` layer don't import each other. Delete the setting when the project has no layers. |
| `aliases` | Import alias prefixes and the paths they stand for, as tsconfig `paths` maps them, so `layers` can place an aliased import. |
| `themeFiles` | Files allowed to hold raw hex colours, such as token definitions. |
| `allowProps` | Prop names exempt from the three prop rules, such as a third-party API you must match. |
| `resolveLocalPropTypes` | Follow local field type aliases and nullable fields. Enabled in the advisory scan only by default. |

Globs are relative to the directory oxlint runs in. A rule that doesn't fit the project at all is turned off in `rules`, with the reason beside it.

In this standalone template, oxlint's default `correctness` category is off, so only the rules listed in `rules` run. To add more of oxlint's rules, list them there or turn a category back on.

## Rules

Warnings leave plain Oxlint at status zero unless the project imposes a warning limit. Check actual use before acting. A numeric `lineItems` array can be data, a handle can expose only focus, and a draft can intentionally reset on a prop change.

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

UI and review use a separate [advisory Oxlint config](../../scripts/scan/oxlint.json). It loads the built-ins, kit's existing syntax rules and a [small plugin for review](../../scripts/scan/index.mjs). The project can use any linter. It does not need to copy this template to run the scan.

From the project directory, set `kit` to the absolute path of the plugin. Provide Node 22+ and Oxlint (tested with 1.98.0). The [runner](../../scripts/scan.mjs) looks for the project’s installed Oxlint package first, then `oxlint` on `PATH`. It installs nothing. Neither TypeScript nor the typed helper is required.

```sh
bash "$kit/scripts/check-frontend.sh" src
bash "$kit/scripts/check-frontend.sh" src/card "src/Save Button.tsx" -- npm run lint
KIT_SCAN_DECLARATIONS=1 bash "$kit/scripts/check-frontend.sh" src/card
```

- **Inputs.** Supply literal files or directories. The runner visits `.ts`, `.tsx` and `.jsx` files once per normalized path. It excludes `.d.ts`, test, spec and stories files. It skips nested symlinks and directories named `.git`, `node_modules`, `dist` or `build`. Each skipped entry counts once. Control characters in paths are quoted.
- **Coverage.** The scan selects its own files and passes them explicitly with `--no-ignore`. The runner checks for a private `Program:exit` diagnostic on every file. A read failure, parse error or missing marker makes the result incomplete. Inline disables can suppress a rule or the marker. A completed visit establishes file coverage for this pass only. Inspect exceptions separately.
- **Status.** A completed scan exits zero even with candidates. Empty selections get a separate message. Missing tools and incomplete scans exit nonzero when run alone. Keep candidates from readable files and inspect uncovered inputs. With `-- COMMAND`, the [wrapper](../../scripts/check-frontend.sh) runs the command even after scan failure and returns its exit status. Read both reports.
- **Policy.** Advisory rules use kit defaults independently of project settings, nested configs and ignores. Respect local exceptions such as approved theme files and third-party props. Group matching findings by cause. Project lint retains its own config discovery, diagnostics and severity. Keep typecheck and behavioural tests independent.

### Local syntax and bindings

[Comparison fixtures](../../scripts/frontend-comparison.test.mjs) exercise all 16 default signals and the optional declaration inventory.

| Candidate | Source and review limits |
|---|---|
| `enum` | `kit/no-enum` reports enum and const enum declarations. |
| `non-null` | `typescript/no-non-null-assertion` reports assertion expressions. |
| `any` | `typescript/no-explicit-any` and `scan/through-unknown` report explicit any and nested assertions through unknown. Typed lint can check other narrowings. |
| `several-components` | `react/no-multi-comp` recognizes common components. Check array returns and wrappers separately. |
| `index-key` | `react/no-array-index-key` plus `scan/index-key` for the second parameter of an inline `Array.from` mapper. Check aliases and list stability. |
| `click-on-static` | JSX accessibility rules check static and noninteractive elements and keyboard handlers. Test focus, Enter and Space. |
| `raw-colour` | `kit/no-raw-colour` checks hex strings and skips direct JSX href values. Verify token definitions and ambiguous strings. |
| `inline-style` | `kit/no-inline-spacing` checks fixed spacing. Computed indentation stays clear. |
| `declarations` | Set `KIT_SCAN_DECLARATIONS=1` for top-level declarations and their local references. The inventory cannot establish independent responsibilities or external callers. |

### Component roles and project relationships

The scan reuses the template's component input detection. It enables `settings.kit.resolveLocalPropTypes` to follow simple local field aliases and nullable fields. This setting is off in the project template. Imported types, generic substitutions and indirect returns may require project analysis.

| Candidate | Source and review limits |
|---|---|
| `text-prop` | `kit/no-text-props` checks string inputs. Distinguish caller copy from domain data. |
| `content-prop` | `kit/no-content-props` checks named content and node inputs. Inspect where the caller should place each part. |
| `shape-flag` | `kit/no-flag-props` checks show/hide booleans. `scan/shape-flag` adds with/no. Check what each flag controls. |
| `mode-prop` | `scan/mode-prop` reports string literal unions on mode or kind. Inspect the choice of surface. |
| `ref-handle` | `kit/no-imperative-handle` checks React calls, including aliases. Follow callers separately. |
| `mirror-callback` | `scan/mirror-callback` finds on…Change inputs taking a boolean. Trace the caller to see whether it stores a copy. |
| `setter-in-context` | `scan/setter-in-context` links React state setters to local context values. It follows simple const aliases and direct object fields. Imported contexts, mutations and dynamic spreads need inspection. |
| `repeated-switch` | `scan/repeated-switch` groups three or more strict string comparisons or switch statements on the same local mode or kind binding. It cannot link identities across files. |

### Review limits

Keep ownership, extraction and provider choices with the reviewer. The project template also has layer, UI import and derived-state rules outside this pass. For changed TSX intermediaries, the [standalone prop tracer](../../evals/sources/prop-tracing/README.md) can locate consumers outside the diff.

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
