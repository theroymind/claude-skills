#!/usr/bin/env bash
# Run the advisory scan before the project command so a lint error can't skip it.
set -eu

paths=()
while (( $# )) && [[ $1 != -- ]]; do
	paths+=("$1")
	shift
done
if (( ${#paths[@]} == 0 || $# == 1 )); then
	echo "usage: check-frontend.sh PATH... [-- COMMAND ARG...]" >&2
	exit 2
fi

sh "$(dirname "$0")/scan.sh" "${paths[@]}"
if (( $# )); then
	shift
	# Preserve the project's diagnostics and status, including startup errors.
	exec "$@"
fi
