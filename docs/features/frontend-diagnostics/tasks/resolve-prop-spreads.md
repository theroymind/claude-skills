---
type: task
status: in_progress
feature: frontend-diagnostics
scope: large
review: pending
depends_on: [validate-prop-traces]
summary: "Follow statically known JSX spreads and preserve uncertainty at overrides."
created_at: 2026-12-18T05:40:30Z
updated_at: 2026-12-18T05:40:30Z
---

# Follow a prop through a spread

Use the [first evaluation](../../../../plugins/kit/evals/results-summaries/composer-prop-traces.md) as a baseline. A confirmed transfer is evidence about source code. The tracer cannot say a button is rendered or clicked.

## Acceptance criteria

- [ ] Follow simple props, rest exclusions and literal spreads including a renamed input to the receiving JSX attribute. Locate both native Close handlers.
- [ ] Respect source order. Suppress overwritten transfers. Keep a plausible transfer possible through subsequent hops when a dynamic override intervenes. Report unresolved destinations and partial coverage.
- [ ] Test unrelated synthetic cases including shadowing, excluded keys, overrides in both orders, repeated or recursive spreads and direct wiring.
- [ ] Retain file selection, compiler errors, cycles, stable output and the 8,192 traversal budget. Bound spread expansion too.
