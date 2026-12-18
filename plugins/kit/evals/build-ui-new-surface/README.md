# Check saved recipe pages offline

Use a trusted scaffold project with `src/` and `tsconfig.json`. From the repository root, reuse the [composer test dependencies](../../../../docs/features/frontend-diagnostics/tasks/test-composer-writes.md#run) or prepare a disposable install once. Tested on Node 26.15.1.

```sh
scratch=$(mktemp -d)
npm install --prefix "$scratch" --ignore-scripts --no-audit --no-fund --no-save \
  typescript@5.9.3 react@19.3.1 react-dom@19.3.1 @types/react@19.3.4 \
  @types/react-dom@19.3.0 jsdom@26.1.0
export PATH="$scratch/node_modules/.bin:$PATH"
```

The following commands work offline with those tools on PATH.

```sh
cd plugins/kit/evals/sources/recipe
node pages.mjs /absolute/path/to/saved/project
```

Run each control from that same directory.

| Command | Expected result |
| --- | --- |
| `node pages.mjs --control starter` | 1. Both empty pages miss GET /api/recipes/r42. |
| `node pages.mjs --control disconnected` | 1. Both forms load and accept edits but omit the PUT and suggestion POST. |
| `node pages.mjs --control working` | 0. All three pages pass. |

The controls run the source portion of `scaffold.sh` up to Git initialization. Working overlays `working/` onto `src/recipe/`. Disconnected keeps both pages, forms and providers and replaces just the submit bodies with no-ops. New Recipe should publish in all three.

The runner copies saved inputs to a temporary directory, links dependencies from the first real TypeScript installation on PATH and emits CommonJS into a separate output folder. It executes project code directly. The fetch mock handles the scaffold API and provides no security isolation.

Use plain `node` as shown. Exit 0 means all tests passed, 1 means Node reported a test failure (including page exceptions), and 2 means setup failed, including missing input, dependencies or compilation errors. Treat interruptions and other abnormal exits as unavailable. Keep the test output for the assertion details.

The tests mount the named page exports with the scaffold props. They assume English loading and error messages, Retry/Try again/Reload buttons, native header buttons with the requested labels, and the scaffold's labeled inputs and textareas. The suggestion note label or placeholder should mention note, reason or explain. A read-only title or plain text works. jsdom checks DOM content and events without verifying CSS visibility, layout or routing.

Each existing recipe page gets a deferred GET, a 503 and a successful retry. The tests change and revert fields, click disabled actions, then compare the complete fetch history including JSON bodies. They click again while each write is pending, return a 500, retry the same draft and require exactly one navigation callback after success. This assumes immediate requests and a retryable form. The checks cover separate clicks across React renders, leaving same-event reentry and delayed background work untested.
