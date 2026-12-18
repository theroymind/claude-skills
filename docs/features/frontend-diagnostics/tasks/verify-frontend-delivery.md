---
type: task
status: todo
feature: frontend-diagnostics
scope: medium
review: pending
depends_on: [evaluate-typed-lint]
summary: "Give adopting projects one required command for local checks, retries and CI."
created_at: 2026-12-18T05:00:13Z
updated_at: 2026-12-18T05:00:13Z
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

- [ ] One documented command runs the required checks before commit, on rebase retries and in required CI.
- [ ] Fixtures distinguish a real violation, missing prerequisites, skipped checks and clean input.
- [ ] Each required check can block independently. Advisory evidence stays visible without blocking.
- [ ] Projects without kit-lint or TypeScript can run their applicable checks.
- [ ] No workflow installs dependencies or hooks automatically.
