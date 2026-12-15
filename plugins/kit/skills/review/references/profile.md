# Review profile

Project's review profile tells `review` what project adds to four lenses: its own rules, where pull request's context and ticket come from, and how findings get posted. Profile names project's files, skills and commands and copies none of them, so each rule keeps one home.

## Applying it

- **Lenses.** For each row whose pattern matches changed file, read what it names and walk change once more with those rules as extra lens. When row names skill or agent, run it on change and treat its findings as candidates. Every candidate goes through Verify like any other.
- **Exceptions win.** Where profile says project differs from kit default, project's rule holds.
- **Tests.** Profile's test conventions and coverage bar set what Tests sized to risk asks for.
- **Decisions.** Where choices already made for piece of work are recorded. Verify drops finding that reverses one.
- **Drive.** Project's driver ([driver](../../../references/driver.md)). `spec` reads it to choose criterion kinds, verifier to prove Drive checks, and reviewer to reproduce Bug.
- **Exemplars.** Code to copy shape from, and code never to copy from. Finding that change copied from never-copy path names exemplar as its Fix. `orchestrate` puts exemplars in implementor's brief.
- **Reviewers.** Harness that runs one reviewer, such as Correct on another vendor's model. `orchestrate` uses it when session can launch that harness, else its default.
- **Context, Ticket, Posting.** Read by [pull requests](pull-request.md).
- **Missing targets.** When profile names file, skill or command that does not exist, give it one line in report and carry on without it.

Every section is optional. Profile with only Lenses is complete.

## Template

```markdown
# Review profile

## Context

The command or skill that loads a pull request's context, and what it returns.

## Ticket

Where tickets live, and how to fetch one by its id.

## Decisions

Where the decisions already made for a ticket or feature are recorded, such as a section of its plan.

## Lenses

| Applies to | Read | Notes |
|---|---|---|
| `**/*.rb` | `.agents/rules/backend/global.md` | |
| `app/javascript/**` | the `frontend-reviewer` agent | Pass it the base sha. |

## Tests

How specs are run, and the coverage bar a change is held to.

## Drive

The skill, suite or command that drives the running app, where a kept script goes or that scripts stay scratch, where evidence lands, and what it cannot reach.

## Exemplars

| Applies to | Copy from | Never copy from |
|---|---|---|
| `src/modules/**` | `src/modules/reviews/` | `src/legacy/**` |

## Reviewers

| Reviewer | Harness |
|---|---|
| Correct | `codex` |

## Exceptions

Where this project departs from a kit default.

## Posting

The skill or command that posts chosen findings to the forge, and its limits.
```
