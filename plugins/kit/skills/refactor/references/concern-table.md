# Concern table

Map for Module scope: find gaps and redundancies across one module's flows.

One row per entry point or flow, such as sign-in, refresh, sign-out and password reset. One column per concern, such as validate, authorize, own state, fail, log and expire. Drop columns that don't apply. Add domain's own.

| Flow | Validate | Authorize | Own state | Fail | Log | Expire |
|---|---|---|---|---|---|---|

- **Empty cell beside filled ones.** Gap. Cite flows that fill it.
- **Same cell built differently across rows.** Redundancy or split. Cite each version.

