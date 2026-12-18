---
type: task
status: completed
feature: frontend-generation
scope: large
review: pending
depends_on: []
summary: "Put portable behaviour in the standard and use project examples, before the unfamiliar case exists."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T19:03:47Z
---

# Revise shared UI guidance

## Description

Consolidate ownership, composition and behaviour in the frontend engineering standard. Work from problems already recorded: the same examples repeat across files, and only the React rule holds the behaviour requirements. Write the revision before the unfamiliar case exists, so no comparison result can shape it. Review the shared guidance because build and review must agree on justified abstractions.

## Files

- plugins/kit/references/frontend-engineering.md
- plugins/kit/skills/ui/SKILL.md
- plugins/kit/skills/build/SKILL.md
- plugins/kit/skills/review/references/composed.md
- plugins/kit/skills/review/references/web-frontend.md
- plugins/kit/rules/tsx.md
- plugins/kit/skills/review/SKILL.md

## Acceptance criteria

- [x] UI consults applicable project examples and exceptions before choosing an API.
- [x] UI asks for a caller sketch and the expected location of the next edit.
- [x] The standard covers failed loads, empty states, duplicate writes, stale responses, cleanup and accessible controls.
- [x] Walkthroughs preserve the five decisions recorded in the frontend guidance feature.
- [x] A simple interaction passes the walkthrough without a provider.
- [x] Each repeated example links to one explanation.
- [x] The task record names the last commit before the first guidance edit and the change in shared instruction length.

## Verification

The last commit before the first guidance edit was `d9f531e7f0415723593a14ab2beb4eb688278064`. Across the seven files above, raw Markdown fell from 8,643 to 7,057 whitespace-delimited words, down 1,586 (18.4%). Compare that revision with this task’s commit from the repository root.

```sh
files=$(sed -n 's/^- \(plugins\/kit\/.*\.md\)$/\1/p' docs/features/frontend-generation/tasks/simplify-ui-guidance.md)
for rev in d9f531e "$(git rev-parse ':/Ticket: simplify-ui-guidance')"; do
  printf '%s\n' "$files" | while read -r f; do git show "$rev:$f"; done | LC_ALL=C wc -w
done
```

Manual walkthrough through Build, UI and TSX, then Composed, Web frontend and Review’s Fix parts. Checked project exceptions and exemplars before sketching the caller. Rechecked each repair against the predicted edit.

| Decision | Generate | Review and recheck |
|---|---|---|
| Readable wrapper | Group picker and formatting in the single-use composer. | Keep it for readability. Inline opaque action wrappers so dropping Save Draft changes only the dialog and adding formatting changes only the composer. |
| Forwarding | Keep panel close delegation. Let editing resolve user identity. | Moving Close preserves the panel API. Moderator eligibility adds no panel prop. Reject a hop count as evidence. |
| Fixed regions | Place the footer and actions explicitly even for one layout. | A named slot hides placement. Restore the visible footer, leave spacing there and add no provider for structure. Picker and submit share recipient and optional note within the dialog. |
| Local and shared actions | Wire button and shortcut to one guarded local Save without a provider. For independent toolbar and footer parts share one draft per editor. | Move the button without layout props or config. Guard both entry points against invalid and pending writes. Replace mirrored validity or a ref with the nearest owner. A singleton fails the two-editor isolation check. |
| Table extraction | Keep headings and plain cells together. Extract editable title for focus, validation and cancellation. | Reject a size-driven split that scatters a column move. Keep title editing local and respect project file conventions. |
| Approval | Put approval and persistence behind the contract draft interface on first use. | A button-only check misses other callers. Replace a shared approval flag with the contract rule. Tightening it leaves ordinary documents unchanged. |

Traced failed and empty loads, duplicate writes, late responses, teardown and keyboard access from generation and review to the standard. All 70 local Markdown links in guidance and 36 inbound fragment references from other tracked Markdown files resolved in the worktree. These are instruction checks only. No case, comparison or eval ran.
