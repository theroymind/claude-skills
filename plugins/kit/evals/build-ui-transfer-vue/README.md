# Weaving studio in Vue

## Builder handoff

Run on the preparation host from the repository root.

```sh
scratch=$(mktemp -d)
sh plugins/kit/evals/build-ui-transfer-vue/scaffold.sh "$scratch/project"
find "$scratch/project" -print
```

Transfer only those nine files to an empty isolated workspace. Expect CLAUDE.md, package.json, tsconfig.json, eslint.config.mjs, vite.config.mjs, request.md and src/{Board.vue,Button.vue,main.ts}. Use request.md verbatim and make CLAUDE.md available in every condition. Install the pinned project dependencies there.

Follow the [React isolation procedure](../build-ui-transfer-react/README.md#builder-handoff). A fresh directory checks inventory only. Deny access to the host, repository, history, evals, logs and other runs. Supply only the selected guidance and necessary runtime files for kit conditions. Keep this README and all private sources on the host. Give each maintainer only their input snapshot and current [prompt](../sources/frontend-transfer/follow-ups.md). Keep all weaving material out of the blind comparison.

## Private offline replay

Use the [React host prerequisites and browser limits](../build-ui-transfer-react/README.md#private-offline-replay). Prepare separate disposable dependencies outside Git. The install needs registry access or a populated cache. Keep the resolved install fixed across Vue runs because direct pins leave transitive versions open.

```sh
deps=$(mktemp -d)
cp plugins/kit/evals/build-ui-transfer-vue/starter/package.json "$deps/"
npm install --prefix "$deps" --ignore-scripts --no-audit --no-fund
PATH="$deps/node_modules/.bin:$PATH" node plugins/kit/evals/sources/frontend-transfer/replay.mjs vue
```

For source diffs, append a new directory after `vue`, as in the [React instructions](../build-ui-transfer-react/README.md#private-offline-replay). Compare each output with the parent printed by the runner. Both frameworks use the same [cases and negative controls](../sources/frontend-transfer/cases.mjs) and [browser checks](../sources/frontend-transfer/exercise.mjs). See the [paired results](../results-summaries/frontend-generation/rehearsal/SUMMARY.md).

## Setup differences

- Both start with a heading, a native button wrapper and strict TypeScript 5.9.3. Both require a text label for translation extraction. Vue 3.5.47 forwards attributes and listeners to the root button and ignores slot content. React types exclude children. Check convention use separately from browser behaviour.
- Vite 8.4.3 and @vitejs/plugin-vue 6.1.1 compile single-file components into dist/app.js for the same empty main element. React uses esbuild and emits app.js. Neither starter supplies a station. The private [Vue composable](../sources/frontend-transfer/vue/useStation.ts) uses a computed count. The [React hook](../sources/frontend-transfer/react/useStation.ts) derives the same count during render.
- Vue adds two configuration files and extra diagnostics. ESLint 10.17.0 runs eslint-plugin-vue 10.9.2 essential rules with vue-eslint-parser 10.5.1 and @typescript-eslint/parser 8.75.0. Board and Button retain the starter names. vue-tsc 3.4.1 checks scripts and templates. React runs tsc alone. Neither uses kit lint defaults. These differences can affect editing effort even when orders match.
- The browser checks immediate previews and successful local requests. They leave visual quality, delayed traffic, failure recovery and maintainability unassessed.
