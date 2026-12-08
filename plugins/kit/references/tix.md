# tix

The commands behind the tracker verbs the kit's skills name, for a project whose tracker is tix (a `.tix/config.yml` at the repo root). Another tracker that `CLAUDE.md` names has its own commands for the same verbs.

## Read

| Verb | tix |
|---|---|
| list notes | `tix ls --all` for tickets, `tix doc ls` for docs, `tix ls --type T` for the docs of one type |
| notes near a note | `tix context REF` |
| show a note | `tix show REF`, which numbers the criteria |
| show a task with its feature | `tix show REF --with-parent` |
| ready tasks of a feature | `tix ready --parent FEATURE`, which lists each task's `scope` and `review`. A draft stays out of it |
| unticked criteria | `tix ac ls --open REF` |
| open hand checks | `tix ac hand`, one `REF N TEXT` per line, each closed with `tix tick REF N` |
| recorded requests | `tix show REF --json` on each started feature, and on each of its tasks when its `delivery` is `stack`: the `request` property holds the URL |
| path of a note | `tix path REF`, for a ticket or a doc |
| lint | `tix lint REF...` |

## Write

| Verb | tix |
|---|---|
| draft a feature | `tix add --draft --type feature --description D --acceptance A... TITLE`, or the project's own name for its top type, with `--external-id ID --external-url URL` when the ask has an external ref, and `--set delivery=stack` when it ships as a stack |
| draft a task | `tix add --draft --type task --parent FEATURE --description D --acceptance A... --file PATH... --set scope=S --set review=R --set summary=TEXT TITLE` |
| depend, undepend | `tix dep REF DEPENDENCY...`, `tix undep REF DEPENDENCY...` |
| open a draft | `tix set REF status=S`, with S the status key the config maps to `open`, such as `todo` |
| set a property | `tix set REF KEY=VALUE`, such as `review=done` |
| set a criterion | `tix ac set REF N TEXT` |
| start | `tix start REF...` |
| tick, untick | `tix tick REF N...`, `tix untick REF N...` |
| in review | `tix review FEATURE` |
| done | `tix done REF`, never forced. A criterion that turns out to need the user's eye is reworded to start with `Hand check: ` (`tix ac set REF N TEXT`), which `done` passes over and prints |
| log an idea | `tix doc add --type idea --set summary=TEXT --description TEXT TITLE`, the free text in the same call |

## Config

- **Files section.** A task has a files section only when `.tix/config.yml` sets `files_heading`, and the heading is its value.
- **Wording.** `wording` in `.tix/config.yml` holds the project's wording rules, and `tix lint` checks them.
- **Summary.** The summary lives in `summary_property`, `summary` by default.
