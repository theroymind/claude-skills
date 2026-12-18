---
type: task
status: completed
feature: frontend-diagnostics
scope: medium
review: none
depends_on: [assess-enforcement-gaps]
summary: "Compare stricter promise warnings with observed failures across callback styles."
created_at: 2026-12-18T14:55:05Z
updated_at: 2026-12-18T14:59:00Z
---

# Check what happens when a request fails

**Recommendation.** Keep the [existing opt-in checks](../../../../plugins/kit/templates/oxlint/README.md#optional-typed-lint). The stricter pair is useful for a project audit. A shared syntax warning or mandatory block callbacks would add noise to working code. The [TypeScript guidance](../../../../plugins/kit/rules/ts.md#promises) now asks who handles the rejection and defers to project conventions. No new helper, formatter setting, scan rule or gate.

## Runtime controls

The [test at `5d83ab8`](../../../../plugins/kit/scripts/typed-lint.mjs) compiles 13 callbacks, runs each in a fresh Node process with strict unhandled rejections and checks the typed warnings separately. Six rejections escaped, five reached the reporter and two callbacks did no asynchronous work.

| Experiment | Escaped failures found out of 6 | Warnings on the other 7 |
|---|---:|---:|
| Strict floating and misused promises | 4 | 1 |
| Same checks plus a syntax warning | 5 | 3 |
| Same typed checks with concise `void` bodies changed to blocks | 5 | 2 |

Typed lint missed `() => void request()` and a rejection handler that rethrew. It warned on a block calling an operation that caught and reported its own failure. Both alternatives found the concise discard and also flagged the internally handled concise call. The syntax warning added a synchronous call. Changing the bodies left every runtime outcome unchanged. All three approaches missed the rethrow. A handler can reject the next promise in a chain.

## Composer results

Median milliseconds from three fresh processes per command on macOS arm64 with Node 26.15.1. Counts include only promise diagnostics. The 66 / 0 plain errors and 2 / 3 typed assertion warnings retained their locations. The current opt-in run treats floating promises as errors. Both promise rules were warnings in the separate audit.

| Command | Original, 30 files | Reworked, 90 files | Promise reports, original / reworked |
|---|---:|---:|---:|
| Independent typecheck | 340 | 357 | — |
| Plain lint | 92 | 93 | — |
| Current opt-in | 108 | 108 | 5 / 0 |
| Strict audit | 118 | 121 | 8 / 3 |
| Audit plus syntax warning | 120 | 121 | 10 / 5 |
| Audit on block copies | 119 | 118 | 10 / 5 |

- With `fetch` stubbed to reject, calling `sendTyping` exited 1 under strict Node in both copies. The audit caught both [original](../../../../plugins/kit/evals/sources/composer/before/src/api.ts#L74) and [reworked](../../../../plugins/kit/evals/sources/composer/after/src/api.ts#L91) discards.
- The other additions were two original send buttons and the reworked Input and Schedule. Both alternatives added the same four further sites, two in MessageComposer and one each in Send and Submit. They lead to [one send operation](../../../../plugins/kit/evals/sources/composer/before/src/composer/ComposerContext.tsx#L100) and [one submit operation](../../../../plugins/kit/evals/sources/composer/after/src/composer/state/composerStore.ts#L115). Both catch request failures. With a rejecting submit function, the reworked store kept the draft, recorded an error and cleared the pending flag. These checks cover that failure path only.

## Reproduce

Use the [pinned scratch setup](../comparison.md#reproduce-the-composer-measurements). Run `export PATH="$scratch/node_modules/.bin:$PATH"` and `node --test plugins/kit/scripts/typed-lint.mjs` from the checkout root. In each temporary composer use `tsc --noEmit`, `oxlint -f json src` and the [current typed flags](../../../../plugins/kit/templates/oxlint/README.md#optional-typed-lint) with JSON output. For the audit, save the following as `audit.json` beside the template and run `oxlint --type-aware -c audit.json -f json src`. Explicit config is suitable here because each fixture has one scope.

```json
{
  "extends": ["./.oxlintrc.json"],
  "rules": {
    "typescript/no-floating-promises": ["warn", { "ignoreVoid": false }],
    "typescript/no-misused-promises": "warn",
    "typescript/no-unsafe-type-assertion": "warn"
  }
}
```

For the block comparison, change only `() => void send()` and `() => void submit()` to `() => { void send(); }` and `() => { void submit(); }` in separate copies. Typecheck and repeat the audit.

For the syntax comparison, keep the sources unchanged. Save this disposable plugin as `$scratch/trial.mjs`. The method names and argument counts cannot establish a valid handler or a promise return type.

```js
function create(context) {
  return {
    ArrowFunctionExpression({ body }) {
      if (body.type !== "UnaryExpression" || body.operator !== "void") return;
      const call = body.argument;
      if (call.type !== "CallExpression") return;
      const method = call.callee.property?.name;
      if (method === "catch" && call.arguments.length > 0) return;
      if (method === "then" && call.arguments.length > 1) return;
      context.report({ node: call, message: "Check who handles failure." });
    },
  };
}
export default { meta: { name: "trial" }, rules: { discard: { create, meta: { schema: [] } } } };
```

Save this as `syntax.json` beside each `audit.json` and run `oxlint --type-aware -c syntax.json -f json src`.

```json
{
  "extends": ["./audit.json"],
  "jsPlugins": ["../trial.mjs"],
  "rules": { "trial/discard": "warn" }
}
```

All 62 [selected script tests](../../../frontend-quality-handoff.md#verify-enforcement), 114 plugin tests and five isolated command and hook-body checks passed. Both composer versions, their block copies and the tracer fixture passed typecheck. The nine worktree tests were excluded. No downstream projects or model runs were involved.
