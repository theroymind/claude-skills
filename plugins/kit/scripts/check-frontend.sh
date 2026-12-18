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

scan_status=0
if command -v node >/dev/null 2>&1; then
	node "$(dirname "$0")/scan.mjs" "${paths[@]}" || scan_status=$?
else
	echo "scan: unavailable (Node.js required for frontend analysis)" >&2
	scan_status=127
fi
if (( $# )); then
	shift
	# Preserve the project's diagnostics and status, including startup errors.
	exec "$@"
fi
exit "$scan_status"
