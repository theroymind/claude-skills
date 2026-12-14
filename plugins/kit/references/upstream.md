# Upstream

Commands behind upstream verbs kit's skills name, for note whose ticket lives in team's tracker. Note joins its upstream ticket by its `external_id`: ID below is that id. Skip verb for note with no external id. Skip it too when `linear` is missing, or when `.tix/tracker-config.json` is missing or its `provider` isn't `linear`. Skip set started or set in review when `states` lacks its key: `/kit:setup` fills it.

## Verbs

| Verb | Linear |
|---|---|
| read ticket | `linear issue view ID --with relations,children --json` |
| set started | `linear issue edit ID --state S`. S is `states.started` |
| set in review | `linear issue edit ID --state S`. S is `states.in_review` |
| link request | `linear issue edit ID --link URL` |

## Config

- **Fields.** `provider` and `states` in `.tix/tracker-config.json`, as [tracker-snapshot](../skills/tracker-snapshot/SKILL.md) defines them. Only `linear` has commands here.
- **Direct.** Link request runs when request opens. Set in review runs when feature's last request is open ([delivery](../skills/orchestrate/delivery.md)). Project that delivers Direct opens none, so its issues stay started.
