#!/bin/sh
set -eu

count="${1:-3}"
project_directory="${2:-$(pwd)}"
message_width="${MESSAGE_WIDTH:-400}"
helper_count="${HELPER_COUNT:-20}"
claude_directory="$HOME/.claude/projects/$(printf '%s' "$project_directory" | sed 's|[/.]|-|g')"
omp_directory="$HOME/.omp/agent/sessions/$(printf '%s' "${project_directory#"$HOME"}" | sed 's|/|-|g')"

logs=$(for directory in "$claude_directory" "$omp_directory"; do
	[ -d "$directory" ] && ls "$directory"/*.jsonl 2>/dev/null
done || true)

if [ -z "$logs" ]; then
	echo "No session logs at $claude_directory or $omp_directory" >&2
	exit 1
fi

newest_logs=$(printf "%s\n" "$logs" | xargs ls -t)

printf "%s\n" "$newest_logs" | head -n "$count" | while read -r log; do
	case "$log" in
		"$omp_directory"/*) harness=omp ;;
		*) harness=claude ;;
	esac
	echo "=== $harness $(basename "$log" .jsonl)  $(date -r "$log" '+%Y-%m-%d %H:%M')"

	echo "--- user messages"
	jq -r --argjson width "$message_width" '
		select((.type == "user" and (.isMeta | not)) or (.type == "message" and .message.role == "user"))
		| .message.content
		| if type == "string" then . else (map(select(.type == "text") | .text) | join(" ")) end
		| select(length > 0 and (startswith("<system-reminder") | not) and (startswith("<local-command") | not))
		| gsub("\\s+"; " ")
		| "- " + .[0:$width]
	' "$log"

	tool_calls='
		select(.type == "assistant" or (.type == "message" and .message.role == "assistant"))
		| .message.content[]?
		| select(.type == "tool_use" or .type == "toolCall")
		| {name, input: (.input // .arguments)}
	'

	echo "--- dispatches"
	jq -r "$tool_calls"'
		| select(.name == "Agent" or .name == "Workflow" or .name == "SendMessage" or .name == "task")
		| .name as $name | .input as $input
		| ($input.prompt // $input.message // ([$input.tasks[]?.task] | join("")))
		| "- \($name): \($input.description // $input.to // $input.context // "") [\($input.subagent_type // $input.agent // "")] prompt \(length) chars"
	' "$log"

	jq -r "$tool_calls"'
		| select(.name == "Bash")
		| .input.command // ""
		| scan("hc run --[^\n;&|]*")
		| select(test("--name "))
		| "- hc: \(capture("--name (?<name>[^ ]+)").name // "unnamed") [\(capture("--agent (?<agent>[^ ]+)").agent // "")]"
	' "$log"

	echo "--- tool calls"
	jq -r "$tool_calls"' | .name' "$log" | sort | uniq -c | sort -rn
	echo
done

helper_logs=$(ls -t "$claude_directory"--claude-worktrees-*/*.jsonl 2>/dev/null | head -n "$helper_count" || true)
if [ -n "$helper_logs" ]; then
	echo "=== helper sessions in worktrees, newest first"
	printf "%s\n" "$helper_logs" | while read -r log; do
		worktree=$(basename "$(dirname "$log")")
		echo "- ${worktree#*--claude-worktrees-}  $(date -r "$log" '+%Y-%m-%d %H:%M')  $log"
	done
fi
