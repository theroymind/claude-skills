---
type: task
status: completed
feature: frontend-diagnostics
scope: medium
review: pending
depends_on: [assign-frontend-checks]
summary: "Keep real violations visible without rejecting business data or local UI behaviour."
created_at: 2026-12-18T05:00:13Z
updated_at: 2026-12-18T05:28:27Z
---

# Calibrate local Oxlint rules

## Description

Use the [reproduced conflicts](../../../frontend-quality-handoff.md#composition-lint-audit) and [effects](../comparison.md#effects) as paired tests. Prefer built-ins when they cover the intended pattern. Review scope resolution and exceptions because narrowing a rule can hide a real violation. Keep project overrides intact.

## Files

- plugins/kit/templates/oxlint/
- plugins/kit/scripts/frontend-comparison.test.mjs
- plugins/kit/scripts/frontend-enforcement.test.mjs

## Acceptance criteria

- [x] Real component inputs trigger the prop rules. Unrelated contract fields stay clear.
- [x] A renamed React setter copying derived emptiness is detected. DOM focus, storage and fetch stay clear.
- [x] Local dialog context passes. Configured data and layer imports still fail.
- [x] Colour checks distinguish an anchor fragment from a colour.
- [x] Handle guidance covers direct wiring and scoped providers. React aliases work.
- [x] Both composer trees and the plugin tests show the effect of each change.

## Planned policy change

Remove the default blanket `src/**/*Context` ban so dialog parts can import their own context. This also permits app contexts outside restricted paths. Projects can name those paths explicitly in `ui.forbiddenImports`. Keep all severities, data restrictions and layer checks.

## Verification

Oxlint 1.98.0, 16 rules at error. Compared JSON by file, rule, line and column against `f9ab8fb`. Both runs on the original composer returned 1 for lint errors across 30 files. Both runs on the reworked composer returned 0 across 90 files, with zero hits for every rule.

| Original composer | Baseline | Calibrated |
|---|---:|---:|
| kit/no-text-props | 5 | 4 |
| kit/no-derived-state | 3 | 2 |
| kit/no-flag-props | 14 | 14 |
| kit/no-content-props | 5 | 5 |
| kit/no-imperative-handle | 1 | 1 |
| kit/no-raw-colour | 16 | 16 |
| kit/no-inline-spacing | 13 | 13 |
| react/no-multi-comp | 3 | 3 |
| react/no-array-index-key | 2 | 2 |
| jsx-a11y/click-events-have-key-events | 2 | 2 |
| jsx-a11y/no-static-element-interactions | 2 | 2 |
| typescript/no-non-null-assertion | 2 | 2 |
| kit/no-enum, kit/ui-boundary, kit/layers, typescript/no-explicit-any (each) | 0 | 0 |
| Total | 68 | 66 |

No new locations. Inspected both removals in `before/src`.

- `composer/ComposerToolbar.tsx:7` declares a toolbar item record. Its label belongs to an array element. The four flags and extra items on the toolbar itself still fail.
- `banner/AppBanner.tsx:33` calculates remaining days using `Date.now()`. This still merits review for stale values. The rule leaves clock reads and other arbitrary calls unclassified. `composer/ComposerContext.tsx:72,88` still reports the initial text copy and derived emptiness. Both `forwardRef` calls sharing MessageComposerProps yield five flag and three content hits in total.

The six boolean cases now have one lint miss (a boolean alias) and zero false positives. Imported inputs, indirect JSX returns and inherited fields remain gaps. Both setter names trigger on the derived copy. Focus, storage and fetch stay clear. The narrower built-in missed composer emptiness and the broader one reported loading before fetch in the [comparison](../comparison.md#effects). Ownership and provider scope still need review.

### Reproduce

Use the [comparison setup](../comparison.md#reproduce-the-composer-measurements) for pinned dependencies above fresh copies. From the checkout root with `kit` and `scratch` set as there, run the following. Expect 13 script tests and 75 plugin tests to pass. The initial paired plugin run reproduced 20 failures in 66 tests before implementation.

```sh
export PATH="$scratch/node_modules/.bin:$PATH"
git diff --check
node --test plugins/kit/scripts/check-frontend.test.mjs plugins/kit/scripts/frontend-comparison.test.mjs
copy=$(mktemp -d "$scratch/plugin.XXXXXX")
cp -R "$kit/templates/oxlint/." "$copy"
(cd "$copy" && node --test kit-lint/rules.test.mjs)
for tree in before after; do
  for version in base current; do
    dest=$(mktemp -d "$scratch/composer.XXXXXX")
    cp -R "$kit/evals/sources/composer/$tree/." "$dest"
    if [ "$version" = base ]; then
      git archive f9ab8fb:plugins/kit/templates/oxlint | tar -x -C "$dest"
    else
      cp -R "$kit/templates/oxlint/." "$dest"
    fi
    (cd "$dest" && oxlint -f json src) > "$scratch/$tree-$version.json"
    echo "$tree $version $?"
  done
done
```

The enforcement fixture now uses a component. Running the wrapper on its source in isolation returned 1 with one line-one `shape-flag` candidate and one `kit/no-flag-props` error. Worktree enforcement, typed lint and separate typechecks were outside this run.

### Review fixes, 18 December 2026

Direct JSX returns inside control flow count only for the enclosing function. Defaulted inputs work on components and inline `forwardRef` callbacks. Lookup respects type and value shadowing, merged interfaces and React’s `default as` import. The effect rule skips local React `useRef` reads through `.current` in guards and values. A shadowing parameter’s ordinary `current` property still triggers the copy check. Ref aliases through assignments and indirect JSX returns remain outside this syntax check.

Repeat the commands above with the new tests. For the red run, copy only the updated `rules.test.mjs` over the pre-repair template in scratch. That run failed 30 of 114 tests. The repaired copy passed all 114, both script suites passed all 13, and `git diff --check` passed. The modified AppBanner regained three errors, the branch/switch/default and merged/shadow/same-name groups regained nine each, and each React probe regained three. The DOM measurement example passed typecheck and lint.

Both composer copies passed `tsc --noEmit -p .`. Oxlint 1.98.0 matched every pre-repair file, rule, line and column (66 errors before, exit 1, zero after, exit 0). Compared with `f9ab8fb`, only the two historical removals above remain. Toolbar lines 14–18 still fail and the item label at line 7 stays clear.
