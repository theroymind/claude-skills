#!/usr/bin/env bash
set -euo pipefail

# A full run is every case, three runs each, with and without the plugin. While iterating, narrow it:
#   evals/run.sh --ablation none --case 'review-*' --runs 1 --max-cost-usd 5

plugin_dir="$(cd "$(dirname "$0")/.." && pwd)"
node_link="$(command -v node)"
node_binary="$(realpath "$node_link")"
node_dir="$(dirname "$node_binary")"
git_binary="$(xcrun -f git 2>/dev/null || command -v git)"
git_dir="$(dirname "$git_binary")"
export PATH="$node_dir:$git_dir:$PATH"

# Repositories the history-based cases scaffold from; see evals/fixtures/README.md.
export BOTLANDS_ARCHIVE="${BOTLANDS_ARCHIVE:-$plugin_dir/evals/fixtures/botlands}"
export ODIN_ARCHIVE="${ODIN_ARCHIVE:-$plugin_dir/evals/fixtures/odin-proto}"
# The React example the review-ui-* cases are cut from; see evals/sources/composer/log.md.
export COMPOSER_SOURCE="${COMPOSER_SOURCE:-$plugin_dir/evals/sources/composer}"

cd "$plugin_dir"
# The agent model is pinned so runs stay comparable when the CLI default changes. A later --model overrides it.
exec claude plugin eval . --model "${EVAL_MODEL:-claude-opus-5-5}" --judge-model sonnet --scaffold --allow-tools Bash Write Edit --no-publish --trust-plugin "$@"
