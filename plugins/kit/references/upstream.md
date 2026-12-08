# Upstream

Commands behind upstream verbs kit's skills name, for note whose ticket lives in team's tracker. Note joins its upstream ticket by its `external_id`: ID below is that id. Skip verb for note with no external id. Skip it too when `.tix/tracker-config.json` or `linear` is missing.

## Verbs

| Verb | Linear |
|---|---|
| read ticket | `linear issue view ID --with relations,children --json` |
| set started | `linear issue edit ID --state S`. S is `states.started` |
| set in review | `linear issue edit ID --state S`. S is `states.in_review` |
| link request | `linear issue edit ID --link URL` |

## Config

- **Provider.** `provider` in `.tix/tracker-config.json`. Only `linear` has commands here.
- **States.** `states` in `.tix/tracker-config.json` holds team's state names, such as `{"started": "In Progress", "in_review": "In Review"}`. Each Linear team names its own states.
