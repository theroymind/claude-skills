# Handoff — Teaching kit to produce readable, composable frontends

17 December 2026 · `claude-skills` · Local checkpoint on `align-ui-and-review`

## Start here

**Resume in `~/Development/claude-skills/.claude/worktrees/align-ui-and-review`.** This worktree already exists and contains the landing fix, the confirmed decisions and this handoff. Check `git status --short --branch`, `git worktree list` and `git log -5 --oneline` before editing. The main checkout on `master` still has the earlier roadmap at `4ad1ae4`.

The product is **kit**, used across Eric’s personal and professional projects. Keep the standard portable and examples safe to share. Use skills and scripts from this checkout. Leave installed skills and downstream projects untouched.

### Where we left off

**Frontend guidance — [all five decisions confirmed](features/frontend-guidance/tasks/settle-composition-examples.md#discussion).** Readability alone can justify [`ForwardMessageComposer`](../plugins/kit/references/frontend-engineering.md#let-each-file-explain-its-own-decisions) while the dialog keeps its actions visible. [Judge forwarding by responsibility](../plugins/kit/references/frontend-engineering.md#judge-forwarding-by-responsibility). Prefer [compound parts over named slots](../plugins/kit/references/frontend-engineering.md#compose-dialog-regions-explicitly) even for a fixed dialog layout. Keep a button and shortcut wired to the same local Save action. [Scope shared controls to their editor](../plugins/kit/references/frontend-engineering.md#share-a-draft-across-independently-placed-parts). [Keep table columns easy to reorder](../plugins/kit/references/frontend-engineering.md#keep-related-changes-easy-to-see) and extract inline editing when it earns its own name.

**Next — [align UI and review](features/frontend-guidance/tasks/align-ui-and-review.md).** The decisions are in `4f546e2`. The generation and review instructions are still unchanged. Work through the following in the existing task worktree.

1. Link the [UI skill](../plugins/kit/skills/ui/SKILL.md) and [composition review](../plugins/kit/skills/review/references/composed.md) to the standard. Align the [TSX rules](../plugins/kit/rules/tsx.md) and [web frontend review](../plugins/kit/skills/review/references/web-frontend.md) with the five decisions. Preserve the TSX convention of one component per file once extraction is justified.
2. Update **Fix parts** in the [main review skill](../plugins/kit/skills/review/SKILL.md#steps). It still rejects compound components for a single caller with a fixed layout. That check could overturn the agreed dialog design even after the other references change.
3. Walk Save, contract approval and the forwarding dialog through generation and review. Check that each proposed repair respects the same decisions. Record the walkthrough and any conflicts with enabled Oxlint rules, or state that none were found. The [content rule](../plugins/kit/templates/oxlint/kit-lint/no-content-props.mjs) flags a TSX `footer: ReactNode` by default. The full audit remains open.
4. Update the task, feature and handoff. Keep the editor fixture, deterministic tooling, installation audit and model comparison for later work.

**Landing retries fixed locally in `f71c1c4`.** All four failing fixtures now require passing gates before landing. The [verification record](#landing-retry-results) covers the original failure, corrected retries, the unchanged fast path and remaining limits. Separate feature review and integration into `master` are pending. Automatic approval review rejected running `land.sh` on this checkout because it would advance `master` and remove the task worktree and branch without explicit authorization. Both worktrees remain. Nothing was pushed.

Both composer trees passed typecheck. The original report still needs a checkout, command and first diagnostic. The shipped Oxlint template uses no type-aware rules. Running the project compiler separately still depends on the project or agent. Scan candidates remain advisory.

The [frontend engineering standard](../plugins/kit/references/frontend-engineering.md) takes precedence when either unfinished composer fixture differs. No paid model calls were made.

### Roadmap

The goal is readable code that stays easy to change. The landing fix protects the workflow. The editor follow-ups test the original design goal. Work in the order below by default. Only a task’s `depends_on` entries are prerequisites.

| Priority | Feature | Tasks in suggested order | Evidence to keep |
|---|---|---|---|
| 1 | [Landing retries](features/landing-retries/landing-retries.md) | [Guard retries](features/landing-retries/tasks/guard-landing-retries.md) · `f71c1c4` | [14 script and 40 plugin tests passed](#landing-retry-results). |
| 2 | [Frontend guidance](features/frontend-guidance/frontend-guidance.md) | [Examples confirmed](features/frontend-guidance/tasks/settle-composition-examples.md) · `4f546e2` · [Align UI and review next](features/frontend-guidance/tasks/align-ui-and-review.md) | The same design survives generation and review for the same reasons. |
| 3 | [Editor maintainability](features/editor-maintainability/editor-maintainability.md) | [Build fixture](features/editor-maintainability/tasks/build-editor-fixture.md) · [Test follow-ups](features/editor-maintainability/tasks/test-editor-follow-ups.md) · [Assess generated code](features/editor-maintainability/tasks/assess-generated-editor.md) | Tests, actual diffs and Eric’s judgment of readability. |
| 4 | [Frontend diagnostics](features/frontend-diagnostics/frontend-diagnostics.md) | [Compare tools](features/frontend-diagnostics/tasks/assign-frontend-checks.md) · [Reduce noise](features/frontend-diagnostics/tasks/reduce-declaration-noise.md) · [Trace props](features/frontend-diagnostics/tasks/trace-forwarded-props.md) · [Judge traces](features/frontend-diagnostics/tasks/validate-prop-traces.md) | Useful findings, false positives, misses and cost on both composer trees. |
| 5 | [Installation audit](features/kit-installation-audit/kit-installation-audit.md) | [Compare active kit](features/kit-installation-audit/tasks/audit-active-kit.md) | Which instructions and checks actually applied, including deliberate overrides. |
| 6 | [Model comparison](features/frontend-model-comparison/frontend-model-comparison.md) | [Agree on inputs and cost](features/frontend-model-comparison/tasks/plan-model-comparison.md) · [Compare results](features/frontend-model-comparison/tasks/compare-frontend-models.md) | Change one factor at a time and report held-out results separately. |

Keep the roadmap and task notes current. Link each finished feature to its result and commit. Architectural guidance changes need Eric’s decisions first. Paid evaluations need separate instructions.

### Prompt for a fresh session

> Continue the frontend quality initiative in the existing worktree `~/Development/claude-skills/.claude/worktrees/align-ui-and-review`. Check Git state first. Read `docs/frontend-quality-handoff.md`, `plugins/kit/references/frontend-engineering.md` and both tasks in `docs/features/frontend-guidance/tasks/`. Use this checkout’s skills and scripts.
>
> Implement `align-ui-and-review` only. All five decisions are confirmed. Include the main review skill’s Fix parts check. Walk Save, contract approval and forwarding through generation and review, check for lint conflicts and update the task, feature and handoff. Start with a brief plan, explain meaningful changes and bring any new architectural choice to me with examples. Distinguish verified results from proposals.
>
> Leave tooling, installed skills and downstream projects untouched. Make no paid model calls. Commit locally on the task branch. Leave `master` and both task worktrees in place. Do not push.

### Verify enforcement

Run from the repository root with Bash, Git, Node 22+ and npm. The first run needs npm registry access or cached tools. With both pinned tools on `PATH`, the `node --test` portion works offline.

```sh
npm exec --yes --package=oxlint@1.98.0 --package=typescript@5.9.3 -- node --test plugins/kit/scripts/*.test.mjs
```

The script suite covers [five scan regressions](../plugins/kit/scripts/check-frontend.test.mjs), [five enforcement cases and four landing controls](../plugins/kit/scripts/frontend-enforcement.test.mjs). Both files share the [temporary project setup](../plugins/kit/scripts/frontend-fixture.mjs). Run the [plugin tests](../plugins/kit/templates/oxlint/kit-lint/rules.test.mjs) with `node --test kit-lint/rules.test.mjs` in a temporary template copy with Oxlint installed.

#### Landing retry results

- **Baseline at `4ad1ae4`.** All 13 script and 40 plugin tests passed. The tests from `2d37c13` expected the exact rejected commit to land on retry.
- **Before changing the script.** The four new retry assertions failed in disposable repositories. A type error, explicit `any`, a flag prop and a missing lint config each landed with exit 0 instead of stopping with exit 1. The clean case and three original controls passed. A new sibling-task test independently reproduced the bypass by omitting the command after the target moved again.
- **After the fix.** All **14 script and 40 plugin tests passed** with Node 26.15.1, npm 11.21.3, Git 2.54.0, Oxlint 1.98.0 and TypeScript 5.9.3. Each retry reproduced its diagnostic. Missing commands blocked before and after a correction commit. Blocked attempts kept the target and task intact. A passing run landed the exact correction and removed the task branch and worktree. A sibling landed independently and the original task still needed gates after another rebase.
- **Additional disposable checks.** A private marker survived two commits and two rebases without appearing in Git status or sibling worktrees. Under `dash`, resolving a conflict with `git rebase --continue` kept verification pending. When a local file blocked a fast-forward after gates passed, retrying the verified commit skipped a redundant gate.
- **Limits.** The marker belongs to one worktree. Removing the worktree discards it. Failures from older scripts have no marker. The caller still chooses the command, including its coverage. A first attempt with no command can land unchecked.

#### Reported typecheck failure

**Still unattributed.** `npm run typecheck` (`tsc --noEmit`) exited **0** with no diagnostic in separate temporary copies of [before](../plugins/kit/evals/sources/composer/before/package.json) and [after](../plugins/kit/evals/sources/composer/after/package.json). Each copy had its own install using `npm install --ignore-scripts --no-fund --no-audit`. A second run with `npm run --silent typecheck -- --listFiles` listed 30 project source files before and 90 after.

`npm ls --depth=0` and `./node_modules/.bin/tsc --version` confirmed TypeScript 5.9.3, React and React DOM 19.3.1, `@types/react` 19.3.4 and `@types/react-dom` 19.3.0 in both. Only `after` uses Zustand, resolved to 5.1.0. The fixtures have ranges and no lockfiles.

An earlier local eval reported missing dependencies and registry access problems. The [review scaffold](../plugins/kit/evals/review-ui-clean-composer/scaffold.sh) deliberately omits installation and removes the typecheck instruction. Neither identifies the original checkout, command or first diagnostic. Those are still needed to assign ownership.

#### Five isolated cases

Each disposable repository contains one `Draft.tsx` in the TypeScript project. The test runs `npm run --silent typecheck -- --listFiles`, `npm run --silent lint -- -f json Draft.tsx` and [check-frontend.sh](../plugins/kit/scripts/check-frontend.sh) with that lint command after `--`. It compares the scan with standalone [scan.sh](../plugins/kit/scripts/scan.sh). The scan exited **0** every time.

| Case | Typecheck | Lint / wrapper | Advisory scan | Fixture hook / first landing after rebase |
|---|---|---|---|---|
| String assigned to number | 2 · `Draft.tsx(1,14)` TS2322, type 'string' is not assignable to type 'number' | 0 / 0 | `declarations` | 1 / 1 blocked |
| Explicit `any` | 0 | 1 / 1 · `typescript/no-explicit-any` | `any`, `declarations` | 1 / 1 blocked |
| `showToolbar: boolean` in TSX props | 0 | 1 / 1 · `kit/no-flag-props` | `shape-flag`, `declarations` | 1 / 1 blocked |
| Clean source with `-c missing.json` | 0 | 1 / 1 · `Failed to parse config …/missing.json`, `NotFound`, no rule diagnostics | None | 1 / 1 blocked |
| Clean TSX | 0 | 0 / 0 · no diagnostics | None | 0 / 0 committed and landed |

The compiler listed the actual file. Scan reported one input and Oxlint reported `number_of_files: 1` on clean code. The wrapper preserved the missing-config error verbatim. Exit 1 alone cannot distinguish setup failure from a lint violation.

#### What blocks the workflow

- **Commit.** The test supplies its own pre-commit hook for one Git invocation. It runs typecheck first, then scan and lint if typecheck passes. A failed command blocked that commit. Without the hook, Git accepted all four failures. Kit supplies no automatic frontend hook.
- **Landing.** When the target moved and gates were supplied, [land.sh](../plugins/kit/scripts/land.sh) records pending verification before rebasing. Only a passing command clears it. With no pending check, an unchanged target skips the command. A moved target with lint alone still lets a type error land.
- **Agent compliance.** [Build](../plugins/kit/skills/build/SKILL.md) requires project tests, build, typecheck where available and lint before committing. [Implement](../plugins/kit/skills/implement/SKILL.md) and [orchestrate](../plugins/kit/skills/orchestrate/SKILL.md#verifying) rely on agents to choose and verify the gates, fix failures and recheck. [Landing guidance](../plugins/kit/references/landing.md#gates) trusts earlier runs, defers slow checks until after landing and excludes Stack tasks from `land.sh`. The script has no record of earlier success.
- **Advisory review.** [UI](../plugins/kit/skills/ui/SKILL.md#done-when) asks for the project lint command when available and requires each scan candidate to be fixed or explained. [Review](../plugins/kit/skills/review/SKILL.md#extra-lenses) appends read-only lint for kit-lint projects, retains errors or reports unavailable lint, and verifies scan candidates separately. The wrapper runs only the command supplied after `--`. No agent evaluation tested compliance, and downstream hooks and CI were outside scope.

#### Type-aware lint audit

The [adoption instructions](../plugins/kit/templates/oxlint/README.md#adopt) recommend `"lint": "oxlint"`. With Oxlint 1.98.0, `oxlint --print-config` showed 16 enabled rules and the default correctness category disabled in the [config](../plugins/kit/templates/oxlint/.oxlintrc.json). Matching the six built-ins against `oxlint --rules -f json` showed `type_aware: false` for both React rules, both JSX accessibility rules and TypeScript's `no-explicit-any` and `no-non-null-assertion`. The ten [kit rules](../plugins/kit/templates/oxlint/kit-lint/index.mjs) use syntax, paths and settings. Neither the template nor the wrapper enables compiler diagnostics. The separate compiler run comes from the project or agent.

Separate controls used `oxlint-tsgolint@7.0.2008` alongside Oxlint in a temporary copy. The five-case command needs no type-aware helper.

- On the bad assignment, `oxlint --type-aware -f json Draft.tsx` exited 0. Adding `--type-check` exited 1 with `typescript(TS2322)`. Without the helper, type-aware mode failed to start. `--type-check` alone required type-aware mode.
- On `Promise.resolve(1)`, the template passed. Adding just `--type-aware` or just `-D typescript/no-floating-promises` also passed. Using both exited 1 with `typescript(no-floating-promises)`, confirming that a typed rule could run.
- Changing the direct boolean to `type Visible = boolean` and `showToolbar: Visible` passed plain and type-aware lint. [no-flag-props](../plugins/kit/templates/oxlint/kit-lint/no-flag-props.mjs) checks for a literal `TSBooleanKeyword`.

### What the scan fix verified

At `24395fe`, review skipped the scan when kit-lint ran. The [coverage inventory](../plugins/kit/templates/oxlint/README.md#scan-coverage) found 2 fully covered checks, 10 partially covered and 5 missing. The missing checks are `mode-prop`, `mirror-callback`, `setter-in-context`, `declarations` and `repeated-switch`.

[Review](../plugins/kit/skills/review/SKILL.md) and [UI](../plugins/kit/skills/ui/SKILL.md) now use [check-frontend.sh](../plugins/kit/scripts/check-frontend.sh). It runs the full [scan](../plugins/kit/scripts/scan.sh) first, then the optional project command after `--`. It preserves lint output and exit status. Distinct scan checks on one line survive. Review counts each pass separately, groups findings by cause and groups dismissals by reason.

The [scan regression tests](../plugins/kit/templates/oxlint/README.md#test-scan-and-lint-together) originally passed with Node 26.15.0 and Oxlint 1.98.0. They cover lint violations, scan without kit-lint, passing lint with scan candidates, clean input and a broken config. The [enforcement command](#verify-enforcement) includes those tests.

| Composer target | Lint errors | Scan candidates | Observation |
|---|---:|---:|---|
| `before/src/composer/MessageComposer.tsx` alone | 15 | 21 | One `mirror-callback` at line 42. [ForwardDialog](../plugins/kit/evals/sources/composer/before/src/forward/ForwardDialog.tsx#L38) passes `setIsNoteEmpty`, confirming the caller copies state. |
| `before/src` | 68 | 99 | Both callback declarations surfaced, one in the composer and one in its provider. |
| `after/src` | 0 | 91 | 90 declaration counts and one `setter-in-context` candidate in `ThreadComposerProvider.tsx`. |

For both trees, lint diagnostics matched standalone Oxlint and scan-only output matched `scan.sh`. The counts measure evidence for review. No paid model run tested whether agents follow the new reporting instructions or group duplicates correctly.

### Which tool should do the work?

**Recommendation for discussion.** Keep Git operations and command execution simple. Let the question determine how much of the source a check needs to understand.

| Question | Starting point | Boundary |
|---|---|---|
| Did the supplied checks pass on this worktree? | Git and a small shell driver such as [land.sh](../plugins/kit/scripts/land.sh) | Track outstanding verification explicitly. Keep this path usable in projects without Node. |
| Did the compiler, tests or lint fail? | The project’s own commands | Preserve diagnostics and exit status. Report a broken or missing tool separately from a clean run. |
| Is this syntax present in code? | Existing lint rules, then a small syntax rule when needed | Parse a file once per tool. Account for project exceptions. |
| Does this value reach a control through unrelated components? | A read-only Node command using TypeScript project information | Resolve bindings, imports and aliases. Include local reads, source locations and unknowns. |
| Did Save affect only the intended draft? | An executable interaction test | Observe the saved identity and values through the real controls. |
| Does the abstraction earn its cost? | A reviewer and a reader using examples and a follow-up diff | Keep the architectural verdict with the reader. |

**Small local experiment at `d14ad84`.** A disposable Git project held six TSX files. Each file went through the scanner’s `shape-flag` check, the template’s [no-flag-props](../plugins/kit/templates/oxlint/kit-lint/no-flag-props.mjs) rule with Oxlint 1.98.0 and a temporary TypeScript 5.9.3 probe. The probe inspected property signatures and resolved the member type. It did not infer whether a member was a component prop.

| TSX input | Shell scan | Kit lint | TypeScript found a boolean member |
|---|---|---|---|
| `showToolbar: boolean` in component props | Flag | Flag | Yes |
| `showToolbar:boolean` | Miss | Flag | Yes |
| Line break after the colon | Miss | Flag | Yes |
| Comment containing the same declaration | Flag | Clear | No |
| `showToolbar: Visible` with `type Visible = boolean` | Miss | Miss | Yes |
| Unrelated `ServerResponse` field in the TSX file | Flag | Flag | Yes |

Text matching depends on formatting. Syntax distinguishes comments from declarations. Resolving a type handles the alias. Deciding whether the field controls UI still requires checking where it is used.

The repository’s [standards check](../standards-check.mjs) already loads TypeScript from a project and walks one file. The proposed tracer needs the surrounding project too. It must resolve the consumer of a prop even when the diff only touches an intermediate component.

Keep [check-frontend.sh](../plugins/kit/scripts/check-frontend.sh) as the entry point for now. Preserve the existing scanner’s coverage in projects without kit-lint while comparing replacements on fixtures. Retire duplicate checks only after measuring the gaps. Keep the [prop tracer](#proposed-experiment--trace-forwarded-props) separate until it earns its setup and runtime cost. A switch from shell to JavaScript with the same regular expressions would retain the same blind spots.

## Research background

### What Eric wants

Eric identified four recurring problems with generated code. Components drill props through unrelated layers, encapsulate poorly, miss composition opportunities, and form modules that are hard for humans to read. His strongest positive reference is **shadcn-vue**, especially compound components and composables that give parts access to shared state. He wants more validation in deterministic tools while retaining serious model evaluation where judgment matters.

Eric has no finished reference slice in the review app yet. He chose ownership over a fixed drilling threshold and scoped providers where shared behaviour warrants them. No default state library was chosen.

### Original design prompt

Imagine an editor whose Save action moves from its footer into a page toolbar. Next, allow two independent editors on one page. Both designs below are sketches.

```vue
<!-- A. The page owns a draft and wires direct consumers. -->
<PageToolbar>
  <Button :disabled="!draft.canSave" @click="draft.save">Save</Button>
</PageToolbar>
<DraftFields v-model="draft.fields" />
```

```vue
<!-- B. The editor provides one draft to its parts. -->
<DraftProvider :document="document">
  <PageToolbar>
    <DraftSave>Save</DraftSave>
  </PageToolbar>
  <DraftFields />
</DraftProvider>
```

A is easy to follow when the page has two direct consumers. B earns its extra abstraction when independently placed parts share the same interaction. In B, each provider owns a draft. A composable such as `useDraft()` reads the nearest provider and exposes capabilities such as `canSave` and `save()`. The toolbar knows nothing about drafts. The caller supplies the copy. A poor third design passes `canSave`, `onSave` and `showSave` through layout components or bundles them into a `config` prop.

For the decision and follow-up changes, see [Start with explicit behaviour](../plugins/kit/references/frontend-engineering.md#start-with-explicit-behaviour).

## Research and existing evidence

### External references

- [shadcn-vue Card](https://www.shadcn-vue.com/docs/components/card) demonstrates composition through caller-supplied regions and content. [Sidebar](https://www.shadcn-vue.com/docs/components/sidebar) adds a provider, a trigger and a composable for custom controls. Together they illustrate when structure alone suffices and when parts need shared behaviour.
- [Vue provide/inject](https://vuejs.org/guide/components/provide-inject.html) explains nearest-provider resolution and keeping state changes with the provider. A composable can wrap injection. A composable that creates fresh local state on every call would give each part its own draft. Test instance isolation explicitly.
- Lauren Tan’s [discussion of software factories and feedback loops](https://www.youtube.com/watch?v=7_kbBlaCQ9k) provides background. [Interview notes at 21–22 minutes](https://postgrok.com/sources/2026-10-05-youtube-poteto-software-factory) describe extracting repeatable actions into tools and keeping skill instructions light. The latter is a secondary summary. [OpenAI’s harness engineering account](https://openai.com/index/harness-engineering/) gives a concrete example of architectural checks with actionable diagnostics. Treat these as design precedents. Measure whether each rule improves Eric’s code.

### Read these files in kit

Paths below are relative to [plugins/kit](../plugins/kit/).

| Read | Why |
|---|---|
| [Composer decision log](../plugins/kit/evals/sources/composer/log.md) | Start at Decisions. Eric accepted separate providers even with similar wiring, and rejected parts that read context merely to print a caller-owned title. Some decisions are explicitly local or soft preferences. |
| [UI evaluation summary](../plugins/kit/evals/results-summaries/2026-12-09-review-ui/SUMMARY.md) | Eleven review cases and two build cases. The historical lint run found 67 errors before and zero after. Most review graders measured reports. Three runs per arm and tuning on the composer limit what scores establish. Keep transfer cases separate. |
| [UI skill](../plugins/kit/skills/ui/SKILL.md), [TSX rules](../plugins/kit/rules/tsx.md), [composition review](../plugins/kit/skills/review/references/composed.md) | Compare generation and review guidance. The UI skill rejects named slots while TSX allows them. Clarify which caller choices matter and how each framework expresses them. No Vue rule file existed at the inspected revision. |
| [Oxlint template](../plugins/kit/templates/oxlint/README.md#scan-coverage), [combined command](../plugins/kit/scripts/check-frontend.sh), [regression tests](../plugins/kit/scripts/check-frontend.test.mjs) | The inventory records where lint overlaps the scan. The tests show how to run both in a temporary project and preserve failures. |
| [Review profile](../plugins/kit/skills/review/references/profile.md), [setup](../plugins/kit/skills/setup/SKILL.md) | Reuse the existing Exemplars section for project examples and exceptions. Setup copies rules into projects. The installed Codex UI skill in this session lacked newer layer and state ownership guidance from source. Check versions before attributing differences to the model. |
| [Deterministic cognitive layer idea](ideas/deterministic-cognitive-layer-for-claude-code.md) | Reuse the idea of recording verdicts and corrections. A few fixture decisions in Markdown are enough to begin. |

### Exploratory scan

A read-only TypeScript AST probe inspected named function components, collected prop references used only as direct JSX attributes, and joined simple paths by component and prop names. Manual inspection confirmed these examples. The probe was temporary and has not been saved as a tool.

- In `evals/sources/composer/before`, six props passed directly from `Workspace` to `Sidebar`. One path was `Workspace.onToggleMute → Sidebar.onToggleMute → ChannelList.onToggleMute → ChannelListItem.onToggleMute`. The accepted rewrite removed those six transfers.
- In `after`, `currentUserId` still travels through `ChannelView → ThreadPanel → ThreadConversation → MessageList`. The list uses it to decide whether a message can be edited. See [Scope state to the interaction](../plugins/kit/references/frontend-engineering.md#scope-state-to-the-interaction) for an alternative.
- In the review app, `assets` travelled through `ReviewSessionContent → NoteList → IssueDetails → MarkedPixels → Evidence`. Grouping by destination component name also flagged three playback callbacks wired to three different buttons. That is a useful false positive to guard against.

The probe could miss spreads, wrappers and aliases, and confuse unrelated declarations with identical names. Use these observations as fixture leads. A depth or prop-count limit alone would reward bundling values and moving everything into context.

## Proposed experiment — trace forwarded props

1. **Write fixtures first.** Extract a small TSX example with the mute callback crossing intermediate components. Include a renamed prop, an unrelated component with the same name, direct button wiring, and a component that actually uses the value. Use `currentUserId` as a calibration case. Include a component that reads a value for a key or class and also forwards it.
2. **Build one read-only check.** Start with a Node script under `plugins/kit/scripts/` using the TypeScript compiler API. Document how it finds TypeScript in a project or fixture. Resolve imports and lexical bindings. Trace unchanged prop transfers. Record any local reads alongside the transfers so a key or class name cannot silently hide a path. Mark unsupported flows such as unresolved spreads as unknown. Analyse the surrounding project so a changed file can be the middle of a path.
3. **Report evidence.** Emit a stable check name, file and line per hop, consumer, and any uncertainty. Show one path once. In normal use, prioritise new paths that touch the diff. Include a short remediation question such as “Could the owner place this control directly, or does it belong to a shared interaction?” Keep results advisory.
4. **Verify without a model.** A local command should run fixtures from a clean checkout with documented dependencies. Assert the exact path and renamed endpoint, no joined path across same-named components, no drilling report for direct controls, and explicit incomplete coverage for unsupported cases. Test stable output and distinguish tool failure from a clean run.
5. **Try the real examples.** Run against both composer trees. Record misses, noisy reports and Eric’s verdicts. Only then decide whether integration into build and review is worth the cost. A TSX proof establishes no Vue coverage. Add a Vue template adapter and matching fixtures if Vue is a target.

**Done when** another session can run the check, reproduce one useful finding and one clean example, see its limitations, and explain what still needs judgment. No paid agent run is required to test this script.

## How the pieces would work together

| Stage | What kit does | What proves it worked |
|---|---|---|
| Design | Read project exemplars and sketch the consumer API before implementing a substantial interaction. Identify the owner, actions, and parts the caller can move or omit. | A human can explain the feature and locate the rule that would change. |
| Build | Run the project’s type checker, lint and behavioural tests. Run cross-file analysis alongside lint. | Hard failures have commands, locations and fixes. Advisory output lists concrete paths. |
| Review | Give the reviewer the diff, relevant standards and analysis output. Ask whether the intermediary owns a decision and whether the proposed repair would hide a dependency. | Each finding cites the actual code, a consequence and a feasible change. A clean review is valid. |
| Learn | Record accepted and rejected findings, their scope and a counterexample. | Repeated objective failures become tested checks. Context-dependent decisions become examples or judgment evals. |

Keep each principle in one authoritative place. Link to it from generation and review. Put framework syntax in language rules and project-specific exceptions in project profiles. Introduce a separate standards directory only if it cuts duplication. A future `kit doctor` could compare source, installed skills, copied rules and enabled checks, while preserving deliberate project overrides.

### How to evaluate generation quality

- **Every relevant change** runs cheap fixture tests for checks. Separate actual violations from advisory evidence. Count rejected diagnostics and missed planted cases.
- **When changing generation guidance** run a small build case with the same model, scaffold and budget in both arms. Grade the resulting files and executable behaviour. Existing starting points are [new surface](../plugins/kit/evals/build-ui-new-surface/case.yaml) and [status notice](../plugins/kit/evals/build-ui-status-notice/case.yaml). The latter’s scaffold has no test runner and one grader reads the final message. Supply a runnable harness before claiming behavioural coverage.
- **For evaluation of maintainability** give a fresh agent an unseen follow-up on the generated code. Move Save, add a second editor, then change only one editor’s validation. Assert that Save targets the correct draft, invalid submissions stay blocked and one editor cannot affect the other. Inspect changes to unrelated interfaces, new flags, and the number of intermediary components that now know about saving. Treat counts as clues. A giant file can win a file-count metric.
- **For human readability** ask a fresh reader to locate the validation rule and explain how to add a control. Compare their answer with the implementation. Let Eric judge whether the code communicates its purpose. Keep a held-out domain to detect overfitting.

Record the source revision, installed kit version, model, cost, checks run and failures. The existing [eval runner](../plugins/kit/evals/run.sh) can execute paid model calls. Start with deterministic tests, then choose a narrow case and a budget. Keep professional code and private traces in their originating project. Recreate reusable lessons with synthetic examples.

### Decision record to reuse

```md
## Decision under discussion
- Change the caller needs to make
- Accepted example and why
- Rejected example and why
- Counterexample where the other design wins
- Scope — general, framework, project or one feature
- Evidence a tool can collect
- Judgment left to a reviewer
- Regression fixture or follow-up task
```

The long-term measure is whether Eric keeps more generated code, spends less time repairing its structure, and can still understand and extend it weeks later.
