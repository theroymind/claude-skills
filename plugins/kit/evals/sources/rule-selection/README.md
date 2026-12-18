# Rule selection controls

From the repository root with Node 24+, Git history through d9f531e and the local Oxlint 1.98 npm executable on PATH, run `node plugins/kit/evals/sources/rule-selection/check.mjs`. No installation or network access is needed.

The replay reads both skill files, follows their section links, checks rule globs and copy locations on disk and runs the commands with temporary inputs. The controls use Oxlint with `-D no-debugger` over `src` as the project's read-only lint. They require both diagnostics and exit 1 directly, through the linked wrapper scanning only Card.tsx, and with Node hidden from the scanner but available to lint by absolute path.

At d9f531e both skills selected every matching glob. That included useDraft.ts, user.ts and useful.js and missed draft.ts. UI attached lint to the scan and review nested lint under the scan extensions. Neither scan list included JS or Vue. The new globs remove those false positives. Globs still miss hooks and include Other.tsx.

## Walkthroughs

1. In [UI](../../../skills/ui/SKILL.md#language-rules), read project instructions and apply the standard before writing. Check each file below, read the indicated copies and apply the documented store choice to the React draft hook. At Done when, run [project lint](../../../skills/ui/SKILL.md#scan-and-project-lint) even for helper.js and Card.vue alone. In the mixed edit pass all scan paths and keep lint scoped to src.
2. In [review](../../../skills/review/SKILL.md#extra-lenses), follow Language rules to the same standard and table for the diff. Use each selected copy as a lens. Check the React draft against the project store requirement. Follow Scan and lint independently of the profile. Keep both debugger errors in findings and report unavailable scan coverage separately.

| Input in both walks | Evidence | Expected rules and origin |
| --- | --- | --- |
| Card.tsx / Card.jsx | JSX with react-jsx from tsconfig, no React import | Project TS for TSX only, project React for both |
| draft.ts / useDraft.js | useState from React, then a hook calling that hook without JSX | Project TS for TS only, project React for both |
| Other.tsx | Vue JSX source pragma overrides project default | Project TS only |
| useDraft.ts | Vue ref | Project TS only |
| user.ts | Plain value | Project TS only |
| useful.js / helper.js / Card.vue | Arithmetic, debugger, Vue script | No kit language rule |
| main.odin | Odin path | Bundled Odin |

The first project copy of tsx.md is historical. Its extra globs give no reason to apply React to Vue or utilities. Flag the mismatch. In the second pass CLAUDE.md and the replacement copy explicitly require the project store. That choice wins for React drafts. With no copy, read the selected bundled file.

These are reader decisions. The script checks the available instructions, candidates, origins and actual lint results. It cannot establish agent reads, decisions or host auto-loading. Setup copies may still load for unrelated JSX or retain old paths until updated.
