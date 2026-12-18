---
type: task
status: completed
feature: frontend-diagnostics
scope: medium
review: pending
depends_on: [evaluate-typed-lint]
summary: "Give adopting projects one required command for local checks, retries and CI."
created_at: 2026-12-18T05:00:13Z
updated_at: 2026-12-18T05:31:01Z
---

# Make frontend verification reproducible

## Description

Document and exercise one project-owned verification command. Require the project's applicable typecheck, selected blocking lint, build and tests. Review failure propagation and the fallback in a disposable project. Keep adoption explicit and leave Git policies unchanged.

## Files

- plugins/kit/templates/oxlint/README.md
- plugins/kit/scripts/
- plugins/kit/references/landing.md
- plugins/kit/skills/review/SKILL.md

## Acceptance criteria

- [x] One documented command runs the required checks before commit, on rebase retries and in required CI.
- [x] Fixtures distinguish a real violation, missing prerequisites, skipped checks and clean input.
- [x] Each required check can block independently. Advisory evidence stays visible without blocking.
- [x] Projects without kit-lint or TypeScript can run their applicable checks.
- [x] No workflow installs dependencies or hooks automatically.

## Verification

The [adoption examples](../../../../plugins/kit/templates/oxlint/README.md#project-verification) supply the actual package scripts for disposable projects. From the checkout root with Node 22+, npm and the [pinned tools](../comparison.md#reproduce-the-composer-measurements) on PATH, use a temporary directory outside any installed dependency tree so parent packages cannot supply the missing helper.

```sh
node --test plugins/kit/scripts/verify-frontend.mjs
node --test plugins/kit/scripts/check-frontend.test.mjs plugins/kit/scripts/frontend-comparison.test.mjs
node --test plugins/kit/scripts/typed-lint.mjs
git diff --check
```

Passed 10 verification fixtures, 13 scan and comparison tests and 2 typed controls with zero skips. Diff check passed.

- `npm run verify` passed on one TSX file with typed lint off. A separate JSON lint report confirmed one file. The test imported the built output. A second passing run retained the scan's `mirror-callback` at line 2.
- Independent failures included TS2322 (exit 2), `kit(no-enum)` (1), unwritable build output TS5033 (2) and ERR_ASSERTION (1). Missing config and missing typed helper both failed setup (1). With typed lint selected, a floating promise blocked and an unsafe assertion warned without blocking.
- JavaScript lint, build and tests passed without kit-lint or a project compiler. The scan had no eligible files. This gives no TSX coverage.

Reviewed command forwarding and pending retries in `land.sh` by inspection. No worktree, hook or hosted CI run. Required CI and command selection remain project responsibilities. A successful chain alone cannot establish coverage of excluded files or checks after an earlier failure.

### Project configuration checks after review

Rerun the commands above with the pinned tools and a POSIX shell. All 14 verification fixtures, 2 typed controls and 13 scan and comparison tests passed without skips, including both missing-helper checks. The fixtures read the package scripts from the template.

- With a valid parent config selecting only `base.ts`, removing the package config previously let verification exit 0. Explicit `-p ./tsconfig.json` now gives TS5058 (1). The fixture build transpiles a named input with `--noCheck`. The compiler probe exports numeric 1 with a string annotation, so only typecheck blocks it with TS2322 (2). Removing `npm run typecheck &&` from the example in a disposable copy made the compiler regression test fail as expected (verify exited 0).
- Run `npm run lint -- -f json` and `npm run lint:typed -- -f json` in the nested fixture. Both counted two files before and after. Previously both exited 0 with no diagnostics. Both now report `eslint(no-debugger)` (1) from the nested config. Each command still reports Oxlint’s `NotFound` (1) without the root config. The typed script runs separately in this test because a plain lint failure stops the verification chain.
