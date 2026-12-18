---
type: task
status: completed
feature: frontend-diagnostics
scope: large
review: done
depends_on: [validate-prop-traces]
summary: "Follow statically known JSX spreads and preserve uncertainty at overrides."
created_at: 2026-12-18T05:40:30Z
updated_at: 2026-12-18T06:03:21Z
---

# Follow a prop through a spread

Use the [first evaluation](../../../../plugins/kit/evals/results-summaries/composer-prop-traces.md) as a baseline. A confirmed transfer is evidence about source code. The tracer cannot say a button is rendered or clicked.

## Acceptance criteria

- [x] Follow simple props, rest exclusions and literal spreads including a renamed input to the receiving JSX attribute. Locate both native Close handlers.
- [x] Respect source order. Suppress overwritten transfers. Keep a plausible transfer possible through subsequent hops when a dynamic override intervenes. Report unresolved destinations and partial coverage.
- [x] Test unrelated synthetic cases including shadowing, excluded keys, overrides in both orders, repeated or recursive spreads and direct wiring.
- [x] Retain file selection, compiler errors, cycles, stable output and the 8,192 traversal budget. Bound spread expansion too.

## Verification

With the [pinned tools](../comparison.md#reproduce-the-composer-measurements), `node --test plugins/kit/scripts/trace-props.test.mjs` passed 15 tests. The [fixture](../../../../plugins/kit/evals/sources/prop-tracing/README.md) passed typecheck. Direct mutation of a local const bag had incorrectly preserved two transfers after reassignment of its handler. The regression now reports incomplete analysis and keeps two separate untouched render sites. A mutation through an arbitrary function can still escape detection.

Both ThreadPanel selections reached native onClick at IconButton:12 and :11. Comparing file, line, column and prop against `6b969b1` retained every multi-hop route. The first pass removed 24 / 38 one-step unknowns and added 9 / 0 routes. See the [reassessment](reassess-prop-traces.md) for the final comparison.

## Independent review

Both reviewers found false transfers after JSX children displaced a spread and a rest property was reassigned. Additional probes exposed writes through asserted and parenthesized aliases, reassigned props and a callback body under an overridden attribute. The original repros now remove the displaced destination or label it possible. The callback reference can remain local. Comment-only children and formatting retain the spread. Destructured defaults conservatively mark the path possible. Computed literal keys follow source order.

An explicit same-key transfer repeated by its own spread now survives a separate expansion exhausting the budget. The unrelated truncation warning remains visible. Both budgets are unchanged. The [tracer tests](../../../../plugins/kit/scripts/trace-props.test.mjs) include regressions.
