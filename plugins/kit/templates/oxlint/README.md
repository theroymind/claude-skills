# oxlint template

Lint config that enforces the code-quality rules in kit's `rules/tsx.md` and `rules/ts.md` that a pattern can decide, so review spends its reading on judgement. Built-in oxlint rules where they exist; the rest are a small JS plugin in `kit-lint/`.

Needs oxlint 1.97 or later (JS plugins are alpha upstream and not covered by semver) and Node 22 or later.

## Adopt

1. Copy `.oxlintrc.json` and `kit-lint/` to the project root.
2. `npm install -D oxlint`.
3. Add a script: `"lint": "oxlint"`. oxlint finds `.oxlintrc.json` in the directory it runs in.
4. Edit the settings block at the top of `.oxlintrc.json` (below).
5. Run it. Fix what it finds, or turn a rule off with a comment saying why.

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

## Test the plugin

`node --test kit-lint/` with oxlint installed.
