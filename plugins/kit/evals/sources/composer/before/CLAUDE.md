# relay

A team chat client in React and TypeScript. Messages are written in four places: a channel, a thread panel beside it, a direct message, and inline when editing a sent message. A message can also be forwarded from a dialog.

- `src/ui` holds shared primitives. `src/composer` holds the message composer. Each other folder is one surface.
- `src/app` is the shell: it loads the signed-in user's channels and lays out the banner, sidebar and open channel.
- `src/api.ts` is the only module that talks to the server.
- Run `npm run typecheck` before reporting.
