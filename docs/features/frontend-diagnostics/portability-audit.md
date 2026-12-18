# Which frontend diagnostics travel well?

18 December 2026 · Audited local `master` at `c06f86e` · [Measurements and reproduction](tasks/audit-frontend-diagnostics.md)

**After the audit.** Eric agreed to keep the independent project gates and use the shared scan to locate risks for review. Projects select conventions for files, APIs, imports and styling. The [first change](tasks/align-scan-review.md) updates review, generation and grading. The tables below describe the audited checks and proposed changes to defaults. Scanner and template settings remain unchanged.

## Why this order

- **Four regressions survived the static checks we tried.** In separate copies of the reworked composer, Enter sent an empty draft, a failed send erased text, an old response cleared newer suggestions, and an unmounted shortcut still consumed a key. Each broke a behaviour test. Typecheck passed and scan, template, typed and experimental lint results matched the unchanged copy.
- **A one-line edit can move a responsibility.** To remove Emoji from replies only, we added `showEmoji={mode !== 'thread'}` to the original [shared composer](../../../plugins/kit/evals/sources/composer/before/src/composer/MessageComposer.tsx#L225). In the rewrite we removed `<Composer.Emoji />` from [ThreadComposer](../../../plugins/kit/evals/sources/composer/after/src/thread/ThreadComposer.tsx#L19). Both kept Emoji in channels. Neither changed a public interface or diagnostic total. The first adds a thirteenth branch on `mode`. The second lets a reader find and change the decision in the reply toolbar. That locality is the reason to prefer it.
- **Reports measure different things.** Of 66 template errors in the original, 29 concerned colours or spacing and four described two click targets. The rewrite's single scan candidate was a thread checkbox setter. Look for a broken invariant before requiring an action wrapper. Both trees still discard a [typing request that can reject](tasks/audit-promise-handling.md#composer-results).

## What has authority

Today the [advisory pass](../../../plugins/kit/scripts/scan/oxlint.json) has 16 default signals and an optional declaration inventory. The [adoption template](../../../plugins/kit/templates/oxlint/.oxlintrc.json) sets 16 rules to error, including three outside the scan. The two [typed checks](typed-lint.md) are opt-in. The tables cover each rule, including distinct detectors grouped under the same scan name. The private `scan/checked` marker measures visits only.

| Decision | Recommended owner |
|---|---|
| **Blocking** | The project's required compiler, lint, tests, build and verification. Preserve failures and raw output, including configuration errors. Even a project-specific convention can block when adopted. Proposed changes below concern future kit defaults only. |
| **Advisory** | Kit can show a location, binding, consumer or risky operation. State what matched and how to check the consequence. Group duplicates by cause. A project command returning zero gives [insufficient evidence to suppress overlapping checks](enforcement-gaps.md#2-establish-lint-coverage-before-retiring-overlap). |
| **Reviewer judgment** | Decide who owns the behaviour, whether the next change is easier, and whether an exception applies. Use the [engineering standard](../../../plugins/kit/references/frontend-engineering.md) for design choices the project leaves open. A threshold alone cannot justify extraction, context or a new API. |

**Reading the tables.** Each row gives a recommendation. “Delegate” means leave enforcement to a project that chooses the policy. “Retire” means remove a routine signal while keeping useful design guidance. The [evidence record](tasks/audit-frontend-diagnostics.md) distinguishes measured failures from design judgments.

The [scan names](../../../plugins/kit/scripts/scan.mjs) appear alongside their underlying rules. The scan alone adds `mode-prop`, `repeated-switch`, `mirror-callback`, `setter-in-context` and optional `declarations`. It also adds detectors under `click-on-static`, `index-key`, `any` and `shape-flag`. The template alone checks derived state, UI imports and layers.

## Interaction and identity

| Check and proposal | Failure and reasonable alternative | Limits and repair |
|---|---|---|
| `click-on-static` · `jsx-a11y/no-static-element-interactions` — **keep**, project error and scan evidence | The original emoji trigger is a clickable `div`. A named button exposes the action. | A backdrop may just dismiss on a pointer event. A role alone can silence the rule. Prefer a native control and test focus. |
| `click-on-static` · `jsx-a11y/click-events-have-key-events` — **keep**, project error and scan evidence | A mouse-only action excludes keyboard users. Use button activation or a correctly implemented custom control. | A no-op handler passes. A container can delegate to a real control. Check Tab and actual activation with Enter and Space on buttons. Report one cause with the preceding rule. |
| `click-on-static` · `jsx-a11y/no-noninteractive-element-interactions` — **keep** advisory, scan only | A clickable list item with a key handler still lacks an interactive control. Place a button inside the item. | Event delegation and propagation guards can be valid. The scan checks clicks. Broadening to default handlers also reported both dialogs stopping mouse-down propagation. |
| `index-key` · `react/no-array-index-key` — **downgrade** to advisory across projects | Reordering editable rows moved the edit to the wrong record. Key by durable identity. The original fixed emoji list has no such reorder. | The message bans indices even for static decoration. Missing and random keys escaped. Test reorder, insertion or deletion before claiming data loss. |
| `index-key` · `scan/index-key` — **keep** advisory, scan only | The built-in missed the second parameter of an inline `Array.from` mapper used as a key. It can cause the same edit loss. | Also flags three fixed placeholder spans. Indirect keys can escape. Keep the existing stability question and group with the preceding check. |

## Types and failures

| Check and proposal | Failure and reasonable alternative | Limits and repair |
|---|---|---|
| `any` · `typescript/no-explicit-any` — **keep** built-in, project error where adopted and scan evidence | `name.trim()` threw on a number accepted through `any`. Parse unknown data or preserve the real generic type. | Third-party adapters may require `any`. Implicit values from JSON escape. Changing the annotation alone cannot validate data. |
| `any` · `scan/through-unknown` — **refine** advisory, scan only | A double assertion to a named record allowed the same crash. Validate fields at the boundary. | The scan calls this `any` even when neither type is `any`. Name the double assertion. Check intentional interop casts. Single assertions escape. Use existing typed lint when available. |
| `non-null` · `typescript/no-non-null-assertion` — **downgrade** to advisory across projects | `input!.trim()` threw on null. Guard or fail explicitly where the missing value has meaning. | Also flags a synchronous `Map.has` then `get` on known string entries. Casts escape. Optional chaining can silently skip a required write. Verify the invariant and failure policy. |
| `enum` · `kit/no-enum` — **delegate** to project TypeScript policy | Numeric reverse mappings can surprise code iterating values. String enums can be a deliberate API. | Both ordinary and const enums fail. Rewriting to an object can break reverse lookups. No general failure demonstrated. Use `oxc/no-const-enum` for a const-only restriction. Neither rule validates wire values. |
| `typescript/no-floating-promises` — **keep** opt-in project error | A rejected search can escape. Return to an observing caller or handle failure where it can be shown. | Some reported sends already catch failures. Explicit `void` and ignored callback results escape. Require a rejection test before duplicating handling. |
| `typescript/no-unsafe-type-assertion` — **keep** opt-in warning | A cast JSON body can lack a required field. Decode external input. | A DOM listener can have a justified target invariant. Removing the cast can expose implicit `any`. Check the source and guard before demanding a schema. |
| Stricter floating plus `typescript/no-misused-promises` — **keep** as project audit only | Found four of six escaped rejections in the [callback trial](tasks/audit-promise-handling.md#runtime-controls). Explicit handling or a callee with a tested policy can work. | Missed a concise discard and a rethrow. Also warned on an internally handled operation. No shared callback syntax or formatter rule. |

## Composition and ownership

These checks address maintainability. The strongest example is [Forward](../../../plugins/kit/evals/sources/composer/before/src/forward/ForwardDialog.tsx#L22). An optional note became mandatory because the footer copied emptiness and drove submission through a ref. The [reworked provider](../../../plugins/kit/evals/sources/composer/after/src/forward/ForwardComposerProvider.tsx#L9) decides eligibility from the target. A test can verify that requirement across designs. Removing a prop or ref alone cannot.

| Check and proposal | Failure or change to try | Alternative, blind spot and repair |
|---|---|---|
| `text-prop` (`kit/no-text-props`) — **downgrade** to advisory | Adding an icon beside caller copy can keep growing a generic button API. Offer children or native naming attributes. | Invoice titles can be data. The original IconButton maps its required label to an accessible name. Imported props escape. Preserve that name through any rewrite. |
| `content-prop` (`kit/no-content-props`) — **refine** to advisory | A hidden footer renderer can obscure where actions appear. Show the parts at the call site when placement belongs there. | A numeric `lineItems` array was summed. Some libraries require render props. Drop suffix-only conclusions. An opaque wrapper under `children` escapes. Ask who chooses the actions. |
| `shape-flag` (`kit/no-flag-props`) — **downgrade** to advisory | Removing Emoji touched shared workflow code. Let callers place optional parts when they own that choice. | `showNegative` controlled a number's sign. `config` bundles and imported fields escape. A boolean name cannot establish a region. Trace its use. |
| `shape-flag` · `scan/shape-flag` — **retire** the extra `with*` and `no*` guess | `withToolbar` can hide layout wiring. The same review question applies to the consumer. | `noWrap` controlled text wrapping. Renaming to `compact` escapes. No independent gain shown over inspecting the composition. |
| `mode-prop` — **retire** standalone alerts | A shared mode can mix edit, forward and send policy. The sole composer hit was already in a file with five branches on that mode. | Currency or density variants can be local choices. Other names escape. Inspect the decisions together before splitting workflows. |
| `repeated-switch` — **keep** advisory | Five provider branches and twelve composer branches locate repeated workflow decisions. Check the next surface-specific change. | Three comparisons in one icon lookup also fire. Different bindings and files can hide real duplication. Show the sites together. Never prescribe a provider by count. |
| `ref-handle` (`kit/no-imperative-handle`) — **refine** to advisory | A footer calling `ref.submit()` can bypass the owner of eligibility. Follow both ends. Wire one local action directly or share the scoped action. | A focus-only DOM handle also fires. A caller alone passes. The current message assumes state control. Identify the exposed operation first. |
| `mirror-callback` — **keep** advisory | `onEmptyChange` fed the parent's `setIsNoteEmpty`. Follow the callback to its storage and reads. | `onOpenChange` may notify or control a widget. Renamed or non-boolean copies escape. Keep a single authority where state must agree. |
| `setter-in-context` — **keep** advisory | A consumer could clear `isSending` before completion. Protect a real transition with a named action. | The [thread checkbox](../../../plugins/kit/evals/sources/composer/after/src/thread/ThreadComposer.tsx#L26) supplies a boolean directly. Imported contexts or spreads can escape. Explain the invariant before adding indirection. |
| `kit/no-derived-state` — **refine** to advisory, template only | The original committed nonempty text with `isEmpty` still true. Derive pure emptiness at render. | An editable draft initialized and reset from a prop also fires. Other calls escape. Reset by key only when everything should reset. [Two built-ins](comparison.md#effects) had different misses and noise. |
| Standalone prop tracing — **keep** optional evidence | A moderator change should leave a panel's API alone. The [traces](../../../plugins/kit/evals/results-summaries/revised-prop-traces.md#read-the-panel-first) locate the edit check and delegated Close. | Keep Close in the panel contract. Conditional spreads and incomplete routes limit conclusions. Review ownership without a depth threshold. |

The scan follows some local nullable types and aliases that the template leaves alone. Neither covers arbitrary imported, inferred or wrapped component contracts. Avoid rewarding a rename or moving the same API into a different file.

## Project conventions

| Check and proposal | Failure or change to try | Alternative, blind spot and repair |
|---|---|---|
| `several-components` (`react/no-multi-comp`) — **delegate** to project lint | Unrelated workflows in one file make the right edit hard to find. | Co-located dialog parts may be easy to read. One giant component passes. Judge extraction by what opening another file teaches. |
| `declarations` — **keep** optional inventory | Unrelated exports can reveal a file with multiple reasons to change. | A draft type, defaults and reset can belong together. Local mentions omit external users. Inspect consumers. No default counts or split recommendation. |
| `raw-colour` (`kit/no-raw-colour`) — **delegate** to design-system policy | Hard-coded banner colours can miss a theme change. Use the project's palette when applicable. | The scan flagged an allowed theme definition. Both passes flagged a fragment held in a variable and missed RGB. Establish colour use and approved paths first. |
| `inline-style` (`kit/no-inline-spacing`) — **delegate** to design-system policy | Repeated fixed spacing can drift. Use supported classes or tokens. | Both flagged a CSS token and zero padding. Computed values escape, including valid indentation. Asking for a token already in use is unhelpful. |
| `kit/ui-boundary` — **delegate** to project import policy, template only | A display primitive loading app data couples it to the app. Pass data in when the primitive should be reusable. | Both a type import and a runtime re-export from `../api` failed. `../api.js` resolved to the same source and passed. Match declared restrictions and explain whether type dependencies count. |
| `kit/layers` — **delegate** to project import policy, template only | Upward imports and sibling page dependencies can force unrelated features to change together. Use an allowed shared module or invert the dependency. | A flat project or a shared route contract can allow these edges. Unknown aliases and indirect imports escape. Prefer existing boundary checks or restricted imports for explicit paths. Require a layer map before enforcing direction. |

## Decisions before changing defaults

1. **Separate a review candidate from a required finding.** At audit time Review limited dismissals of [six signals](tasks/align-scan-review.md#six-review-decisions) to false positives or documented exceptions. Review and UI now accept a concrete reason to keep valid code even when the signal matched. Project errors remain visible. The composer grader that rewarded mentioning one component per file was removed.
2. **Let projects opt into conventions.** Use existing lint settings, formatter, project examples and [profile exceptions](../../../plugins/kit/skills/review/references/profile.md). Focus on introduced risks or a changed consumer exposing an old defect. Avoid unrelated legacy rewrites. Keep the scan independent and report incomplete coverage. No new configuration layer is justified yet.
3. **Require evidence for a custom check.** First reproduce the consequence and a valid alternative, compare existing tooling, and try the proposed repair. Retain a custom detector when it adds useful evidence across these examples. For design questions require a concrete follow-up change. Evaluate future changes against independent cases beyond these related fixtures.

## Highest-value gaps

| Priority | Experiment | Evidence |
|---|---|---|
| 1 · Done | [Run the composer write tests](tasks/test-composer-writes.md#run) through buttons and Enter. | Eight cases caught [six changes](tasks/test-composer-writes.md#reproduce-the-failures), including both write regressions from the audit, overwritten edits and incorrect Forward eligibility. |
| 2 · Done | [Run the async suite](tasks/test-composer-async.md#run) through the workspace, channel, thread and Forward controls. | Sixteen cases caught eight isolated regressions. They also exposed stale recipient suggestions, overlapping status polls and a reply displayed in the wrong thread. [Dependency warnings](tasks/test-composer-async.md#what-exhaustive-deps-adds) caught a missing search input and missed all three bugs. |
| 3 · Done | [Run the browser suite](tasks/test-composer-accessibility.md#run) through sidebar states, toolbar, pickers and form controls. | Thirteen tests caught [14 isolated regressions](tasks/test-composer-accessibility.md#reproduce-the-planted-regressions). The [focus rule](tasks/test-composer-accessibility.md#what-oxlint-found) caught a missing Tab stop but missed a negative index. The label rule missed the lost DM name. One broken form removed a warning. |
| 4 | Check project coverage of `react/rules-of-hooks` and `react/jsx-key`. Exercise conditional renders and reorder editable rows. | The built-ins found planted failures. Missing keys and index keys are distinct. Neither rule proves stability. |
| 5 | Test malformed boundary data. Consider project-only `typescript/no-unsafe-return` where implicit `any` recurs. | The typed rule caught an unsafe JSON return in a control and added no reports on the composers. Further evidence is needed before broader use. |

**Scheduling update.** The [current roadmap](../../frontend-quality-handoff.md#roadmap) pauses priorities 4 and 5. A [pilot on the React case](../frontend-generation/tasks/pilot-transfer-case.md) rehearses the maintainability checks. No project prevalence estimate or generated-code quality score follows from these examples.
