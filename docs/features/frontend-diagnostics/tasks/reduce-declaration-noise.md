---
type: task
status: completed
feature: frontend-diagnostics
scope: medium
review: pending
depends_on: [assign-frontend-checks]
summary: "Measure the default scan on both composer trees while protecting useful evidence."
created_at: 2026-12-18T03:26:08Z
updated_at: 2026-12-18T05:03:24Z
---

# Reduce declaration noise without hiding findings

## Description

Compare against the [30 and 90 declaration counts](../comparison.md#cost-on-both-composer-trees). Provide an opt-in inventory of names and local relationships. A type, constant and function can serve one responsibility. Unrelated exports may need attention even in a short file. Keep the command interface and preserve unrelated findings on the same line.

The wrapper and landing controls currently use declaration text as evidence that the scan ran. Replace those incidental assertions with positive file coverage or a purposeful candidate if output changes. Preserve the gate failure and retry assertions. Record any intentional change to the 17-signal comparison.

## Files

- plugins/kit/scripts/scan.sh
- plugins/kit/scripts/check-frontend.test.mjs
- plugins/kit/scripts/frontend-comparison.test.mjs
- plugins/kit/scripts/frontend-enforcement.test.mjs
- plugins/kit/templates/oxlint/README.md
- docs/frontend-quality-handoff.md

## Acceptance criteria

- [x] The handoff reports comparable counts for both composer trees before and after the change.
- [x] The reworked tree has fewer than 90 routine declaration candidates.
- [x] Compare related declarations and unrelated exports with the same count. Keep the latter discoverable without a mandatory numerical threshold.
- [x] The existing setter candidate remains visible on the reworked tree.
- [x] Distinct checks on the same line survive.
- [x] Tests preserve project diagnostics and exit status with the scanner enabled.
- [x] The scan still runs without kit-lint or TypeScript. Document any evidence lost in this fallback.

## Verification

| Composer | Files | f9ab8fb candidates (declaration counts) | Default candidates (declaration counts) | Opt-in declaration rows added |
| --- | ---: | ---: | ---: | ---: |
| before | 30 | 99 (30) | 69 (0) | 82 |
| after | 90 | 91 (90) | 1 (0) | 188 |

Both modes preserved every other candidate byte for byte, including `src/thread/ThreadComposerProvider.tsx:9: setter-in-context`. The default comparison covers 16 signals. The seventeenth now lists individual declarations on request. In two three-declaration files, the inventory shows where the constant mentions the type and the function mentions the constant, while three separate exports have no other mentions. Text can include comments, strings and shadowed names, miss multiline declarations and omit external uses. Inspect the file before judging responsibility.

From the checkout with the pinned tools and composer copies in scratch, all 13 tests and both comparisons passed. The landing controls now check one scanned file for the type error. The five project command checks and hook bodies passed in plain directories. The worktree-dependent retry suite was excluded.

```sh
# First prepare $scratch as in comparison.md, Reproduce the composer measurements.
kit="$PWD/plugins/kit"
export PATH="$scratch/node_modules/.bin:$PATH"
node --test plugins/kit/scripts/check-frontend.test.mjs plugins/kit/scripts/frontend-comparison.test.mjs
git show f9ab8fb:plugins/kit/scripts/scan.sh > "$scratch/base-declarations.sh"
for tree in before after; do (
  cd "$scratch/$tree" || exit 1
  export PATH=/bin:/usr/bin
  sh ../base-declarations.sh src > "../$tree.base"
  bash "$kit/scripts/check-frontend.sh" src > "../$tree.new"
  KIT_SCAN_DECLARATIONS=1 bash "$kit/scripts/check-frontend.sh" src > "../$tree.inventory"
  for mode in base new inventory; do
    out="../$tree.$mode"
    tail -1 "$out"
    grep -c ': declarations:' "$out"
    grep -vE ': declarations:|^scan:' "$out" > "$out.rest"
    cmp "../$tree.base.rest" "$out.rest"
  done
); done
git diff --check
```
