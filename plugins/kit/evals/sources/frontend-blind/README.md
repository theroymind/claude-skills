# Blind frontend case

Evaluation host only. Keep this directory, its history, other runs and all logs outside participant access. Use [stage.mjs](stage.mjs) to export one assignment. Running a builder from this checkout would expose the answers.

The guidance checkpoints are `d9f531e` and `f36f155`. The case was created after both. [Isolation checks](isolation.mjs) search their guidance for the subject, names and endpoint. Neither version contains the request. The only reused browser code is the [loopback server and agent-browser session](../frontend-transfer/browser.mjs). No rehearsal request, implementation, expected value or result enters this comparison.

## Reproduce offline

From the repository root use Node 26.15.1, npm 11.21.3, Git, agent-browser 0.45.0 with Chrome installed, and permission to bind loopback. Prepare separate dependency trees once, outside Git. Installation needs a populated cache or registry access. The replay checks direct versions. Keep the resolved installs for the protocol freeze since the package files alone leave transitive versions open.

```sh
set -e
bench=plugins/kit/evals/sources/frontend-blind
work=$(mktemp -d)
for fw in react vue; do
  mkdir "$work/$fw"
  cp "$bench/starter/$fw/package.json" "$work/$fw/"
  npm install --prefix "$work/$fw" --ignore-scripts --no-audit --no-fund
done
```

With dependencies available, the following commands need no model or registry. For an existing install, substitute its directory containing node_modules for `"$work/$fw"`. The optional snapshot output directory must be new.

```sh
node "$bench/isolation.mjs"
for fw in react vue; do
  node "$bench/replay.mjs" "$fw" "$work/$fw" "$work/$fw-sources" > "$work/$fw.log"
  grep -E '^(Input|Passed|Rejected|Project checks)' "$work/$fw.log" > "$work/$fw-results"
done
diff -u "$work/react-results" "$work/vue-results"
```

Each starter, working snapshot and planted defect gets a fresh project with the original configuration. Only this trusted host replay links dependencies. React uses strict TypeScript and esbuild. Vue uses ESLint with essential Vue rules, vue-tsc and Vite. Both require the project Button with a plain text label for translation extraction. Neither project adopts the optional Oxlint template. Check convention use separately when reading the source.

## What the checks exercise

Both frameworks use the same [request](request.md), [changes and parent map](changes.mjs), [browser assertions](exercise.mjs) and [negative controls](reference.mjs). Two initial implementations store edits in different places. One keeps them in each editor, the other in the parent. Only the latter supplies the working reference sequence.

| Step | Input | Observation |
|---|---|---|
| original | starter | Independent cuts, exact minimum, one-second floor, reset, repeated export before a response |
| minimum | original | Both birds change at the new boundary while Surf keeps its old limit |
| footer | original | Reverse action order and preserve each target |
| total | original | Count and sum eligible cuts, skip short ones and disable an empty reel |
| move | original | Move just one control without changing the other two layouts |
| reel | move | Repeat the total change after the layout change |
| insert | reel | Add a member in the middle, including its contribution and request |
| approval | insert | Require a current approval on both paths, clear it on a changed cut and preserve it across unrelated edits |
| header | approval | Grant and revoke from either location with one pressed state |

The browser checks rendered text, native actions and order, disabled and pressed states, and all siblings after each click. The server compares method, path and exact JSON bodies in sequence. At unequal starts the full reel must send Curlew 1/4, Nightjar 2/3, Plover 0/5 and Surf 3/2 (start/length). Approval alone cannot make a short clip eligible. Every planted defect must compile and fail its named browser assertion. A browser crash or compiler error fails the replay.

The checks assume immediate updates, successful local requests and up to one second for each expected group of requests. They do not measure delayed background traffic, failure recovery, visual quality or the cost of maintenance.

## Export one assignment

Run only on the preparation host. Supply a fresh, opaque destination outside Git. For a builder select `none`, `current` or `revised`. The project contents stay identical. Only the last two include support files, copied as individual blobs from the assigned revision. The scanner uses its own configuration and plugin code under support. Links to excluded evaluation material remain unavailable.

```sh
node "$bench/stage.mjs" react build none "$work/01"
```

Transfer only the resulting directory into an isolated workspace. Start in project, use request.md verbatim and make CLAUDE.md available. Provide only the assigned tools and a clean local dependency install. Keep the paths and command line used on the preparation host private.

For a change, `runs` is one participant's host archive of complete src trees indexed by step. Never use the offline reference exports as comparison inputs. Keep review fixes separately. The exporter chooses the parent, restores unchanged project files and writes only the current prompt to request.md. No support, condition, initial prompt, history or other snapshot accompanies it. Inspect the source itself for disclosures before transfer.

```sh
node "$bench/stage.mjs" react move "$runs" "$work/02"
```

After retrieving and inspecting the resulting src tree, check that tree alone on a trusted evaluation host. For example, with the new tree saved as `$runs/move`, run the following.

```sh
node "$bench/replay.mjs" react "$work/react" "$runs/move" move
```

Use `original` for the initial submission. Substitute `vue` and the Vue dependency directory for the paired case. The snapshot reader accepts nested TS, TSX, JS, JSX, Vue and CSS files. It refuses links, hidden metadata, dependency trees and changed entry points or Button files. Inspect the original project for changes outside src separately.

## Access limits

The macOS probe checks all three builder conditions and all eight changes per framework. Distinct synthetic source trees identify the selected parent. The test checks file contents, support blob identities, refusal to reuse a destination and rejection of a linked source. A read-only sandbox-exec child must read every assigned file byte for byte. Another child under the same policy must get an explicit permission error and no bytes for each private file, including prompts, references, checks, Git metadata, other inputs and adjacent logs. On other platforms `node "$bench/isolation.mjs" --inventory-only` skips access checks.

An export alone leaves the host readable. The probe tests local file access under its own policy. Repeat the checks in the actual session environment, including installed guidance, shared temporary files, shell and patch writes, npm, scanner execution, network and other tools. See the [pilot preflight gaps](../../results-summaries/frontend-generation/pilot/SUMMARY.md#protocol-defects-to-resolve-before-freeze). The replay establishes no live instruction reads, blinding of a reader or advantage for any condition.
