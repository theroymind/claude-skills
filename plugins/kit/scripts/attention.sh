#!/bin/sh
# Lists places where a feature's commits loosened a gate, for the Attention list of `orchestrate`'s run report.
# Every line is a fact to report, not a verdict: the reader judges whether the loosening is justified.
set -eu

if [ $# -lt 1 ]; then
	echo "usage: attention.sh <commit>..." >&2
	echo "  prints one line per loosened gate: <commit> <file>: <kind>: <added line>" >&2
	exit 2
fi

for commit in "$@"; do
	short=$(git rev-parse --short "$commit")

	git show --format= --name-status --diff-filter=D "$commit" |
		awk -v commit="$short" '$2 ~ /(^|\/)(tests?|__tests__|e2e|spec)\/|[._](test|spec)\.|_test\./ {
			printf "%s %s: test-deleted: file removed\n", commit, $2
		}'

	git show --format= --unified=0 "$commit" | awk -v commit="$short" '
		/^\+\+\+ / { file = substr($0, 7); next }
		/^--- / { next }
		/^\+/ {
			line = substr($0, 2)
			gsub(/^[ \t]+/, "", line)
			kind = ""
			if (file ~ /allowlist|baseline|\.(eslint|oxlint|prettier)ignore$/) kind = "allowlist-entry"
			else if (line ~ /(eslint|oxlint|biome)-(disable|ignore)|@ts-(ignore|expect-error|nocheck)|# *noqa|# *type: *ignore|#\[allow\(|\/\/ *nolint|rubocop:disable/) kind = "check-disabled"
			else if (line ~ /(^|[^A-Za-z0-9_])(describe|it|test)\.(skip|only|todo|fixme)\(|(^|[^A-Za-z0-9_])(xit|xdescribe|xtest)\(|@pytest\.mark\.(skip|xfail)|@unittest\.skip|t\.Skip\(|#\[ignore\]/) kind = "test-skipped"
			if (kind != "" && line != "") printf "%s %s: %s: %s\n", commit, file, kind, line
		}'
done | awk '
	{ print }
	END { if (NR == 0) print "attention: no loosened gate in these commits" }'
