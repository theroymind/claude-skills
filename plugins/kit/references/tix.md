# tix

Commands behind tracker verbs kit's skills name, for project whose tracker is tix (`.tix/config.yml` at repo root). Another tracker that `CLAUDE.md` names has its own commands for same verbs.

## Epic → feature → task

An epic groups features around one outcome. Each feature owns its tasks. A roadmap is an overview, with no extra ticket level. Use parent links for membership and task dependencies for ordering. Check the configured mappings first. Older vaults may map features to epics and lack a separate grouping level. Preserve those mappings unless asked to migrate. Use the configured feature name and report any missing grouping capability.

## Read

| Verb | tix |
|---|---|
| list notes | `tix ls --all` for tickets, `tix doc ls` for docs, `tix ls --type T` for docs of one type |
| notes near note | `tix context REF` |
| show note | `tix show REF`, which numbers criteria |
| show task with its feature | `tix show REF --with-parent` |
| features of epic | `tix ls --type feature --parent EPIC --all` |
| ready tasks of feature | `tix ready --type task --parent FEATURE`, which lists each task's `scope` and `review`. Drafts stay out |
| unticked criteria | `tix ac ls --open REF` |
| open hand checks | `tix ac hand`, one `REF N TEXT` per line. Close each with `tix tick REF N` |
| recorded requests | `tix show REF --json` on each started feature, and on each of its tasks when its `delivery` is `stack`. `request` property holds URL |
| path of note | `tix path REF`, for ticket or doc |
| lint | `tix lint REF...` |

## Write

| Verb | tix |
|---|---|
| draft epic | `tix add --draft --type epic --description D --acceptance A... TITLE` |
| draft feature | `tix add --draft --type feature --parent EPIC --description D --acceptance A... TITLE`. Omit the parent for a standalone feature. Add `--external-id ID --external-url URL` when ask has external ref. Add `--set delivery=stack` when it ships as stack |
| draft task | `tix add --draft --type task --parent FEATURE --description D --acceptance A... --file PATH... --set scope=S --set review=R --set summary=TEXT TITLE`. Add `--external-id ID --external-url URL` when task has external ref |
| depend, undepend | `tix dep REF DEPENDENCY...`, `tix undep REF DEPENDENCY...` |
| open draft | `tix set REF status=S`. S is status key config maps to `open`, such as `todo` |
| set property | `tix set REF KEY=VALUE`, such as `review=done` |
| set criterion | `tix ac set REF N TEXT` |
| start | `tix start REF...` |
| tick, untick | `tix tick REF N...`, `tix untick REF N...` |
| in review | `tix review FEATURE` |
| done | `tix done REF`, never forced. When criterion turns out to need user's eye, reword it to start with `Hand check: ` (`tix ac set REF N TEXT`). Since `done` skips hand checks, leave a task open when its required user decision blocks dependent work |
| log idea | `tix doc add --type idea --set summary=TEXT --description TEXT TITLE`, free text in same call |

## Config

- **Files section.** Task has files section only when `.tix/config.yml` sets `files_heading`. Heading is its value.
- **Wording.** `wording` in `.tix/config.yml` holds project's wording rules. `tix lint` checks them.
- **Summary.** Summary lives in `summary_property`, `summary` by default.
