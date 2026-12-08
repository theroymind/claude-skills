---
type: task
status: completed
feature: split-feature-and-implement-into-stages
scope: small
review: none
depends_on: [add-breakdown-and-remove-feature, add-deliver-skill]
summary: README, template, plugin description and remaining mentions name the new flow.
created_at: 2026-12-08T18:22:24Z
updated_at: 2026-12-08T18:22:24Z
---

# Update README and references

## Description

Update every remaining mention of the old flow. The in-progress ticket feature names `/kit:feature` and `/kit:implement` in its hand checks, so reword those too. No review: wording only.

## Files

- README.md
- CLAUDE_MD_TEMPLATE.md
- plugins/kit/.claude-plugin/plugin.json
- plugins/kit/references/tix.md
- plugins/kit/skills/review/SKILL.md
- plugins/kit/skills/tracker-snapshot/SKILL.md
- docs/features/plan-from-a-ticket-and-deliver-by-merge-request/plan-from-a-ticket-and-deliver-by-merge-request.md

## Acceptance criteria

- [x] `README.md` shows the flow `align → spec → breakdown → orchestrate → deliver`.
- [x] The README table has one row for each of the seven skills in that flow.
- [x] `review` and `tracker-snapshot` name `orchestrate` or `deliver` where they named `implement`.
- [x] The hand checks of the ticket feature name `/kit:align` and `/kit:orchestrate`.
- [x] `grep -rn 'kit:feature\|aligning' plugins README.md CLAUDE_MD_TEMPLATE.md` prints nothing.
