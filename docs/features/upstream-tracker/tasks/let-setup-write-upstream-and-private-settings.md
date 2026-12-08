---
type: task
status: open
feature: upstream-tracker
scope: medium
review: none
depends_on: [add-upstream-verbs-and-call-them-from-implement]
summary: setup asks for the upstream and whether notes are private, then writes tracker-config.json and runs tix init --private.
created_at: 2026-12-08T17:51:47Z
updated_at: 2026-12-08T17:51:47Z
---

# Let setup write upstream and private settings

## Description

`setup` asks which upstream the project has and whether its notes are private. For Linear it writes `.tix/tracker-config.json` with the provider and the state names it reads from `linear states --team T`. For private notes with no `.tix/`, it runs `tix init --private --docs DIR`. That option comes from task `init-a-private-vault` in `go-tix`, which must land first. No review: one skill and the README.

## Files

- plugins/kit/skills/setup/SKILL.md
- README.md
- CLAUDE_MD_TEMPLATE.md

## Acceptance criteria

- [ ] `setup` asks, as choice, which upstream the project has: Linear or none.
- [ ] For Linear, `setup` writes `provider` and `states` to `.tix/tracker-config.json`.
- [ ] `setup` reads the state names from `linear states --team T` and asks which two to use.
- [ ] `setup` asks, as choice, whether the project's notes are private.
- [ ] For private notes with no `.tix/`, `setup` runs `tix init --private --docs DIR`.
- [ ] `setup` leaves an existing `tracker-config.json` unchanged unless the user approves the diff.
- [ ] The README states the setup for a hobby repo and for a work repo.
