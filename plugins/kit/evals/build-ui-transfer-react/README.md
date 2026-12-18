# Weaving studio

## Builder handoff

From the repository root, run the following on the preparation host.

```sh
scratch=$(mktemp -d)
sh plugins/kit/evals/build-ui-transfer-react/scaffold.sh "$scratch/project"
find "$scratch/project" -print
```

Transfer only the contents of that fresh project into an empty isolated builder workspace. Use request.md verbatim. The remaining files are CLAUDE.md, package.json, tsconfig.json and src/{Board,Button,main}.tsx. Check that the local convention is available to the builder in every condition. Install only the pinned project dependencies there. The build emits app.js for a page with an empty main element.

Keep the host filesystem, repository, Git history, private runner, logs and other runs inaccessible. For a kit condition, provide only its instructions and necessary runtime files from the selected revision. Exclude evals, including sources, even when a guidance link points there. Avoid a linked checkout or a plugin cache containing the full repo. During a follow-up supply a fresh copy of the original implementation and only the selected prompt. Keep the same isolation. A temporary directory alone cannot enforce read isolation.

## Private offline replay

The comparison uses fresh builds and only the three prompts in changes.mjs. Exclude both pilot builds, their edits and the fourth prompt from all comparison inputs and scores. The [pilot hand check](../results-summaries/frontend-generation/pilot/README.md) uses separate saved sources. Keep that directory and pilot.mjs on the evaluation host.

Use Node 26.15.1, npm 11.21.3, Git, sh, which, agent-browser 0.45.0 on PATH with its browser already installed, and permission to bind loopback. Prepare disposable dependencies once outside Git. A local install with these versions is reusable.

```sh
deps=$(mktemp -d)
npm install --prefix "$deps" --ignore-scripts --no-audit --no-fund --no-save \
  typescript@5.9.3 esbuild@0.28.2 react@19.3.1 react-dom@19.3.1 \
  @types/react@19.3.4 @types/react-dom@19.3.0
export PATH="$deps/node_modules/.bin:$PATH"
node plugins/kit/evals/sources/frontend-transfer/replay.mjs
```

Replay verifies the handoff inventory, absence of links and Git ancestry, then links the dependencies beside the real tsc installation into a disposable copy. It runs npm run check and npm run build for the starter and every control. It needs no package downloads, external services or model. Use trusted fixtures only.

The shared [browser check](../sources/frontend-transfer/browser.mjs) accepts a self-contained browser script and expected counts. It serves the script on loopback, clicks named buttons in a dedicated session and compares rendered lines and received orders at lengths 1–4. It assumes immediate rendering, an order within one second and buttons enabled again after success. It checks requests to this server during the interaction. It does not cover delayed background traffic, visual design or error recovery.

The [private changes](../sources/frontend-transfer/changes.mjs) pair each prompt with explicit expected observations and a control formula. Replay records the working orders once and prints that same baseline beside each independently rebuilt change. Each must pass for all stations. A disconnected order must fail on missing traffic. Applying each new formula to both yarns must fail on an unaffected station. Any unexpected outcome exits nonzero. These controls establish behaviour only. Assess design, maintenance effort and instruction use separately.
