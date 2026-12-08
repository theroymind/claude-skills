# Delivery by request

Rules for Request and Stack rows of Delivery in [deliver](SKILL.md). Table there says what differs between rows. These rules say how. Tracker verbs: [tix](../../references/tix.md). Upstream verbs: [upstream](../../references/upstream.md).

## Merged

- **Merged features.** Find each recorded request and read its state with forge's CLI, such as `gh pr view URL --json state` for GitHub or `glab mr view` for GitLab. Finish each feature whose every request is merged (Finish in deliver). Leave open feature with request still open, or closed unmerged, so review comment can still become one of its tasks.

## Request and Stack

- **Open each request** row's Request column names. Title it with feature's title, followed by task's title for stack. Link feature's external URL. Use command `CLAUDE.md` names, else forge's CLI, such as `glab mr create` for GitLab or `gh pr create` for GitHub. Never merge it.
- **Draft.** Open request as draft while its feature has open hand check, such as with `--draft`. Open it ready otherwise.
- **Record its URL** on note that row's URL on column names: set property `request=URL`.
- **Upstream.** Link request on feature's ticket and on ticket of each task it holds, when request opens, draft or ready. When feature's last request is ready, set feature and its tasks in review. Never set them in review while any request is draft.
- **Mark ready.** Mark draft request ready with forge's CLI, such as `gh pr ready URL` for GitHub or `glab mr update URL --ready` for GitLab.
- **After delivery.** Push each new commit on delivered branch once its gates pass. Push rebased branch with `--force-with-lease`.
