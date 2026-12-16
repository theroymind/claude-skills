# Delivery

Rules for Finish merged and Deliver in [orchestrate](SKILL.md): how built feature leaves machine, and when it is finished. [Landing](../../references/landing.md) says which row applies. Tracker verbs: [tix](../../references/tix.md). Upstream verbs: [upstream](../../references/upstream.md).

| Variant | Push | Request | URL on | Finished when |
|---|---|---|---|---|
| Direct | review fixes and Finish commit, when `CLAUDE.md` says to push | none | none | every criterion is ticked, hand checks included |
| Request | at delivery, after feature review | one, from session's branch to default branch | feature | its request is merged |
| Stack | at delivery, after feature review, every task's branch | one per task, bottom first, from its branch to its dependency's branch, else default branch | each task | every request is merged |

## Request and Stack

- **Open each request** row's Request column names. Link feature's external URL. Use command or skill `CLAUDE.md` names, else forge's CLI, such as `glab mr create` for GitLab or `gh pr create` for GitHub. Never merge it.
- **Request rules.** When `CLAUDE.md` or its named command sets title format or draft state, follow it. Otherwise title request with feature's title, followed by task's title for stack, and open it ready.
- **Record its URL** on note that row's URL on column names: set property `request=URL`.
- **Upstream.** Link request on feature's ticket and on ticket of each task it holds. When feature's last request is open, set feature and its tasks in review.
- **Merged.** Read state of each recorded request with forge's CLI, such as `gh pr view URL --json state` for GitHub or `glab mr view` for GitLab. Finish each feature whose every request is merged. Leave open feature with request still open, or closed unmerged, so review comment can still become one of its tasks.

## Finish

1. **Fold** anything that must outlast feature into project's architecture docs, when it has them.
2. **Delete** feature's doc and its tasks.
3. **Commit** it as `Finish <feature>` with feature's `Ticket:` trailer, when that changes file git tracks. With Direct, push it when `CLAUDE.md` says to push.
