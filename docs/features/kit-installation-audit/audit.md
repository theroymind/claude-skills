# Which kit guidance and checks were available?

At `5e248d692c53a3e3b3fea223e804c3d02760699e`, both installed UI and review pairs were stale relative to the clean `plugins/kit` tree. The audit used checkout instructions and scripts. No agent run established whether either installed skill was invoked or followed.

## Content evidence

Git blob IDs below show ten digits of each full comparison. The session listed Codex `theroymind/kit` from cache version `1.0.0`. Claude's installed plugin registry had one user entry for `kit@theroymind` and no project or local entry for this checkout. Other scopes and cache directories cannot establish which version Claude would activate.

| Source | UI | Review | ts.md | tsx.md |
|---|---|---|---|---|
| Checkout | 069c8b1c39 | 619fdc88aa | 72a0e8a0e6 | 036daa3c83 |
| Codex 1.0.0 | ca029be04a | c2a1337d6c | 7a8631003c | bb00775827 |
| Claude user a0ea71c31a63 | 24955c9927 | c92f9d8edb | edeca1aaff | 0700305836 |

Claude's four files match its recorded commit. Codex UI, review and TSX match `a9d4970`, but TS matches `7df21e0` and differs at `a9d4970`. The exact Codex build revision remains unknown. Neither pair includes the `678f282` revision to scan guidance.

For TS, TSX and JSX, the instructions differ even where the command names match.

| Pair | UI | Review |
|---|---|---|
| Codex | Run `scan.sh` when project lint lacks kit coverage | Run `scan.sh` on the changed files or module |
| Claude | Run `check-frontend.sh` and append available project lint | Run the wrapper and append lint when the project loads `kit-lint` |
| Checkout | Run `check-frontend.sh` and append available read-only project lint | Do the same even without `kit-lint` |

Claude's wrapper calls the shell scan. The [checkout wrapper](../../../plugins/kit/scripts/check-frontend.sh) calls [scan.mjs](../../../plugins/kit/scripts/scan.mjs), which uses Oxlint. Only the checkout wrapper ran in this audit.

## Rule selection

[UI](../../../plugins/kit/skills/ui/SKILL.md) before writing and [review](../../../plugins/kit/skills/review/SKILL.md) for changed files both match **every** kit rule's `paths` first. For each match read the same filename under `.claude/rules/kit/` if present, otherwise use that skill's bundled rule. The historical skill pairs agree on this selection. [Setup](../../../plugins/kit/skills/setup/SKILL.md) offers copies by extension and asks before replacement. Its extension count cannot predict overlapping matches.

| Probe under src | Rules | mixed | custom |
|---|---|---|---|
| count.ts | TS | project | kit |
| Card.tsx, useDraft.ts | TS and TSX | both project | kit TS and project TSX |
| Card.jsx, useDraft.js | TSX | project | project |
| Card.vue | neither | none | none |

These are predictions from the instructions and tested globs. The React rule can match a Vue composable named `useDraft.ts`. The UI and review scan instruction separately names TS, TSX and JSX, excluding plain JS.

- **mixed** has matching TS and deliberately stale TSX (`9846f69203`, parent of `678f282`). The old copy still wins.
- **custom** lacks TS, so fallback here is checkout `72a0e8a0e6`. With either cache use its TS ID above. The TSX copy (`7ebacda638`) adds the one-component-per-file requirement documented in synthetic `CLAUDE.md` for the component index. Keep it. Classify other differences without history or a documented reason as unexplained.

## Check evidence

Only `mixed/src/count.ts` was a compiler and lint input. The other paths above were glob probes. The fixture adopted the [template](../../../plugins/kit/templates/oxlint/README.md) and a two-step verification script. The original run used Node 26.15.0 and npm 11.21.3. A replay on Node 26.15.1 with the same npm version confirmed the results below.

| Invocation | Observed result |
|---|---|
| Checkout advisory scan alone | Oxlint 1.98.0 returned no candidates across one file with zero exclusions. The wrapper exited 0 |
| Independent project lint with JSON output | Oxlint 1.98.0 returned 0, one file, 16 rules, no diagnostics |
| npm run verify | TypeScript 5.9.3 returned TS2322 at count.ts(1,14) for string assigned to number. Verification exited 2 and skipped chained lint |
| Scan with Node hidden | 127, unavailable |

In separate replays, hiding `tsc` left scan and lint working but verification exited 127. Hiding Oxlint left the scan incomplete and lint unavailable. TypeScript still caught TS2322. In a synthetic parent project, logging wrappers confirmed that each version probe reached the same executable as its check.

The wrapper returns the appended command's status when chained. Run separately to retain both statuses. Typed lint, build and tests were unconfigured and unrun in these fixtures. No downstream command or CI result was verified.

Both comparisons passed. All 12 source and installation blob IDs and all 22 synthetic file names and SHA-256 hashes were unchanged, including the exception and its documentation.

## Repeat from the checkout root

Use a fresh Bash session, the Git history referenced below and the tool versions above. Put the compiler and Oxlint on PATH from an isolated scratch install. Keep the fixture outside other projects. Set `codex` privately to the kit root identified by the session skill listing and `claude` to the registry entry's install root after checking scope, version and commit. Leave either unset when unavailable.

Compare each four-line group in table order against the printed revisions in loop order. To rehearse a stale installation without either cache, set `codex` to a disposable copy of `a9d4970:plugins/kit` extracted with `git archive`. Label this as synthetic. For new differences look up candidate revisions with `git log -- plugins/kit/skills/ui/SKILL.md` or the corresponding file and compare full IDs. Recheck the skills and frontmatter if they change. The probe handles the current quoted glob lists only.

Read each command's exit and diagnostics. The replay continues after a failed probe so the final comparisons can still run. The npm scripts report the tools they resolve. The scan probe follows the scanner's project package lookup and PATH fallback separately. Keep raw logs private. Share only revision and content IDs, rule origin and rationale, confirmed reads if any, versions, coverage, outcomes and gaps.

```bash
set -euo pipefail
checkout=$PWD
kit="$checkout/plugins/kit"
work=$(mktemp -d)
codex=${codex:-"$work/no-codex"}
claude=${claude:-"$work/no-claude"}
git rev-parse HEAD
git status --short plugins/kit
files=(skills/ui/SKILL.md skills/review/SKILL.md rules/ts.md rules/tsx.md)
inventory() {
  for root in "$kit" "$codex" "$claude"; do
    for file in "${files[@]}"; do
      if test -f "$root/$file"; then
        git hash-object --no-filters "$root/$file"
      else
        echo missing
      fi
    done
  done
}
inventory > "$work/before"
cat "$work/before"
for rev in HEAD a9d4970 7df21e0 a0ea71c31a63 678f282^; do
  for file in "${files[@]}"; do
    git rev-parse "$rev:plugins/kit/$file"
  done
done

rules=.claude/rules/kit
mkdir -p "$work/empty" "$work"/{mixed,custom}/"$rules" "$work/mixed/src"
cp "$kit/rules/ts.md" "$work/mixed/$rules/"
git show 678f282^:plugins/kit/rules/tsx.md > "$work/mixed/$rules/tsx.md"
echo 'Keep one component per file for our component index.' > "$work/custom/CLAUDE.md"
cat "$kit/rules/tsx.md" "$work/custom/CLAUDE.md" > "$work/custom/$rules/tsx.md"
cd "$work/mixed"
cp -R "$kit/templates/oxlint/"{.oxlintrc.json,kit-lint} .
echo 'export const count: number = "two"' > src/count.ts
echo '{"include":["src"],"compilerOptions":{"types":[]}}' > tsconfig.json
cat > package.json <<'JSON'
{"scripts":{
  "compiler-version":"tsc -v",
  "lint-version":"oxlint -V",
  "typecheck":"tsc --noEmit -p ./tsconfig.json",
  "lint":"(test -f .oxlintrc.json || oxlint -c .oxlintrc.json) && oxlint src",
  "verify":"npm run typecheck && npm run lint"
}}
JSON
cd "$work"
snapshot() {
  find mixed custom -type f | LC_ALL=C sort | while read -r file; do
    shasum -a 256 "$file"
  done
}
snapshot > inputs
run() {
  local code=0
  "$@" || code=$?
  echo "exit $code"
}
run node - "$kit" <<'JS'
const fs = require('node:fs')
const {matchesGlob} = require('node:path')
for (const rule of ['ts.md', 'tsx.md']) {
  const source = process.argv[2] + '/rules/' + rule
  const header = fs.readFileSync(source, 'utf8').split('---')[1]
  const patterns = [...header.matchAll(/- "([^"]+)"/g)].map(m => m[1])
  const paths = ['count.ts','Card.tsx','Card.jsx','useDraft.ts','useDraft.js','Card.vue']
  console.log(rule, paths.filter(p => patterns.some(g => matchesGlob('src/' + p, g))))
  for (const project of ['mixed', 'custom']) {
    const copy = project + '/.claude/rules/kit/' + rule
    const local = fs.existsSync(copy)
    const id = require('node:child_process').execFileSync('git',
      ['hash-object', '--no-filters', local ? copy : source], {encoding:'utf8'})
    console.log(project, local ? 'project' : 'kit', id.trim())
  }
}
JS
tail -1 "custom/$rules/tsx.md" | cmp - custom/CLAUDE.md
cd mixed
run node -v
run npm -v
run npm run compiler-version
run npm run lint-version
echo 'Advisory scan engine'
run node - <<'JS'
const {dirname, join} = require('node:path')
const {execFileSync} = require('node:child_process')
let pkg
try {
  pkg = require.resolve('oxlint/package.json')
} catch (error) {
  if (error.code !== 'MODULE_NOT_FOUND') throw error
}
const args = pkg ? [join(dirname(pkg), 'bin/oxlint'), '-V'] : ['-V']
execFileSync(pkg ? process.execPath : 'oxlint', args, {stdio: 'inherit'})
JS
run bash "$kit/scripts/check-frontend.sh" src
run npm run lint -- --format=json
run npm run verify
run env PATH="$work/empty" "$BASH" "$kit/scripts/check-frontend.sh" src
cd ..
snapshot > after-inputs
cmp inputs after-inputs
(cd "$checkout" && inventory) > after
cmp before after
wc -l inputs before
```
