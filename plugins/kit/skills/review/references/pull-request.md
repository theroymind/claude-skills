# Pull requests

Branch of `review` for pull request or merge request: context it loads before lenses, who it is written for, how large one is split, and how it ends.

## Before lenses

1. **Context.** Run profile's Context step. With none, use forge's CLI (`gh pr view` and `gh pr diff`, or `glab mr view` and `glab mr diff`). Check head out in new worktree under [invoking harness’s worktree root](../../../references/landing.md#worktrees), so user's checkout is never touched. Done when you hold title, description, author, base, head sha, diff, CI state, conflict state, worktree path, and full body of every unresolved discussion.
2. **Ticket.** Fetch ticket that branch or description names, through profile's Ticket step or tracker project's instructions name. Its acceptance criteria outrank author's description.
3. **Readiness.** Report each of these as **Blocking:** finding with no file: failing CI, conflicts with base, unresolved discussion no hunk addresses. To call discussion addressed, judge from its full body and cite hunk that addresses it.
4. **Fit.** Report acceptance criterion with no code or test behind it as finding. Report statement in description that diff contradicts as finding: diff wins. Give work beyond ticket a note.

## Author

Compare author with user (`gh api user`, or `glab api user`).

- **Self.** Report everything that survives Rank.
- **Peer.** Every finding spends author's attention. Keep ones they would be glad to hear about. Cut local shape, anything linter or type checker already reports, and anything author already named in description, comment or discussion. Aim for 3 to 8 findings. Cut from bottom, never Bug or Blocking.
- **Questions.** When fact is verified but your judgment of it is not, write Issue as question you'd ask: "is the nil case reachable here? I found no caller that avoids it."

## Large changes

Past about 300 changed lines, or across several layers, split lenses across `kit:reviewer` agents.

- **Split.** One agent with Correct and profile's lenses. One with Modular, Composed and Performance.
- **Brief.** Give each worktree path, ticket's criteria and its lenses.
- **Run.** Run at most two at a time. Wait for both before going on.
- **Merge.** Merge their findings. Collapse two findings on same line and concern into one. Run Verify on every merged finding yourself: agent's line number is claim.
- **Lenses line.** Join both agents' Lenses lines in merged report, so lens neither agent walked shows up as missing.

## Report

After Findings table:

- **Self.** End asking which findings to apply, as review ([asking](../../../references/asking.md)): "Good enough once N is fixed. Reply with other numbers to apply."
- **Peer, with Posting step.** End asking which to post, as review: "Reply with the numbers to post." Post only chosen numbers, through profile's Posting step. Never offer finding with no file, Follow-up or Refactor note: none can be posted on line.
- **Peer, with no Posting step.** End with table for user to paste. Post nothing.
- **Refactor notes.** With Refactor notes, add to each ending: "and the R numbers to log as ideas." Log them as Refactor notes in [review](../SKILL.md) says.
