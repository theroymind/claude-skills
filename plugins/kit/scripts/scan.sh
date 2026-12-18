#!/bin/sh
# Mechanical pass for `review` and `ui`: prints candidates a pattern can find, so reading is spent on judgement.
# Every line is a candidate, not a finding. `review` verifies each one like any other; `ui` fixes or dismisses each before it reports.
set -eu

if [ $# -lt 1 ]; then
	echo "usage: scan.sh <file or directory>..." >&2
	echo "  prints one candidate per line: <file>:<line>: <check>: <what to judge>" >&2
	exit 2
fi

# No temp files: a sandbox may refuse them. The file list lives in a variable and candidates go straight to stdout.
files=$(for target in "$@"; do
	if [ -d "$target" ]; then
		find "$target" -type f \( -name '*.tsx' -o -name '*.jsx' -o -name '*.ts' \) \
			-not -path '*/node_modules/*' -not -path '*/dist/*' -not -path '*/build/*' -not -name '*.d.ts'
	elif [ -f "$target" ]; then
		echo "$target"
	fi
done | grep -E '\.(tsx|jsx|ts)$' | grep -vE '\.(test|spec|stories)\.' | sort -u || true)

if [ -z "$files" ]; then
	echo "scan: no .ts, .tsx or .jsx files in the paths given"
	exit 0
fi

# hit <check> <what to judge> <extended regex> <file>
hit() {
	grep -nE -- "$3" "$4" 2>/dev/null | while IFS=: read -r line _; do
		printf '%s:%s: %s: %s\n' "$4" "$line" "$1" "$2"
	done || true
}

file_count=$(printf '%s\n' "$files" | wc -l | tr -d ' ')

{
printf '%s\n' "$files" | while IFS= read -r file; do
	case "$file" in
	*.tsx | *.jsx)
		# More than one component defined at the top level of the file.
		grep -nE '^(export )?(default )?(async )?function [A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]*\(|^(export )?const [A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]* = (forwardRef|memo|React\.forwardRef|React\.memo|\()' "$file" 2>/dev/null |
			awk -F: -v file="$file" 'NR == 1 { first = $1; next } { printf "%s:%s: several-components: file also defines a component at line %s; one component per file\n", file, $1, first }' || true

		hit text-prop "copy passed as a string prop, an accessible name included; caller writes it as children or as the native attribute" \
			'(^|[^A-Za-z0-9_])(title|label|description|heading|subtitle|caption|hint|helperText|emptyText)\??: string' "$file"
		hit content-prop "content or a renderer passed as a prop; judge whether it is a part the caller should compose" \
			'(^|[^A-Za-z0-9_])(render[A-Z][A-Za-z0-9]*|[a-z][A-Za-z0-9]*(Content|Items|Slot))\??:' "$file"
		grep -nE '(^|[^A-Za-z0-9_])[a-z][A-Za-z0-9]*\??: (React\.)?ReactNode' "$file" 2>/dev/null | grep -vE '(^|[^A-Za-z0-9_])children\??:' |
			while IFS=: read -r line _; do
				printf '%s:%s: content-prop: node passed through a named prop, not children; judge whether it is a part the caller should compose\n' "$file" "$line"
			done || true
		hit shape-flag "flag that shows or hides a region; judge whether the caller should place that part itself" \
			'(^|[^A-Za-z0-9_])(show|hide|with|no)[A-Z][A-Za-z0-9]*\??: boolean' "$file"
		hit mode-prop "one component picked by mode; judge whether each surface should supply its own behaviour" \
			'(^|[^A-Za-z0-9_])(mode|kind)\??: '"'"'[a-z-]+'"'"'( \| '"'"'[a-z-]+'"'"')+' "$file"
		hit ref-handle "imperative handle; check whether a sibling or parent calls it to reach this component's state" \
			'useImperativeHandle' "$file"
		hit mirror-callback "callback that reports a boolean out; check whether the caller copies this component's state" \
			'(^|[^A-Za-z0-9_])on[A-Z][A-Za-z0-9]+Change\??: \([A-Za-z]+: boolean\)' "$file"
		hit index-key "list keyed by index; wrong when the list is filtered, sorted or edited" \
			'key=\{(index|idx|i)\}' "$file"
		hit raw-colour "raw colour literal; check for a theme token" \
			"['\"]#[0-9a-fA-F]{3,8}['\"]" "$file"
		hit inline-style "inline style object; check for a class, variant or token" \
			'style=\{\{' "$file"

		# Click handler on an element that is not a button or link. The opening tag may span lines.
		awk -v file="$file" '
			{
				text = $0
				gsub(/=>/, "", text)
				if (!open && match(text, /<(div|span|li|p|section|article|td|tr|img)([ \t>]|$)/)) {
					open = 1; start = NR; tag = ""; text = substr(text, RSTART)
				}
				if (open) {
					close_at = index(text, ">")
					tag = tag " " (close_at ? substr(text, 1, close_at) : text)
					if (close_at) {
						if (tag ~ /onClick=/ && tag !~ /role=/)
							printf "%s:%s: click-on-static: onClick on an element that is not a button or link\n", file, start
						open = 0
					}
				}
			}' "$file" || true
		;;
	esac

	if grep -q 'createContext' "$file" 2>/dev/null; then
		hit setter-in-context "context hands out a raw setter; judge whether it should be a named action" \
			'(^|[^A-Za-z0-9_])set[A-Z][A-Za-z0-9]*\??: |Dispatch<SetStateAction' "$file"
	fi

	if [ "${KIT_SCAN_DECLARATIONS:-}" = 1 ]; then
		# Index words even before their declarations. Skip the declaration prefix itself.
		awk '
			match($0, /^(export )?(default )?(declare )?(async )?(const enum|const|let|var|function|class|interface|type|enum) [A-Za-z_$][A-Za-z0-9_$]*/) {
				label[NR] = substr($0, 1, RLENGTH)
				$0 = substr($0, RLENGTH + 1)
			}
			{
				n = split($0, words, /[^A-Za-z0-9_$]+/)
				for (i = 1; i <= n; i++) {
					name = words[i]
					if (seen[name] == NR) continue
					seen[name] = NR
					mentions[name] = mentions[name] (mentions[name] ? ", " : "other mentions on lines ") NR
				}
			}
			END {
				for (line in label) {
					name = label[line]
					sub(/^.* /, "", name)
					printf "%s:%d: declarations: %s, %s\n", FILENAME, line, label[line], (mentions[name] ? mentions[name] : "no other mentions")
				}
			}' "$file"
	fi

	hit enum "enum declaration" '^[[:space:]]*(export )?(declare )?(const )?enum [A-Za-z]' "$file"
	hit non-null "non-null assertion" '[])A-Za-z0-9_]!([].,;)[]|$)' "$file"
	hit any "any, or a cast through unknown" '(: any([^A-Za-z0-9_]|$)|as any([^A-Za-z0-9_]|$)|<any>|as unknown as )' "$file"
done

# One value switched on in several places: one line per file once there are three or more sites across the files scanned.
for name in mode kind; do
	printf '%s\n' "$files" | xargs grep -nE "(^|[^A-Za-z0-9_.])$name (===|!==) '" /dev/null 2>/dev/null |
		awk -F: -v name="$name" '
			!($1 in first) { first[$1] = $2; order[++n] = $1 }
			{ here[$1]++; count++ }
			END {
				if (count < 3) exit
				for (i = 1; i <= n; i++)
					printf "%s:%s: repeated-switch: %s branches on `%s` in this file, %s across the files scanned; judge case or part\n", order[i], first[order[i]], here[order[i]], name, count
			}' || true
done
} | sort -t: -k1,1 -k2,2n -k3,3 -u | awk -v files="$file_count" '
	{ print }
	END {
		if (NR == 0) printf "scan: no candidates in %s files\n", files
		else printf "scan: %s candidates in %s files; each one still goes through Verify\n", NR, files
	}'
