#!/bin/sh
set -eu

if [ $# -lt 1 ]; then
	echo "usage: land.sh <worktree> [gate command...]" >&2
	echo "  lands the committed branch of .codex/worktrees/<worktree> or .claude/worktrees/<worktree> on the branch of the tree it is called from:" >&2
	echo "  runs supplied gates after rebase and on pending retries, fast-forwards, removes the worktree" >&2
	exit 2
fi

name="$1"
shift

first_tree=$(git worktree list --porcelain | sed -n '1s/^worktree //p')
session_tree=$(git rev-parse --show-toplevel)
codex="$first_tree/.codex/worktrees/$name"
claude="$first_tree/.claude/worktrees/$name"

fail() {
	echo "land: $1" >&2
	exit 1
}

if [ -d "$codex" ] && [ -d "$claude" ]; then
	fail "ambiguous worktree: both $codex and $claude exist"
elif [ -d "$codex" ]; then
	tree=$codex
elif [ -d "$claude" ]; then
	tree=$claude
else
	fail "no worktree at $codex or $claude"
fi
if [ "$session_tree" = "$(git -C "$tree" rev-parse --show-toplevel)" ]; then
	fail "called from the worktree being landed ($session_tree): call it from the session's tree"
fi

branch=$(git -C "$tree" branch --show-current)
target=$(git -C "$session_tree" branch --show-current)
[ -n "$branch" ] || fail "$tree is not on a branch"
[ -n "$target" ] || fail "$session_tree is not on a branch: check out the session's branch there first"

if [ -n "$(git -C "$tree" status --porcelain)" ]; then
	fail "$name has uncommitted changes: commit them in $tree first"
fi

if [ "$(git -C "$tree" rev-list --count "$target..$branch")" -eq 0 ]; then
	fail "$branch has no commit that $target lacks"
fi

target_head=$(git -C "$session_tree" rev-parse "$target")
fork_point=$(git -C "$tree" merge-base "$branch" "$target")
pending=$(git -C "$tree" rev-parse --absolute-git-dir)/kit-gates-pending

if [ -f "$pending" ] && [ $# -eq 0 ]; then
	fail "gate command required for $branch. Retry with the project gates"
fi

if [ "$fork_point" != "$target_head" ]; then
	# A rebase changes the fork point even if the subsequent gate fails.
	if [ $# -gt 0 ]; then
		: > "$pending"
	fi
	if ! git -C "$tree" rebase --quiet "$target"; then
		fail "the rebase onto $target stopped on a conflict: resolve it in $tree, run git rebase --continue, then land again"
	fi
fi

if [ -f "$pending" ]; then
	echo "land: running the gates on the rebased tree"
	if ! (cd "$tree" && "$@"); then
		fail "the gates failed on the rebased tree in $tree: fix, commit, then land again with the project gates"
	fi
	rm "$pending"
fi

if ! git -C "$session_tree" merge --quiet --ff-only "$branch"; then
	fail "could not fast-forward $target in $session_tree: an uncommitted file there overlaps this change"
fi

git -C "$first_tree" worktree remove "$tree"
git -C "$session_tree" branch --quiet -d "$branch"
echo "landed $branch on $target at $(git -C "$session_tree" rev-parse --short "$target")"
