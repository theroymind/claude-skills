# Which checks can replace manual inspection?

**Updated 18 December.** Eric retired the no-Node requirement. [Oxlint now runs the advisory pass](tasks/replace-shell-scan.md). The first two experiments below show why a project command alone cannot establish coverage. The [completed promise audit](tasks/audit-promise-handling.md) compares lint with observable failure paths.

**Current priority.** The [portability audit](portability-audit.md) at `8fbd67e` ranks interaction tests ahead of further syntax coverage. [Four controlled regressions](tasks/audit-frontend-diagnostics.md#four-regressions) changed behaviour while typecheck, scan and lint results stayed the same. The [built-in trials](tasks/audit-frontend-diagnostics.md#existing-capabilities) show where existing rules add evidence. Review the recommendations before altering any gate.

## 1. Make incomplete shell scans visible

Historical baseline at `8a06b96`. Use that revision to repeat the shell commands below.

On macOS with `PATH=/bin:/usr/bin`, three files each comparing `mode` with `'grid'` produced three `repeated-switch` candidates. With spaces in the names they produced **zero** despite a three-file summary. A mode-000 file containing an enum reported no candidates in one file. Restoring read permission restored the enum. A missing path printed the no-files message. The scanner returned success throughout. An independent command printing on both streams and exiting 7 still reached the caller.

The former `scan.sh` reads individual files with a quoted name but feeds the cross-file check through whitespace-delimited `xargs`. Failure in discovery or grep can disappear behind a successful pipeline. Filtering by extension also means zero eligible files can be legitimate.

**Resolution.** The [runner](../../../plugins/kit/scripts/scan.mjs) passes literal paths to Oxlint, checks per-file completion and retains good diagnostics after partial failure. Repeated branches now require a common local binding. Three unrelated comparisons across three files should stay clear, regardless of the filenames.

To reproduce, create a new temporary directory with `kit` set to the absolute checkout plugin directory. Use an unprivileged account. The last wrapper command deliberately exits 7.

```sh
mkdir regular "has space"
for n in 1 2 3; do
  echo "if (mode === 'grid') update();" > "regular/Tab$n.ts"
  cp "regular/Tab$n.ts" "has space/Tab $n.ts"
done
echo 'enum Missing { One }' > Hidden.ts
chmod 000 Hidden.ts
for path in regular "has space" Hidden.ts Absent.ts; do
  PATH=/bin:/usr/bin sh "$kit/scripts/scan.sh" "$path"
done
chmod 600 Hidden.ts
PATH=/bin:/usr/bin sh "$kit/scripts/scan.sh" Hidden.ts
PATH=/bin:/usr/bin bash "$kit/scripts/check-frontend.sh" "has space" -- \
  sh -c 'echo lint-stdout; echo lint-stderr >&2; exit 7'
```

## 2. Establish lint coverage before retiring overlap

Both `enum` and `non-null` have syntax coverage in the [template](../../../plugins/kit/templates/oxlint/README.md#scan-coverage). The wrapper accepts arbitrary commands. An exit code alone cannot establish where the rules ran.

| Oxlint 1.98.0 experiment | What the reviewer actually knows |
|---|---|
| Lint Target alone, then Decoy alone | Each clean JSON result reports one file and 16 rules. Neither identifies the clean file. |
| List with `--debug=files` after planting a violation | Prints names and exits 0 without linting. Ignoring Target removes it. Lint with the same ignore flag checks two files and passes. This can audit selection. |
| Print config for the nested file | Shows `kit/no-enum` set to deny. Ordinary lint of all three files misses the nested enum. The JSON rule count is null. |
| Add a top-level enum and nested debugger | Normal discovery reports the top-level enum and the nested debugger. Forcing the root config reports both enums and misses the debugger. Both runs check three files. |
| Disable the enum rule inline | A single file with an enum passes with 16 rules reported. Review intentional project exceptions separately. |

**Project coverage.** The advisory config now runs both rules independently. Keep both checks for arbitrary project lint. For projects seeking deduplication, trial a project-owned adapter against a pinned Oxlint version. Record the exact working directory, command, version, file selection, config scopes, exclusions, rule settings, completion and raw diagnostics on the same revision. Compare intended files with the selected list. Test a planted failure per candidate rule in each distinct config scope in a disposable copy. A selection preview and a planted failure can expose a gap but cannot attest execution on every clean file. Require per-file evidence of the active rule and completion from the actual run before suppressing the corresponding fallback. Until then group matching diagnostics for presentation. Never force the root config to manufacture agreement.

Reproduce in a fresh template copy under `$scratch` with the pinned binaries on PATH. Run in order without errexit. The two runs after appending debugger should fail with different reports.

```sh
mkdir -p src/nested
echo 'export const target = 1;' > src/Target.ts
echo 'export const decoy = 2;' > src/Decoy.ts
echo 'export enum Side { Left }' > src/nested/Side.ts
echo '{"categories":{"correctness":"off"},"rules":{"no-debugger":"error"}}' > src/nested/.oxlintrc.json
oxlint -f json src/Target.ts
oxlint -f json src/Decoy.ts
oxlint -f json src
oxlint --print-config src/nested/Side.ts
echo 'export enum Probe { One }' > src/Target.ts
oxlint --debug=files src
oxlint --debug=files --ignore-pattern src/Target.ts src
oxlint -f json --ignore-pattern src/Target.ts src
echo 'debugger;' >> src/nested/Side.ts
oxlint -f json src
oxlint -c .oxlintrc.json -f json src
printf '%s\n' '// oxlint-disable-next-line kit/no-enum' 'export enum Muted { One }' > src/Disabled.ts
oxlint -f json src/Disabled.ts
```

## 3. Detect discarded promises without banning every void

On these [composer trees](../../../plugins/kit/evals/sources/composer/), run each variant independently against a temporary template copy. All existing diagnostic locations matched by file, rule, line and column. Counts below exclude the 66 / 0 existing errors on 30 / 90 files. The [original typed trial](typed-lint.md) covers the five baseline sites.

| Added rule | Before / after | What changed |
|---|---|---|
| Typed `typescript/no-floating-promises` | 5 / 0 | Misses every explicit discard. |
| Same rule with `ignoreVoid: false` | 6 / 3 | Adds the unhandled typing request at `api.ts:74` / `:91`. Also reports the reworked Input:23 and Schedule:26. |
| Typed `typescript/no-misused-promises` | 2 / 0 | Finds the callbacks returning send promises at MessageComposer:251 and :258. A `void` expression converts the return value and escapes this check. |
| Syntax `no-void` | 3 / 5 | Finds all eight explicit discards, including MessageComposer:89 and :238 and Send:8 and Submit:11. Cannot tell which requests have failure handling. |

A failed typing request can escape. In contrast, [composerStore:115–133](../../../plugins/kit/evals/sources/composer/after/src/composer/state/composerStore.ts#L115) records a failed submission and retains the draft. The two extra submission sites after the rewrite need inspection before calling them errors. A handler can itself throw. Static form cannot establish that all failures have a policy.

**[Combined trial](tasks/audit-promise-handling.md).** The stricter typed warnings caught both rejected typing requests. A syntax warning for concise callbacks and a rewrite to block bodies each surfaced four more composer sites. All four delegate to operations that catch request failures. A separate runtime control shows that a concise discard can still lose a rejection. Keep the current opt-in gate unchanged. Check how failure reaches the caller before recommending a repair.

### Controls

Save as `src/Discard.ts` in a new temporary template copy with compiler options `{"strict":true,"target":"ES2022","types":[]}` and include `src`. It passed independent typecheck.

```ts
declare function request(): Promise<void>;
declare function log(error: unknown): void;
async function safe() { try { await request() } catch (error) { log(error) } }
request();
void request();
void request().catch(log);
void request().then(() => {}, log);
void safe();
void request().then(() => {});
void request().finally(() => {});
void 0;
const fn: () => void = async () => request();
const bareArrow: () => void = () => request();
const concise: () => void = () => void request();
const block: () => void = () => { void request(); };
const caught: () => void = () => void request().catch(log);
```

Run `oxlint --type-aware -D typescript/no-floating-promises -f json src`, then with `typescript/no-misused-promises` instead. For the stricter pass add `"typescript/no-floating-promises": ["error", {"ignoreVoid": false}]` to a separate copy of the template rules and run `oxlint -c strict.json --type-aware -f json src`. Run `oxlint -D no-void -f json src` separately. For composer measurements use the same four choices in the two temporary copies. Both trees have one lint config scope. We used separate copies of the config for each typed setting.

- Floating alone reports line 4. Strict floating reports 4, 5, 8, 9, 10 and 15. It spots success-only and finally-only chains, leaves explicit rejection handlers clear and reports the internally handled `safe()`.
- Misused promises reports 12 and 13. Both typed checks miss 14. The block at 15 makes that discard visible to strict floating. A blanket syntax ban reports 5–11 and 14–16, including `void 0` and three calls with rejection handlers.
- `node --unhandled-rejections=strict -e 'const send = () => void Promise.reject(new Error("lost")); send()'` exits 1. Append `.catch(error => console.log(error.message))` to the rejection before the end of the arrow body and the process logs the error and exits 0.

## 4. Other mechanical work

The [advisory migration](tasks/replace-shell-scan.md) implements the local cases below. Cross-file bindings and imported types remain open. The [17-check inventory](../../../plugins/kit/templates/oxlint/README.md#scan-coverage) describes current coverage. Use the [ranked gaps](portability-audit.md#highest-value-gaps) for future experiments. Preserve ordinary project lint and typecheck as independent checks.

1. Test the binding returned by React `useState` against the actual provider value. The reworked composer’s [remaining setter](../../../plugins/kit/evals/sources/composer/after/src/thread/ThreadComposerProvider.tsx#L41) is a useful signal. Compare with an action merely named `setX` and a context holding a different object. A local rule can establish the raw setter exposure. Whether the public API should expose a named action remains a design decision.
2. Extend local component input analysis to literal boolean aliases. Keep imported, merged and shadowed type controls from the [comparison](comparison.md#six-boolean-cases) and the [calibration](tasks/calibrate-frontend-lint.md). Check aliases on actual component inputs. A whole-record search regresses the unrelated data case.
3. Match repeated branches and list keys by binding. The three comparisons in the whitespace test can belong to unrelated functions. A numeric threshold alone should never recommend a redesign. Test index aliasing against a real identifier named `index` before elevating the signal.

Reuse project rules when they answer the question. A UI owner, provider boundary, choice of compound parts or readable extraction still needs a human decision. These trials establish no downstream adoption or model compliance.
