#!/usr/bin/env bash
# Checks the kit. `check.sh docs` runs only the checks that read Markdown.
set -euo pipefail
cd "$(dirname "$0")"

if [ "${KIT_CHECK_TOOLS:-}" != ready ]; then
	export KIT_CHECK_TOOLS=ready
	exec npm exec --yes --package=oxlint@1.98.0 --package=typescript@5.9.3 -- bash "$PWD/check.sh" "$@"
fi

# A hook exports the repository it runs in, which would redirect the tests' own repositories.
unset $(git rev-parse --local-env-vars)

logs=$(mktemp -d)
trap 'rm -rf "$logs"' EXIT
names=()
pids=()

run() {
	local name=$1
	shift
	"$@" >"$logs/$name" 2>&1 &
	names+=("$name")
	pids+=($!)
}

lint_plugin_tests() {
	local copy=$logs/lint-plugin-copy
	cp -R plugins/kit/templates/oxlint "$copy"
	ln -s "$(dirname "$(dirname "$(command -v oxlint)")")" "$copy/node_modules"
	cd "$copy"
	node --test kit-lint/rules.test.mjs
}

run paths node plugins/kit/scripts/check-paths.mjs
run rule-selection node plugins/kit/evals/sources/rule-selection/check.mjs
if [ "${1:-}" != docs ]; then
	for test in plugins/kit/scripts/*.test.mjs; do
		run "$(basename "$test")" node --test "$test"
	done
	run lint-plugin lint_plugin_tests
fi

status=0
for index in "${!pids[@]}"; do
	if wait "${pids[$index]}"; then
		echo "ok    ${names[$index]}"
	else
		echo "FAIL  ${names[$index]}"
		cat "$logs/${names[$index]}"
		status=1
	fi
done
exit "$status"
