#!/bin/bash
input=$(cat)

if [ -n "$HC_TERMINAL_ID" ]; then
  context_dir="$HOME/.local/state/claude-usage"
  mkdir -p "$context_dir"
  context_file="$context_dir/$HC_TERMINAL_ID.json"
  now_ms=$(( $(date +%s) * 1000 ))
  echo "$input" | jq -c --argjson ts "$now_ms" '{ts: $ts, status: .}' > "$context_file.tmp" && mv "$context_file.tmp" "$context_file"
fi

model_name=$(echo "$input" | jq -r '.model.display_name // "?"')
effort_level=$(echo "$input" | jq -r '.effort.level // empty')
used=$(echo "$input" | jq -r '.context_window.used_percentage // 0')
current_dir=$(echo "$input" | jq -r '.workspace.current_dir // .cwd')
worktree=$(echo "$input" | jq -r '.worktree.name // .workspace.git_worktree // empty')

reset='\033[0m'
dim='\033[2m'
separator="${dim}|${reset}"

case "$effort_level" in
  low) effort_text='\033[38;5;111mLOW' ;;
  medium) effort_text='\033[38;5;79mMED' ;;
  high) effort_text='\033[38;5;220mHIGH' ;;
  xhigh) effort_text='\033[38;5;208mXHIGH' ;;
  max) effort_text='\033[1;38;5;199mMAX' ;;
  *) effort_text="" ;;
esac

branch=$(git -C "$current_dir" --no-optional-locks branch --show-current 2>/dev/null)
[ -z "$worktree" ] && worktree="main"
[ -z "$branch" ] && branch="-"

context_tokens=$(echo "$input" | jq -r '.context_window.current_usage | if . then (.input_tokens // 0) + (.cache_creation_input_tokens // 0) + (.cache_read_input_tokens // 0) else empty end')
if [ -n "$context_tokens" ]; then
  if [ "$context_tokens" -lt 130000 ]; then
    usage_color='\033[1;38;2;0;200;0m'
  elif [ "$context_tokens" -lt 175000 ]; then
    usage_color='\033[1;38;2;230;200;0m'
  else
    usage_color='\033[1;38;2;230;40;0m'
  fi
  if [ "$context_tokens" -ge 1000 ]; then
    token_amount="$(( (context_tokens + 500) / 1000 ))k"
  else
    token_amount="$context_tokens"
  fi
  token_text="${usage_color}${token_amount}${reset}"
else
  usage_color="$dim"
  token_text="${dim}--${reset}"
fi
percent=$(printf '%.0f' "$used")
percent_text="${usage_color}${percent}%${reset}"
context_text="\033[38;5;245mCTX${reset} [${token_text}][${percent_text}]"

display_dir="${current_dir/#$HOME/~}"
dir_text="\033[38;5;75m${display_dir}${reset}"

limit_text() {
  local label=$1 used_percent=$2 limit_color
  if [ -z "$used_percent" ]; then
    printf '%s' "\033[38;5;245m${label}${reset} [${dim}--%${reset}]"
    return
  fi
  local rounded_percent
  rounded_percent=$(printf '%.0f' "$used_percent")
  if [ "$rounded_percent" -lt 50 ]; then
    limit_color='\033[1;38;2;0;200;0m'
  elif [ "$rounded_percent" -lt 80 ]; then
    limit_color='\033[1;38;2;230;200;0m'
  else
    limit_color='\033[1;38;2;230;40;0m'
  fi
  printf '%s' "\033[38;5;245m${label}${reset} [${limit_color}${rounded_percent}%${reset}]"
}

five_hour_used=$(echo "$input" | jq -r '.rate_limits.five_hour.used_percentage // empty')
seven_day_used=$(echo "$input" | jq -r '.rate_limits.seven_day.used_percentage // empty')
five_hour_text=$(limit_text 5H "$five_hour_used")
seven_day_text=$(limit_text 7D "$seven_day_used")

duration_ms=$(echo "$input" | jq -r '.cost.total_duration_ms // 0 | floor')
duration_minutes=$(( duration_ms / 60000 ))
if [ "$duration_minutes" -ge 60 ]; then
  duration_amount="$(( duration_minutes / 60 ))h $(( duration_minutes % 60 ))m"
else
  duration_amount="${duration_minutes}m"
fi
duration_text="\033[38;5;245mTIME${reset} [${duration_amount}]"

first_line="\033[1;38;5;141m${model_name}${reset}"
[ -n "$effort_text" ] && first_line="${first_line} [${effort_text}${reset}]"
first_line="${first_line} ${separator} ${context_text} ${separator} ${five_hour_text} ${separator} ${seven_day_text} ${separator} ${duration_text}"
second_line="\033[38;5;213m${worktree}${reset} ${separator} \033[38;5;114m${branch}${reset} ${separator} ${dir_text}"

printf '%b\n' "$first_line"
printf '%b\n' "$second_line"
