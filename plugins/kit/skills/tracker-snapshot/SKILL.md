---
name: tracker-snapshot
description: Write a read-only snapshot of a tracker project to .tix/tracker.json for the Herdr work-map panel. Takes a project name, URL or issue id; defaults to the branch's ticket.
disable-model-invocation: true
---

# Tracker snapshot

Writes one JSON file that describes tracker project: its issues, their parents, their dependencies and their merge requests. Herdr `work-map` mod reads it and joins it to tix tickets by `external_id`. Read tracker only; never change anything in it.

## Steps

1. **Find tix root.** It is nearest folder above current one that has `.tix/config.yml`.
2. **Prefer panel's sync** (Panel sync). When `<tix root>/.tix/tracker-config.json` exists, tell user to press refresh button of Herdr `work-map` panel, then stop. When it doesn't exist and user wants panel to sync, offer to write it with them. Go on to step 3 only when panel can't sync (no key), or user asked you to make snapshot.
3. **Find project** (Finding project). Done when you hold one project, or one issue tree.
4. **Read tracker** (Reading). Done when you hold every field tracker's tools return.
5. **Write** `<tix root>/.tix/tracker.json`, replacing any old one (Snapshot file). Check that file parses with `python3 -m json.tool`.
6. **Report** which project you used and how you found it (named, branch, or tix tickets). Say how many items you wrote, and how many match tix ticket's `external_id`.

## Panel sync

`tracker-config.json` says which tracker this repo uses and how:

```json
{
  "provider": "linear",
  "scope": { "type": "project", "ref": "<project id or URL>" },
  "key_pattern": "[A-Z][A-Z0-9]*-\\d+",
  "reviews": [{ "host": "git.example.com", "type": "gitlab" }],
  "states": { "started": "In Progress", "in_review": "In Review" },
  "start": { "base_branch": "main", "branch_skill": "create-branch", "worktree": true }
}
```

- **`provider`.** `linear` or `github`. Only required field.
- **`scope`.** Project (`ref`: Linear project id or URL, or `owner/repo` on GitHub) or tree (`"type": "tree", "key": "<issue key>"`). Without it, sync reuses project in `tracker.json`, else issue key in branch.
- **`reviews`.** Hosts whose MR/PR links count, each with `type` `gitlab` or `github`. Links on other hosts are dropped.
- **`states`.** Team's state names for started and in review. `orchestrate` and `deliver` move issues to them ([upstream](../../references/upstream.md)).
- **`start`.** This repo's branch steps for panel's Start button.
- **What panel does.** Full sync when snapshot is over 24 hours old or points at another scope, else only changed issues.
- **Keys.** Linear reads its key from `LINEAR_API_KEY` or keychain (`security add-generic-password -s linear-api-key -a "$USER" -w`). GitHub uses `gh`'s login.
- **Writing config.** Ask user for provider, project and review hosts. Never guess project.

## Finding project

Take first way that finds project:

1. **Named.** When user named project, project URL or issue id, use that project.
2. **Branch.** Read current branch with `git branch --show-current`. Branches are named after their ticket, like `ino-343-fix-login`. Take first issue key in name, uppercase it (`INO-343`) and look it up. When it exists, use its project. Branch wins over tix tickets that point elsewhere: it is what user works on now.
3. **tix tickets.** Run `tix ls --all --json` and collect every `external_id`. Look those issues up and use their project. When they belong to several projects, ask which one.
4. **Ask.** Ask user for project, URL or issue id.

When issue found has no project, snapshot that issue's tree. Walk up to its top parent, then take that parent and all its sub-issues. Use top parent's id, title and URL as `project`.

## Reading

Use issue tracker tools available in session. When tracker's CLI is on `PATH`, use it: run its help once to find commands that list project's issues and show one issue's relations and links. Otherwise use tracker's MCP server. When tools can't return field, leave it out; never guess it. Read:

- project's name, id and URL
- every issue in project, including sub-issues
- for each issue: id (human key, like `ABC-123`), title, state, parent, assignee name and id, URL
- "blocks" and "blocked by" relations between issues
- linked merge or pull requests: id, URL and state
- current user's id and name

## Snapshot file

```json
{
  "schema_version": 1,
  "source": "linear",
  "synced_at": "2026-11-05T14:00:00Z",
  "project": { "id": "...", "name": "...", "url": "..." },
  "viewer": { "id": "...", "name": "..." },
  "items": [
    {
      "id": "ABC-123",
      "title": "...",
      "status": "in_progress",
      "parent": null,
      "assignee": "...",
      "assignee_id": "...",
      "url": "...",
      "depends_on": ["ABC-120"],
      "mrs": [{ "id": "!4512", "url": "...", "state": "open" }]
    }
  ]
}
```

- **`source`.** Tracker's name in lowercase.
- **`synced_at`.** Current UTC time.
- **`viewer`.** Current user. Leave it out when you can't find who that is; panel then makes full sync next time.
- **`status`.** One of `open`, `in_progress`, `in_review`, `done`, `canceled`. Map tracker's own state names onto these.
- **`depends_on`.** Issues this one is blocked by.
- **`parent`.** Parent issue's id, or null.
- **MR `state`.** `open`, `merged` or `closed`.

## Done when

User was sent to panel's refresh button, or `tracker.json` parses and report names project, how it was found, items written and items matched.
