---
type: feature
status: in_progress
summary: "Explain differences between checkout, installation and project configuration without changing them."
created_at: 2026-12-18T03:26:47Z
updated_at: 2026-12-18T18:00:06Z
---

# Identify which kit instructions and checks are active

## Description

An agent can load an older skill or a project copy of a language rule. Before attributing behaviour to a model, give the reader a way to see which guidance and checks were available.

## Design

Start with a read-only comparison on disposable project copies. Compare content as well as version labels. Separate configured checks from commands proven to run. Show whether a difference is documented as a local override or still unexplained.

Prefer a reproducible procedure over a new command until we know how often the check is needed. Its output feeds the evaluation record.

## Out of scope

Reinstallation, automatic synchronization, writes to downstream projects, publishing local paths or private source, and a general plugin manager.

## Acceptance criteria

- [ ] A repeatable comparison identifies a stale skill and a differing project rule.
- [ ] The report distinguishes lint, typecheck and the advisory scan.
- [ ] A documented local override survives the comparison unchanged.
- [ ] The report identifies any version or command that could not be verified.
