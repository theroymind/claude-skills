# Review profile

Project's review profile tells `review` what project adds to four lenses: its own rules, where pull request's context and ticket come from, and how findings get posted. Profile names project's files, skills and commands and copies none of them, so each rule keeps one home.

## Applying it

- **Lenses.** For each row whose pattern matches changed file, read what it names and walk change once more with those rules as extra lens. When row names skill or agent, run it on change and treat its findings as candidates. Every candidate goes through Verify like any other.
- **Exceptions win.** Where profile says project differs from kit default, project's rule holds.
- **Tests.** Profile's test conventions and coverage bar set what Tests sized to risk asks for.
- **Decisions.** Where choices already made for piece of work are recorded. Verify drops finding that reverses one.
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

## Exceptions

Where this project departs from a kit default.

## Posting

The skill or command that posts chosen findings to the forge, and its limits.
```
