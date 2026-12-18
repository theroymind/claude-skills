---
type: task
status: completed
feature: frontend-diagnostics
scope: medium
review: none
depends_on: [assess-enforcement-gaps]
summary: "Use Oxlint for advisory frontend checks and report missing coverage."
created_at: 2026-12-18T14:44:09Z
updated_at: 2026-12-18T14:44:09Z
---

# Replace the shell scan

Eric retired the requirement for a separate scanner that works without Node. The [wrapper](../../../../plugins/kit/scripts/check-frontend.sh) keeps the existing command. The [Node runner](../../../../plugins/kit/scripts/scan.mjs) selects files, runs [advisory Oxlint rules](../../../../plugins/kit/scripts/scan/oxlint.json) and checks completion. See the [inventory](../../../../plugins/kit/templates/oxlint/README.md#scan-coverage) for each rule and its limits.

## Acceptance criteria

- [x] Remove the grep and awk implementation. Keep 16 default signals and the optional declaration inventory.
- [x] Reuse Oxlint built-ins and kit rules. Keep project lint independent of the advisory config, including its nested rules, ignores, output and status.
- [x] Verify input coverage on unusual paths. Distinguish unavailable tools, excluded inputs and partial results from a completed scan.
- [x] Check real component inputs, local bindings and counterexamples. Recheck both composer trees and project verification.

## Evidence

Implementation at `94c10d2`. All 61 selected script tests, 114 plugin tests and five isolated project command and hook-body checks passed. Both composer trees and the tracer fixture passed typecheck. Focused Oxlint and the diff check passed. Nine tests that create Git worktrees stayed outside this run. A 260-file run across three batches found four planted enums and reported all 260 files.

The attention script flagged the inline disable written into the disposable `Suppressed.ts` fixture. That test requires the wrapper to report incomplete coverage. Production rules stay enabled.

The [wrapper tests](../../../../plugins/kit/scripts/check-frontend.test.mjs) cover path handling, unavailable tools, missing and unreadable inputs, a parse failure, disabled reporting and independent project commands. A nested project rule reports a debugger while the advisory pass finds an enum there and a non-null assertion in an ignored sibling. The per-file marker proves the advisory visitor ran. Individual rule suppressions are still possible. The wrapper makes no inference about which rules a project command ran.

The [comparison tests](../../../../plugins/kit/scripts/frontend-comparison.test.mjs) match all six toolbar verdicts, including a local type alias, compact formatting, a comment and unrelated data. Imported types still need the checker. Unrelated branches no longer combine. Only actual setter references in local provider values earn the setter advisory. Dynamic spreads, mutations and imported contexts still need inspection.

### Composer measurements

Local macOS arm64, Node 26.15.1, Oxlint 1.98.0. Three sequential launches per command per tree, rotating order. Median milliseconds include process startup and output capture. The old command uses `scan.sh` at `8a06b96`. New timings include the Bash wrapper and Node runner. Repeated candidate output matched byte for byte within each version.

| Tree | Files | Old scan | New scan | Advisory candidates | Separate project lint |
|---|---:|---:|---:|---:|---:|
| Original | 30 | 568 ms | 120 ms | 69 → 76 | 66 errors |
| Reworked | 90 | 1,670 ms | 122 ms | 1 → 1 | 0 errors |

The original scan collapsed several colours or spacing properties on one line. The new pass reports distinct sites and separates accessibility diagnostics. Both boolean callbacks remain. The item label and handle import disappeared. Four name-based groups became two groups on actual local bindings. On the reworked tree the only candidate moved from the setter type to [the value passed to BroadcastContext](../../../../plugins/kit/evals/sources/composer/after/src/thread/ThreadComposerProvider.tsx#L41).

Use the [pinned scratch setup](../comparison.md#reproduce-the-composer-measurements) and [test commands](../../../frontend-quality-handoff.md#verify-enforcement). For the comparison run these commands from the checkout root.

```sh
export PATH="$scratch/node_modules/.bin:$PATH"
git show 8a06b96:plugins/kit/scripts/scan.sh > "$scratch/old-scan.sh"
for tree in before after; do
  (cd "$scratch/$tree" && sh "$scratch/old-scan.sh" src)
  (cd "$scratch/$tree" && bash "$kit/scripts/check-frontend.sh" src)
  (cd "$scratch/$tree" && oxlint -f json src)
done
```

The original tree intentionally fails lint. The [promise audit](../enforcement-gaps.md#3-detect-discarded-promises-without-banning-every-void) remains separate. No project gate, installer, prop-tracer integration or Git workflow changed.
