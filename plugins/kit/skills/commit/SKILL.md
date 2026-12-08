---
name: commit
description: Commits the current changes, split into one commit per logical change, and rebases onto the default branch. Use when the user asks to commit, or to split a messy working tree into atomic commits.
allowed-tools: Bash(git:*)
---

# Commit

Commits current changes, one commit per logical change, then rebases onto latest default branch.

## Steps

1. **Read** `git status`, `git diff` (staged and unstaged) and `git log --oneline -5` in parallel, to learn changes and commit style.
2. **Stage.** When caller names files, stage only those paths: other edits in tree belong to other sessions. Otherwise stage all changes with `git add .`. When changes hold more than one logical change (refactor, feature and config change are three), commit each separately: stage one by path, and one change within file with `git apply --cached` on trimmed `git diff`. Aim for about 100 lines per commit. About 300 is fine for one logical change. Split anything near 1000.
3. **Write message**:
   - First line: concise summary of what changed and why.
   - For non-trivial change: blank line, then short body with context.
   - Match style of repo's recent commits.
   - When change is for tracked task or ticket (named in conversation, brief or branch): blank line, then final line `Ticket: <id>`, so tracker finds commit. Use task's note name or ticket id exactly.
4. **Commit** changes.
5. **Rebase.** On default branch, or on branch not yet pushed, run `git pull --rebase origin <default>` and resolve conflicts. `<default>` is output of `git symbolic-ref --short refs/remotes/origin/HEAD` without its `origin/` prefix. On pushed branch other than default, skip this step: rebase would rewrite pushed commits.

## Rules

- **No signature.** Add no `Co-Authored-By` or other signature to commit messages. `Ticket` trailer is reference, not signature.
- **New commits only.** Create new commit each time. Never amend existing one.

## Done when

Every staged change is committed, each commit holds one logical change, and step 5 ran or was skipped for its stated reason.
