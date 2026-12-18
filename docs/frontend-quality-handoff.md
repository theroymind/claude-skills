# Handoff — Teaching kit to produce readable, composable frontends

17 December 2026 · `claude-skills` · Scan regression reproduced at `24395fe`

## Start here

Work in `~/Development/claude-skills`. The product is **kit**, used across Eric’s personal and professional projects. The review app in the neighbouring repository prompted the conversation. It is an optional place to try an idea. Keep the standard portable and examples safe to share.

### Where we left off

**Scan coverage is restored. Verify enforcement next.** We know the checks can surface problems. We still need to establish which failures stop work before a commit or landing.

The [frontend engineering standard](../plugins/kit/references/frontend-engineering.md) records the agreed Save, contract, forwarding and message decisions. Both composer trees are works in progress. Use the explicit decisions when a fixture differs. The README links to the standard. Generation and review guidance still need alignment.

Use the skills and scripts in this checkout. Installed skills and downstream projects were untouched and may differ from the source here.

### Prompt for a fresh session

> Read `docs/frontend-quality-handoff.md` and `plugins/kit/references/frontend-engineering.md` in this checkout. Start with “Verify enforcement” below. Investigate the reported typecheck failure, audit type-aware linting and build a repeatable local test for the five cases. Trace which failures actually block work. Keep changes in kit and leave downstream projects alone. Use temporary fixtures and no paid model calls. Report commands, results, ownership of failures and anything still unproven.

### Verify enforcement

1. **Locate the typecheck failure.** Its original command, diagnostic and owning checkout remain unconfirmed. Start with temporary copies of [before](../plugins/kit/evals/sources/composer/before/package.json) and [after](../plugins/kit/evals/sources/composer/after/package.json). Both define `npm run typecheck` as `tsc --noEmit`. Install each fixture’s dependencies separately. Record the versions, command, exit status and first diagnostic. If neither reproduces the report, leave its origin open and continue with the controlled cases.
2. **Trace the gates.** Read [build](../plugins/kit/skills/build/SKILL.md), [UI](../plugins/kit/skills/ui/SKILL.md), [landing gates](../plugins/kit/references/landing.md#gates) and [land.sh](../plugins/kit/scripts/land.sh). Compare the [Oxlint config](../plugins/kit/templates/oxlint/.oxlintrc.json) with the command actually run. Identify which rules use type information and whether the workflow runs the TypeScript compiler separately.
3. **Test one failure at a time.** Reuse the temporary project setup in [check-frontend.test.mjs](../plugins/kit/scripts/check-frontend.test.mjs). Exercise the relevant command and its caller. Use a disposable Git repository for any landing test.

| Case | Evidence to collect |
|---|---|
| TypeScript error | Assign a string to a number. Identify which command rejects it and whether work can continue. |
| Built-in lint violation | Use an explicit `any`. Confirm `typescript/no-explicit-any` runs. |
| Custom lint violation | Use `showToolbar: boolean` in a TSX props type. Confirm `kit/no-flag-props` runs. |
| Broken lint setup | Supply a missing config. Preserve the failure reason and distinguish it from rule violations. |
| Clean implementation | Confirm each required command actually checked the fixture and passed. |

**Done when** one documented local command reproduces the five outcomes. For each, report the diagnostic, exit status and whether the workflow blocked, continued or left the decision to an agent. Separate executable behaviour from instructions that still need an agent evaluation. Keep advisory scan candidates separate from gate failures.

### What the scan fix verified

At `24395fe`, review skipped the scan when kit-lint ran. The [coverage inventory](../plugins/kit/templates/oxlint/README.md#scan-coverage) found 2 fully covered checks, 10 partially covered and 5 missing. The missing checks are `mode-prop`, `mirror-callback`, `setter-in-context`, `declarations` and `repeated-switch`.

[Review](../plugins/kit/skills/review/SKILL.md) and [UI](../plugins/kit/skills/ui/SKILL.md) now use [check-frontend.sh](../plugins/kit/scripts/check-frontend.sh). It runs the full [scan](../plugins/kit/scripts/scan.sh) first, then the optional project command after `--`. It preserves lint output and exit status. Distinct scan checks on one line survive. Review counts each pass separately, groups findings by cause and groups dismissals by reason.

Run the regression suite from the repository root with Bash, Node 22+ and npm.

```sh
npm exec --yes --package=oxlint@1.98.0 -- node --test plugins/kit/scripts/check-frontend.test.mjs
```

All five regression tests passed with Node 26.15.0 and Oxlint 1.98.0. They cover lint violations, scan without kit-lint, passing lint with scan candidates, clean input and a broken config. Oxlint exited 1 for both violations and a missing config. The diagnostics distinguish them. All 40 [plugin tests](../plugins/kit/templates/oxlint/kit-lint/rules.test.mjs) also passed with `node --test kit-lint/rules.test.mjs` in a temporary copy of the template with Oxlint installed.

| Composer target | Lint errors | Scan candidates | Observation |
|---|---:|---:|---|
| `before/src/composer/MessageComposer.tsx` alone | 15 | 21 | One `mirror-callback` at line 42. [ForwardDialog](../plugins/kit/evals/sources/composer/before/src/forward/ForwardDialog.tsx#L38) passes `setIsNoteEmpty`, confirming the caller copies state. |
| `before/src` | 68 | 99 | Both callback declarations surfaced, one in the composer and one in its provider. |
| `after/src` | 0 | 91 | 90 declaration counts and one `setter-in-context` candidate in `ThreadComposerProvider.tsx`. |

For both trees, lint diagnostics matched standalone Oxlint and scan-only output matched `scan.sh`. The counts measure evidence for review. No paid model run tested whether agents follow the new reporting instructions or group duplicates correctly.

### After enforcement

These are proposals. The standard records the agreed design decisions.

1. **Align generation and review.** Link the standard from UI and composition review. Revisit the blanket wrapper ban, three-component context threshold and conflicting slot guidance. Check the dialog and Save examples in both directions.
2. **Improve deterministic checks.** Use the `after` results to reduce declaration noise without losing useful evidence. Then consider the [advisory prop tracer](#proposed-experiment--trace-forwarded-props). Test mixed reads and forwarding before choosing where a trace ends.
3. **Evaluate maintainability.** Give a fresh agent an unseen [follow-up change](../plugins/kit/references/frontend-engineering.md#judge-the-design-by-the-next-change). Verify behaviour and ask Eric to judge readability.
4. **Compare models last.** First compare source, installed skills, copied rules and enabled checks. Preserve deliberate overrides. A `kit doctor` command is one possible implementation.

## Research background

### What Eric wants

Eric identified four recurring problems with generated code. Components drill props through unrelated layers, encapsulate poorly, miss composition opportunities, and form modules that are hard for humans to read. His strongest positive reference is **shadcn-vue**, especially compound components and composables that give parts access to shared state. He wants more validation in deterministic tools while retaining serious model evaluation where judgment matters.

Eric has no finished reference slice in the review app yet. He has not chosen a universal threshold for drilling, a default state library, or a rule that every feature needs a provider.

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
