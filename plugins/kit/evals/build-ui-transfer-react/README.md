# Weaving studio

## Builder handoff

From the repository root, run the following on the preparation host.

```sh
scratch=$(mktemp -d)
sh plugins/kit/evals/build-ui-transfer-react/scaffold.sh "$scratch/project"
find "$scratch/project" -print
```

Transfer only the contents of that fresh project into an empty isolated builder workspace. Use request.md verbatim. The remaining files are CLAUDE.md, package.json, tsconfig.json and src/{Board,Button,main}.tsx. Check that the local convention is available in every condition. Install only the pinned project dependencies there. The build emits app.js for a page with an empty main element.

Keep the host filesystem, repository, Git history, private runner, logs and other runs inaccessible. For a kit condition, provide only its instructions and necessary runtime files from the selected revision. Exclude evals, including sources, even when a guidance link points there. Avoid a linked checkout or a plugin cache containing the full repo. During a follow-up supply only its parent snapshot and current prompt. A temporary directory alone cannot enforce read isolation.

## Private offline replay

Weaving is rehearsal only. Keep [these follow-ups](../sources/frontend-transfer/follow-ups.md), [results](../results-summaries/frontend-generation/rehearsal/SUMMARY.md) and the [original pilot](../results-summaries/frontend-generation/pilot/README.md) on the evaluation host. Exclude all weaving inputs from comparison.

Use Node 26.15.1, npm 11.21.3, Git, sh, which, agent-browser 0.45.0 on PATH with its browser already installed, and permission to bind loopback. Prepare disposable dependencies once outside Git. A local install with these versions is reusable.

```sh
deps=$(mktemp -d)
npm install --prefix "$deps" --ignore-scripts --no-audit --no-fund --no-save \
  typescript@5.9.3 esbuild@0.28.2 react@19.3.1 react-dom@19.3.1 \
  @types/react@19.3.4 @types/react-dom@19.3.0
export PATH="$deps/node_modules/.bin:$PATH"
node plugins/kit/evals/sources/frontend-transfer/replay.mjs
```

With the pinned dependencies already on PATH, both replays run offline. The default is React. To keep separate source snapshots, pass the framework and a **new** directory. Inspect the actual diff between any snapshot and its logged parent. Run the pilot separately with the same React dependencies.

```sh
scratch=$(mktemp -d)
runner=plugins/kit/evals/sources/frontend-transfer
node "$runner/replay.mjs" react "$scratch/react"
diff -ru "$scratch/react/batch" "$scratch/react/oak" || test $? = 1
node "$runner/pilot.mjs"
```

The [runner](../sources/frontend-transfer/replay.mjs) verifies the handoff inventory, absence of links and Git ancestry before linking dependencies beside the real tsc installation into disposable copies. It runs npm run check and npm run build for the starter, every working snapshot and every [negative control](../sources/frontend-transfer/cases.mjs). Each starts in a fresh project. Only the current snapshot’s files enter src. Only passing sources are exported. A control must compile and fail its specific browser observation. Use trusted fixtures only.

The [browser session](../sources/frontend-transfer/browser.mjs) serves each self-contained bundle on loopback. The pilot retains its original 12-order sequence. The [rehearsal](../sources/frontend-transfer/exercise.mjs) clicks named native buttons, checks rendered lines and control order after each step, and compares the method, path, order and exact JSON bodies received. It holds the first response for a separate repeat-click check on the initial board. It assumes immediate rendering and up to one second for an expected group of requests. Delayed background traffic, failure recovery, visual design and isolation of live participants require separate evidence.
