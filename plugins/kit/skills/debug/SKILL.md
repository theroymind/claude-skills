---
name: debug
description: Root-cause debugging. Use when a test, build or behaviour that worked now fails, or an unexpected error appears.
---

# Debug

When something breaks, stop feature work and keep evidence: error output, logs and repro steps. Build nothing on failing test or broken build.

## Steps

1. **Reproduce.** Make it fail on demand with repository's focused-test command. Run failing test alone to rule out other tests. When it won't reproduce, find which type of failure it is (Won't reproduce).
2. **Localize.** Find failing layer: UI, API, database, build tooling, external service, or test itself. For regression, run `git bisect run <focused test command>` between known-good commit and `HEAD`.
3. **Reduce.** Strip code, config and input down to smallest case that still fails.
4. **Fix root cause.** Fix where cause is, not where it shows: when list shows duplicate rows, fix query that produces them, not UI. When test is wrong and code is right, fix test. Never skip it. Keep fix free of unrelated changes.
5. **Guard.** Add regression test that fails without fix and passes with it.
6. **Verify.** Run focused test, full suite and build. Check original scenario end to end. Remove temporary logging, and any log that holds sensitive data. Keep error boundaries and error logging that records request context.

## Won't reproduce

- **Timing.** Add timestamps around suspect area, widen race windows with delays, run under load.
- **Environment.** Compare runtime versions, OS, environment variables and data (empty versus populated). Try clean environment such as CI.
- **State.** Look for state leaking between tests or requests: globals, singletons, shared caches. Run scenario alone, then after other operations.
- **Random.** Add targeted logging and alert on error signature. Record conditions. Come back when it recurs.

## Done when

You can state root cause, regression test exists, and full suite and build pass.
