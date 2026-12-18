# oxlint template

Lint config that enforces the code-quality rules in kit's `rules/tsx.md` and `rules/ts.md` that a pattern can decide, so review spends its reading on judgement. Built-in oxlint rules where they exist; the rest are a small JS plugin in `kit-lint/`.

Needs oxlint 1.97 or later (JS plugins are alpha upstream and not covered by semver) and Node 22 or later.

## Adopt

1. Copy `.oxlintrc.json` and `kit-lint/` to the project root.
2. `npm install -D oxlint`.
3. Add a script: `"lint": "oxlint"`. oxlint finds `.oxlintrc.json` in the directory it runs in.
4. Edit the settings block at the top of `.oxlintrc.json` (below).
5. Run it. Fix what it finds, or turn a rule off with a comment saying why.

Run the project's type checker separately. With Oxlint 1.98.0, none of the six enabled built-ins requires type information. The ten kit rules inspect syntax, paths and settings. For example, `kit/no-flag-props` reads a literal `boolean` annotation. It does not resolve a type alias. Plain `oxlint` can pass a string assigned to a number.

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
| `kit/no-text-props` | custom | `title`, `label`, `description` and similar typed `string` in a `.tsx` file. `aria-label` passed through is fine. |
| `kit/no-content-props` | custom | `renderX`, `xContent`, `xItems`, `xSlot`, or a `ReactNode`/`JSX.Element` prop other than `children`. |
| `kit/no-flag-props` | custom | `show*`/`hide*` booleans. |
| `kit/no-raw-colour` | custom | A string literal that is exactly a hex colour. |
| `kit/no-inline-spacing` | custom | `margin*`, `padding*`, `gap` with a fixed value in `style={{…}}`. Computed values are left alone. |
| `jsx-a11y/no-static-element-interactions`, `click-events-have-key-events` | built-in | `onClick` on a `div`, `span` or similar. |
| `react/no-array-index-key` | built-in | Array index as `key`. |
| `typescript/no-non-null-assertion`, `no-explicit-any` | built-in | `!` and `any`. |
| `kit/no-enum` | custom | `enum` and `const enum`. |
| `kit/ui-boundary` | custom | A UI primitive importing data access or app state. |
| `kit/layers` | custom | An import from a layer above, such as a module importing a page, or from a sibling folder of an isolated layer, such as one page importing another. |
| `kit/no-imperative-handle` | custom | `useImperativeHandle`: a caller driving a component's state through a ref. |
| `kit/no-derived-state` | custom | An effect with dependencies whose body only calls `setX(...)`, optionally behind `if`. Effects that also fetch, read storage or subscribe are left to review. |

The prop rules read every type member in a `.tsx` file, not only props types, so a data type kept in a component file can hit them. Move it to a `.ts` file.

## Scan coverage

This compares [scan.sh](../../scripts/scan.sh) with the [enabled rules](.oxlintrc.json) and [plugin](kit-lint/index.mjs) using Oxlint 1.98.0. Full means lint covers the construct the scan looks for in valid code. Partial means at least one form can still reach review through the scan alone. Missing means no enabled rule checks it.

| Scan check | Coverage | Lint rule and limits |
|---|---|---|
| `mode-prop` | Missing | A `mode` or `kind` union can select different surfaces. |
| `mirror-callback` | Missing | Trace the boolean callback to its caller. `kit/no-derived-state` checks setter calls inside effects. |
| `setter-in-context` | Missing | Check whether a context exposes a raw setter. |
| `declarations` | Missing | Count top-level declarations and check which concepts they serve. |
| `repeated-switch` | Missing | Count branches on the same name across the scan paths. |
| `several-components` | Partial | `react/no-multi-comp` can miss components returning an array via `map`. |
| `text-prop` | Partial | `kit/no-text-props` checks direct string members. Scan also matches `title: string \| null`. |
| `content-prop` | Partial | `kit/no-content-props` checks content names and direct node types. Scan also matches `icon: ReactNode \| null`. |
| `shape-flag` | Partial | `kit/no-flag-props` checks `show*` and `hide*`. Scan adds `with*` and `no*`. |
| `ref-handle` | Partial | `kit/no-imperative-handle` checks calls named `useImperativeHandle`. Scan also sees aliased imports. |
| `index-key` | Partial | `react/no-array-index-key` can miss `key={i}` in an `Array.from` mapper. Confirm that `i` is an index. |
| `raw-colour` | Partial | `kit/no-raw-colour` checks valid hex lengths outside theme files. Scan matches 3–8 hex digits, including in theme files. |
| `inline-style` | Partial | `kit/no-inline-spacing` checks fixed spacing. Scan includes other styles and computed values. |
| `click-on-static` | Partial | `jsx-a11y/no-static-element-interactions` and `jsx-a11y/click-events-have-key-events` can allow a clickable `li` with a key handler. |
| `any` | Partial | `typescript/no-explicit-any` catches explicit `any`. Scan also checks `as unknown as T`. |
| `enum` | Full | `kit/no-enum` checks enum declarations including `const enum`. |
| `non-null` | Full | `typescript/no-non-null-assertion` checks non-null assertions. |

[check-frontend.sh](../../scripts/check-frontend.sh) runs the full scan on the paths before `--`, then runs the optional project command after it. It preserves the command's output and exit status. Oxlint can exit 1 for both rule violations and configuration errors. Use the diagnostics to tell them apart.

Check candidates against project exceptions such as `allowProps` and `themeFiles`. Group evidence by cause when reporting findings. Keep lint for its wider syntax coverage and for `kit/ui-boundary`, `kit/layers` and `kit/no-derived-state`, which have no scan equivalent.

## Test scan and lint together

From the kit repository root, run the regression tests with Bash, Node 22+ and npm. They use a temporary project and the template above. No model call is needed.

```sh
npm exec --yes --package=oxlint@1.98.0 -- node --test plugins/kit/scripts/check-frontend.test.mjs
```

With `oxlint` already on `PATH`, run `node --test plugins/kit/scripts/check-frontend.test.mjs` directly.

To include [enforcement tests](../../scripts/frontend-enforcement.test.mjs), run the following with Git available. They exercise the compiler, lint, the scan wrapper, a fixture-only pre-commit hook and `land.sh` in disposable repositories. After a failed gate, retries must rerun the checks. Omitting the command blocks landing even after a correction commit. The tests also verify cleanup after success and the fast path for unrelated work. See [landing gates](../../references/landing.md#gates) for the limits of this protection.

```sh
npm exec --yes --package=oxlint@1.98.0 --package=typescript@5.9.3 -- node --test plugins/kit/scripts/*.test.mjs
```

## Test the plugin

In a temporary copy of this template with Oxlint installed, run `node --test kit-lint/rules.test.mjs`.
