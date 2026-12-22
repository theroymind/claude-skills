# Handoff — Teaching kit to produce readable, composable frontends

22 December 2026 · `claude-skills` · `master`

## Start here

**Both tools have now refactored a real screen from an approved design.** The practice target is the Review App in `~/Development/pixel-art-trainer`. Eric approved each caller sketch before any build. The [record](features/frontend-generation/approved-comparison.md) has both sketches' history, the misses and what the kit changed after each.

| | Codex · `Comparison` | Claude · `ReviewSessionContent` |
|---|---|---|
| Kit used for the build | `575bd32` | `00c0da8` |
| First build keeps the approved caller | Yes, line for line | Yes, with six hook signatures |
| Next edit lands where predicted | Yes, one file | Yes, two edits of four files each |
| Planted breakages missed by the first tests | None of the 11 requested. The review found one more. | 5 of 24 |
| New bugs found by review | None | Four findings, one of them a regression |
| Merged in pixel-art-trainer | `3b173df` | `d295a97`, later fixes to `d7e1d45` |

**A third refactor used the current kit.** Claude rebuilt the [Verify fix dialog](features/frontend-generation/approved-comparison.md#verify-fix-dialog) overnight on 22 December, merged at `1801eb3`. The first build kept the sketch and its tests caught 47 of 48 planted breakages. The proposal still needed pushback on where the provider sits and which hook owns what. Codex then used the same kit for [small fixes](features/frontend-generation/approved-comparison.md#two-verdict-fixes-by-codex).

**Codex then rebuilt the [dashboard](features/frontend-generation/approved-comparison.md#dashboard)** from an approved sketch, merged at `4f8c8e5`. The build was clean. Reaching a sketch Eric liked took several rounds.

**Reopened at `37eea94`.** The Results page design showed two gaps: app states inside shared components, and repeated one-off classes. Eric also asked the kit to [suggest better boundaries](features/frontend-generation/composition-decisions.md#shared-parts-speak-interface-language) itself. Codex and Claude Code both have `20eb810` installed. No proposal has used this version yet.

**The [Results page](features/frontend-generation/composition-decisions.md#shared-parts-speak-interface-language) is rebuilt**, merged at `4b304c0`. Measured layout, colours and text match the old page, and one review found nothing critical. The decisions legend still uses the old colour names beside bars that use the new ones.

**What is unproven.** No first proposal has been approved without pushback. No build has used the rule on [pages of regions](../plugins/kit/references/frontend-engineering.md#list-a-pages-regions) or the [good enough](../plugins/kit/skills/review/SKILL.md#good-enough) stop for reviews. Every case comes from one app. These runs cannot compare Codex with Claude.

**Next, watch the first proposal in a different project.** Is the page a short list of regions? Does data reach them one way? Are rows written out inside their region? Change the kit when a second case shows the same miss.

### Before the refactors

**Stop reviews at good enough.** On 22 December 2026 Eric wrote: "the problem with reviews is they tend to always find something else to fix, we should get to a good enough state without critical failures and go from there otherwise we're burning tokens for nothing." A fix in the Review App had gone through three reviews. The third found three more bugs, two of them added by the earlier fixes. [Review](../plugins/kit/skills/review/SKILL.md#good-enough) now says what is critical and runs once.

**Eric confirmed [design C](features/frontend-generation/tasks/review-dialog-composition.md#confirmed-design-c) after seven rounds.** He kept caller-controlled alignment and revised the order repair to show each choice explicitly. The comparison shares one selection across both sides and the footer. The dialog registers its shortcut once. The [original evidence](features/frontend-generation/tasks/observe-frontend-change.md#observation) covers the two code revisions. C remains a sketch. Leave the [benchmark in draft](features/frontend-generation/composition-benchmark.md#when-to-resume).

**The plan before those refactors was one UI change through Align.** Does the caller sketch reach the task? Does the first implementation keep the agreed parts? Use a different change from the first trial's dialog. Refresh Codex first. The [second refactor observation](features/frontend-generation/tasks/observe-ui-refactor.md) still applies to the result. Use a fresh Codex session in the project. Save the initial implementation before review. Can Eric predict an edit from the caller? When choices submit different values, do the first tests catch a shared handler sending the same value every time?

**Guidance versions.** The first trial used [`f36f155`](features/frontend-generation/tasks/refresh-codex-kit.md#verification). The [verified Codex refresh at `e555ae9`](features/frontend-generation/tasks/observe-ui-refactor.md#starting-point) includes the distinct write and shortcut checks from `3295a42`. [Refactor](../plugins/kit/skills/refactor/SKILL.md#comparison) now compares caller sketches. `e555ae9` also added a video review example. See it with `git show e555ae9:plugins/kit/references/frontend-engineering.md`.

**Standard at `0d0b18d`.** The standard keeps one dialog example. The video review example came from the trial project, so a trial there could only show the model following its own code. Its lessons moved into general rules beside the [forwarding dialog](../plugins/kit/references/frontend-engineering.md#let-each-file-explain-its-own-decisions): explicit order of choices, a part named for what it shows, [provider scope](../plugins/kit/references/frontend-engineering.md#scope-state-to-the-interaction), caller-owned alignment and one shortcut binding. The [interaction checks](../plugins/kit/references/frontend-engineering.md#verify-the-interaction) now state one rule for duplicate writes. A provider is justified by separately placed parts. A second button alone needs none. The checks also cover which choices a surface shows and in what order.

**Planning at `33810e8`.** [Align](../plugins/kit/skills/align/SKILL.md#caller-sketch) sketches an existing UI caller as it stands and with the feature. A feature that lands cleanly needs no reshaping. Otherwise Eric picks from two or three callers, and the boundary names what changes and which neighbours stay. Spec records what the sketch binds: which parts exist, what the caller shows, who owns each rule and the predicted edit. Names and internals stay open. Breakdown keeps the reshaping task free of the feature and puts the predicted edit on the task that completes the sketch. No planning session has used these steps yet. Codex still has `e555ae9`.

**Building rules moved back inline on 21 December.** A retro read the 19 latest finished implementor sessions in two projects. None opened the standard. Only two of them built UI after the move to links, both in Odin, so no React build has tested either version. [UI](../plugins/kit/skills/ui/SKILL.md) and the [React rule](../plugins/kit/rules/tsx.md) now state each rule in a line or two. UI links the standard once, for components with several regions or shared state. Builders follow the caller sketch in the feature's Design. Sketching callers and predicting edits belong to Align, Refactor and Review. The React rule has no relative links, so project copies work alone. Codex still has `e555ae9`.

**Two arms on the first trial's dialog.** Two fresh Codex sessions repeated the first trial from its baseline with the same brief, model and effort. One read a snapshot of the standard taken before the check on visible choices returned and before the planning change. The other had no Kit skills or rule copies. Project lint ran in both. Both passed the project gates and the two browser paths. The project keeps the archive beside the first trial's run, in a folder named `verify-fix-arms-*`. Its `host/key.env` says which arm had Kit.

| Check on the first implementation | P | Q |
|---|---|---|
| Every choice sends the first value | The arm's tests still pass. | The arm's tests fail. |
| Move the last choice first in the dialog's own table | Rendered order stays the same. | The choice renders first. |
| Alignment of the reporting button | Visible at the call site. | Visible at the call site. |
| Shortcut registrations | One, in the comparison wrapper. | One, in the comparison wrapper. |

Neither arm produced design C. Both keep the comparison parts and a loop over the choices inline in the dialog. The rules about local order, caller alignment and distinct writes were written from this dialog's first trial. A difference on those points shows whether the rules are followed. It cannot show that they transfer to another change.

**Stage 3a is complete.** Eric’s [six decisions](features/frontend-generation/composition-decisions.md) are settled. Use `d9f531e` for the original current-kit condition and `f36f155` for revised guidance. The [offline rehearsal](../plugins/kit/evals/results-summaries/frontend-generation/rehearsal/SUMMARY.md) landed at `9e0f4d9`. Weaving informed the guidance. Exclude all weaving material from comparison. Leave `claude-analysis.md` and `codex-analysis.md` alone.

**Blind read done on 21 December.** Eric liked neither arm and called Q, the Kit arm, slightly better. The [loop and inline toggle wiring](features/frontend-generation/composition-decisions.md#fixed-choices-are-placed-not-looped) bothered him in both. Guidance now asks for each fixed choice to be placed by name.

For updates to this record, work directly on local `master` in `~/Development/claude-skills`. Check `git status --short --branch`, `git worktree list` and `git log -5 --oneline` first. Use this checkout’s skills and scripts. Follow the [Herdr instructions](../plugins/kit/references/herdr.md) when delegating. Leave installed skills and project rule copies alone. Eric allows pushes to `master`, and merging worktrees into it as work finishes, since 21 December. Paid evaluations still need his agreement.

Preserve the local merge `69af66e` and existing commit IDs. The commit workflow’s rebase previously rewrote them. Avoid automatic pull/rebase on this branch. For local checkpoints, stage only the intended paths and use a plain Git commit.

### Roadmap

| Stage | Done | Tasks | Evidence to record |
|---|---|---|---|
| 1 · Verify inputs and scoring | 3/3 | [Audit results](features/kit-installation-audit/audit.md) · [Test recipe pages](features/frontend-generation/tasks/test-recipe-pages.md) · [Require working behaviour](features/frontend-generation/tasks/grade-frontend-builds.md) | Which rules ran and which broken samples failed. |
| 2 · Revise guidance blind | 2/2 | [Revise guidance](features/frontend-generation/tasks/simplify-ui-guidance.md) · [Limit React rules](features/frontend-generation/tasks/scope-react-guidance.md) | Both guidance commits, made before the unfamiliar case exists. |
| 3 · Rehearse on weaving | 3/3 | [React case](features/frontend-generation/tasks/build-react-transfer-case.md) · [Pilot](features/frontend-generation/tasks/pilot-transfer-case.md) · [Vue counterpart](features/frontend-generation/tasks/pair-vue-transfer-case.md) | Original pilot, assisted reading and paired browser checks. |
| 3a · Apply the walkthrough | 2/2 | [Guidance](features/frontend-generation/tasks/apply-composition-decisions.md) · [Rehearsal](features/frontend-generation/tasks/rehearse-composition-changes.md) | Guidance at `f36f155`. Paired offline results at `9e0f4d9`. |
| Try Kit on real work | 3/3 | [Refresh Codex](features/frontend-generation/tasks/refresh-codex-kit.md) · [Observe one change](features/frontend-generation/tasks/observe-frontend-change.md#observation) · [Walk through the commits](features/frontend-generation/tasks/review-dialog-composition.md) | Eric confirmed the [combined design](features/frontend-generation/tasks/review-dialog-composition.md#confirmed-design-c). See `git show ':/Ticket: review-dialog-composition'`. |
| Try the revised guidance | Two refactors done | [Observe the next UI refactor](features/frontend-generation/tasks/observe-ui-refactor.md) · [Results](features/frontend-generation/approved-comparison.md) | First builds and reviews are kept apart in pixel-art-trainer's `runs/kit/`. |
| 3b · Prepare a blind comparison | 1/2 · Deferred | [New domain](features/frontend-generation/tasks/build-unfamiliar-comparison.md) · [Freeze plan](features/frontend-generation/tasks/freeze-generation-comparison.md) | Paired case and offline isolation at `70207c1`. Defer grader work and the freeze. |
| 4 · Run and compare | 0/2 · Deferred | [Run three conditions](features/frontend-generation/tasks/run-generation-comparison.md) · [Compare](features/frontend-generation/tasks/compare-generation-results.md) | Reader predictions, actual edits and repairs in React, then Vue. Keep initial output separate from review fixes. |
| 5 · Adjust diagnostics | 1/3 | [Apply audit to template](features/frontend-lint-defaults/tasks/revise-oxlint-template.md) · [Retire guesses](features/frontend-lint-defaults/tasks/retire-scan-guesses.md) · [Verify lint](features/frontend-lint-defaults/tasks/verify-project-lint.md) | Rule decisions, counterexamples and independent project verification. |
| Later · Compare models | Deferred | [Model comparison](features/frontend-model-comparison/frontend-model-comparison.md) · [Plan](features/frontend-model-comparison/tasks/plan-model-comparison.md) · [Compare](features/frontend-model-comparison/tasks/compare-frontend-models.md) | Hold guidance fixed. Confirm cases and cost separately. |

**Original installation audit.** The [audit](features/kit-installation-audit/audit.md) in `94d1ea2` and `48fbeae` found older UI and review skills in both installations before the Codex refresh. Claude’s active selection remains unknown. Both skills prefer a project rule even when stale. A documented override survived unchanged. Only TypeScript caught the planted assignment error (`TS2322`).

**Recipe checks.** The [page tests](../plugins/kit/evals/build-ui-new-surface/README.md) landed in `6bc18cb`. The [build verdict and saved results](../plugins/kit/evals/results-summaries/2026-12-18-recipe/SUMMARY.md) require three completed, passing tests. Find that commit with `git show ':/Ticket: grade-frontend-builds'`. Working passed. Empty and disconnected pages failed despite 8/8 source checks. Missing test evidence gives an incomplete result. The controls establish no builder reads or follow-up results.

**Shared guidance.** The [walkthroughs and measurements](features/frontend-generation/tasks/simplify-ui-guidance.md#verification) start from `d9f531e`, before the first guidance edit. The seven files fell from 8,643 to 7,057 words. See `git show 76f9c3a`. These checks establish no model behaviour.

**React guidance.** The [selection controls](../plugins/kit/evals/sources/rule-selection/) cover UI and review before the first unfamiliar case. React guidance follows the JSX runtime or hook use. Project lint covers Vue and JavaScript independently of scan coverage. The seven guidance files now total 7,089 words, down 18% from `d9f531e`. See `git show 904b0e8`. These controls cannot confirm which instructions a future agent reads.

**React case.** The [offline replay](../plugins/kit/evals/build-ui-transfer-react/README.md#private-offline-replay) checked 12 orders per passing board. It rejected a disconnected action and a change to an unaffected caller in each of three follow-ups. The [verification record](features/frontend-generation/tasks/build-react-transfer-case.md#verification) covers the builder inputs and a separate incorrect request. See `git show ':/Ticket: build-react-transfer-case'`. No builder or maintainer was evaluated.

**React pilot.** Both original builds and both follow-ups passed all 48 order checks in total. A deliberately duplicated calculation passed the original checks and failed after the change. Keep the case size and exclude both builds and the pilot prompt from comparison. See the [originals](../plugins/kit/evals/results-summaries/frontend-generation/pilot/README.md) and [evidence](../plugins/kit/evals/results-summaries/frontend-generation/pilot/SUMMARY.md) or run `git show 23ebbd2`.

**Vue counterpart.** The [paired replays](features/frontend-generation/tasks/pair-vue-transfer-case.md#verification) matched on 48 orders per framework. Both rejected a disconnected control, changes to unaffected stations and an incorrect request with a correct preview. The [Vue setup](../plugins/kit/evals/build-ui-transfer-vue/README.md) records the extra project checks and isolation limits. See `git show ':/Ticket: pair-vue-transfer-case'`.

**What changed after the pilot.** Eric passed the [assisted reading](features/frontend-generation/tasks/pilot-transfer-case.md#guided-reading) for both builds at `23ebbd2`. The later [blind read](features/frontend-generation/composition-benchmark.md#what-we-observed) prompted the revised [generation plan](features/frontend-generation/frontend-generation.md). Recheck isolation in the actual harness against the [pilot protocol defects](../plugins/kit/evals/results-summaries/frontend-generation/pilot/SUMMARY.md#protocol-defects-to-resolve-before-freeze). The scan change waits for the comparison. Paid runs still need agreement on cases and cost.

**Composition guidance at `f36f155`.** The [manual walkthrough](features/frontend-generation/tasks/apply-composition-decisions.md#verification) traces the earlier and new examples through generation and review. The [standard](../plugins/kit/references/frontend-engineering.md#sketch-the-caller) separates what the caller shows, which rules stay consistent, which parts vary and who needs one instance. The copied-rule links and both rule selection paths passed.

**Offline rehearsal at `9e0f4d9`.** The [record](features/frontend-generation/tasks/rehearse-composition-changes.md#verification) covers six independent and five progressive edits. Each framework passed 12 working snapshots and 207 orders plus two requests while the first response was held. Both rejected all 19 planted defects. The unchanged pilot again passed 48 orders and its controls. Source diffs were compared with the fixture author’s predictions. A fresh reader, live isolation checks and any adoption verdict await the blind comparison.

**Blind case at `70207c1`.** The [offline checks](features/frontend-generation/tasks/build-unfamiliar-comparison.md#verification) matched across React and Vue. Each passed 10 working snapshots and 302 requests and rejected 20 compiled defects. All 22 staged assignments denied access to the private files tested. To reproduce without model calls, follow the [host setup and replay commands](../plugins/kit/evals/sources/frontend-blind/README.md#reproduce-offline). Keep the host checkout inaccessible to participants. Recheck access and tool execution in the actual harness. No live builder, reader or maintainer has seen the case in a comparison run.

**If the benchmark resumes.** React leads the comparison. Vue uses the same request, follow-ups and browser checks. A Vue regression named in the frozen plan blocks adoption. Keep project observations, future prompts and solutions outside participant access. Keep the case details out of this handoff.

**How to update progress.** Tick each task criterion as evidence arrives. When a task finishes, update the stage count here and link its result and commit. Record missing evidence and outstanding hand checks. Keep private traces and unseen requests out of the handoff.

**Earlier work.** [Landing retries](features/landing-retries/tasks/guard-landing-retries.md) landed locally in `f71c1c4`. [Guidance decisions](features/frontend-guidance/tasks/settle-composition-examples.md) and [UI and review alignment](features/frontend-guidance/tasks/align-ui-and-review.md) landed in `4f546e2` and `3b9d266`. [Diagnostics](features/frontend-diagnostics/frontend-diagnostics.md) has 17 completed tasks. The [prop tracing decision](features/frontend-diagnostics/tasks/reassess-prop-traces.md#decision-pending) remains open independently.

### Where we left off

**Completed diagnostics work.** The [portability audit](features/frontend-diagnostics/portability-audit.md) in `8fbd67e` led to the [agreed review policy](features/frontend-diagnostics/tasks/align-scan-review.md) in `678f282`. The [write tests](features/frontend-diagnostics/tasks/test-composer-writes.md) in `8198f81` and [async tests](features/frontend-diagnostics/tasks/test-composer-async.md#run) in `dbe945a` use Node and jsdom. The [browser tests](features/frontend-diagnostics/tasks/test-composer-accessibility.md#run) in `6758efe` use the same disposable composer project with Chrome and agent-browser. These diagnostics experiments left scanner behaviour, template severities and delivery gates unchanged.

**Agreed policy.** Stop delivery when a required project check fails or cannot run. A demonstrated regression in required behaviour also blocks delivery. Inspect every advisory match. A finding needs a project requirement, a behaviour at risk or a specific edit the code makes harder. Explain why sound code can stay, including for the [six previously restricted signals](features/frontend-diagnostics/tasks/align-scan-review.md#six-review-decisions). Projects choose file organization, enums, tokens, imports and formatting. Preserve deliberate exceptions and avoid unrelated legacy rewrites.

- **Portability.** The same dialog produced one advisory candidate under both project configurations. Lint and the wrapper both exited 1 when the project required separate files. Both exited 0 when it allowed the parts together. The composer case no longer rewards mentioning the component count.
- **Correctness.** [Eight tests](../plugins/kit/scripts/composer-writes.mjs) drive the channel textarea, Send, Forward, recipient picker and Enter. They cover invalid and duplicate submissions, failed writes and retry, edits made before success or failure, and Forward with an optional note or missing recipient. All passed on the rewrite. The suite caught [six isolated regressions](features/frontend-diagnostics/tasks/test-composer-writes.md#reproduce-the-failures) that passed typecheck and plain template lint.
- **Async behaviour and shortcuts.** [Sixteen tests](../plugins/kit/scripts/composer-async.mjs) caught [eight planted regressions](features/frontend-diagnostics/tasks/test-composer-async.md#reproduce-the-planted-regressions). Four cases also failed at `981802b`. The rewrite now resets suggestions on recipient changes, preserves newer status answers and keeps late replies in their own thread. [Oxlint's dependency warning](features/frontend-diagnostics/tasks/test-composer-async.md#what-exhaustive-deps-adds) caught an omitted query. It missed both the stale responses and the leaked shortcut.
- **Accessibility.** [Thirteen Chrome tests](../plugins/kit/scripts/composer-accessibility.mjs) caught [14 isolated regressions](features/frontend-diagnostics/tasks/test-composer-accessibility.md#reproduce-the-planted-regressions). The original lost both sidebar row names on collapse. The rewrite preserved them but opened two unnamed dialogs. Emoji and Schedule now have names and return focus to their openers on Escape. [Oxlint](features/frontend-diagnostics/tasks/test-composer-accessibility.md#what-oxlint-found) found a missing Tab stop, missed ineffective handlers and flagged valid form wrappers. Keep the existing defaults.
- **Maintainability.** Removing Emoji from replies took one line in each composer. The original added a branch to shared code. The rewrite removed the control in the reply toolbar. Diagnostic totals stayed the same. The useful question was where the reader had to make the change.

**Optional template.** The [16 rule decisions](features/frontend-lint-defaults/rule-decisions.md) leave three errors and seven warnings. Projects choose the six remaining conventions. Explicit project restrictions still block. See `git show 76c69a8`.

**Still in force.** Oxlint handles the advisory scan. The shell fallback is retired. Typed lint stays opt-in and prop tracing stays standalone. Preserve independent project lint, typecheck and verification, including diagnostics and exit status. See [verification results](#review-and-verification) and [earlier decisions](#existing-decisions-and-background) for details.

### Next steps

**Why the verdict changed.** At `85da5f8`, the [starting recipe scaffold](../plugins/kit/evals/build-ui-new-surface/scaffold.sh) passed all ten file regexes while both requested pages returned `null`. Those individual assertions accounted for 16 of 23 scored weight units. No full evaluation ran. The [meal planner](../plugins/kit/evals/build-ui-status-notice/case.yaml) has the same limitation. Keep its historical scores separate from executable evidence.

**Paused.** Keep the composer suites as regression tests. Pause the [standalone hook, list identity and malformed data experiments](features/frontend-diagnostics/portability-audit.md#highest-value-gaps). Exercise those risks through relevant interactions. Hold scan defaults fixed during the comparison. The template can change because no comparison project uses it.

### Lessons from the dialog

The [same four edits](features/frontend-generation/tasks/review-dialog-composition.md#implementation-note) show why the reader needs both explicit choices and a clear owner for shared state. The [coverage check](features/frontend-generation/tasks/review-dialog-composition.md#round-7-tests) caught two wrong submissions that passed both suites. The checkout already asks for independent request checks. A fresh build would be needed to assess how reliably that advice works.

The [open project questions](features/frontend-generation/tasks/review-dialog-composition.md#remaining-decisions) concern missing matches across revisions and shortcut availability for invalid input. The walkthrough changed documentation only.

### Existing decisions and background

**Workspace.** The fully merged `guard-landing-retries` and `align-ui-and-review` worktrees were removed at Eric’s request. Their local branches remain. Only the main worktree is needed. Keep examples safe to share.

**Promise handling.** The [promise audit](features/frontend-diagnostics/tasks/audit-promise-handling.md) is complete. `5d83ab8` updates the [TypeScript guidance](../plugins/kit/rules/ts.md#promises) and tests stricter warnings against runtime failures. Keep typed lint opt-in and the existing gates unchanged. No shared callback style rule.

**[Oxlint migration complete](features/frontend-diagnostics/tasks/replace-shell-scan.md)** in `94c10d2`, with measurements in `7d8cf4c`. Eric retired the grep/awk implementation. [Frontend scanning](../plugins/kit/templates/oxlint/README.md#scan-coverage) needs Node 22+ and Oxlint. Bash coordinates commands. All 16 default signals and the optional declaration inventory remain. The runner reports which files the advisory visitor reached. That marker cannot prove every rule ran or establish coverage for a separate project command. Keep project lint, its diagnostics and its exit status independent. Group overlapping reports by cause.

**Tracer revision and independent review complete through `af1953e`.** [Read the evidence](../plugins/kit/evals/results-summaries/revised-prop-traces.md) before deciding on routine integration. Recommend keeping [`--review`](../plugins/kit/evals/sources/prop-tracing/README.md) standalone for changed TSX files. Four ThreadPanel rows identify the unchanged edit check and native Close handler. Full output on the reworked tree has 22 index rows, 32 groups and 49 paths. One endpoint remains unresolved. A conditional object spread still escapes analysis. [Eric’s decision](features/frontend-diagnostics/tasks/reassess-prop-traces.md#decision-pending) remains open.

**Architecture agreed on 18 December.** Eric accepted the [five recommendations](#agreed-architecture), recorded in `d5036d4`. Codex agents implemented each phase sequentially in Herdr on local master. The orchestrator verified the work and committed locally. [Comparison at f9ab8fb](features/frontend-diagnostics/comparison.md) is the historical baseline. [Feature and tasks](features/frontend-diagnostics/frontend-diagnostics.md#sequence) track current results.

**Frontend guidance — [all five decisions confirmed](features/frontend-guidance/tasks/settle-composition-examples.md#discussion).** Readability alone can justify [`ForwardMessageComposer`](../plugins/kit/references/frontend-engineering.md#let-each-file-explain-its-own-decisions) while the dialog keeps its actions visible. [Judge forwarding by responsibility](../plugins/kit/references/frontend-engineering.md#judge-forwarding-by-responsibility). Prefer [compound parts over named slots](../plugins/kit/references/frontend-engineering.md#compose-dialog-regions-explicitly) even for a fixed dialog layout. Keep a button and shortcut wired to the same local Save action. [Scope shared controls to their editor](../plugins/kit/references/frontend-engineering.md#share-a-draft-across-independently-placed-parts). [Keep table columns easy to reorder](../plugins/kit/references/frontend-engineering.md#keep-related-changes-easy-to-see) and extract inline editing when it earns its own name.

**[UI and review aligned](features/frontend-guidance/tasks/align-ui-and-review.md).** The [walkthrough](#generation-and-review-walkthrough) checks Save, contract approval and forwarding in both directions. The [original lint audit](#composition-lint-audit) predates the direct-wiring repair. The [current audit](features/frontend-diagnostics/portability-audit.md#composition-and-ownership) tests the remaining assumption that a ref handle controls state.

**Landing retries fixed in `f71c1c4` and integrated locally.** All four failing fixtures now require passing gates before landing. The [verification record](#landing-retry-results) covers the original failure, corrected retries, the unchanged fast path and remaining limits. Separate feature reviews for landing retries and frontend guidance remain pending.

Both composer trees pass project typecheck. The [original failure report](#reported-typecheck-failure) still needs a checkout, command and first diagnostic. Scan candidates remain advisory. The template's default lint remains syntax-based. Adopting projects choose which typed checks and verification jobs to require.

The [frontend engineering standard](../plugins/kit/references/frontend-engineering.md) takes precedence when either unfinished composer fixture differs. No paid model calls were made.

### Implementation results

**`7f8f4c5` · [Declaration noise](features/frontend-diagnostics/tasks/reduce-declaration-noise.md#verification).** The default scan went from 99 to 69 candidates across 30 files before the rewrite and from 91 to 1 across 90 files after. All 30 and 90 routine totals disappeared. Every other candidate matched byte for byte, including the broadcast setter at line 9. `KIT_SCAN_DECLARATIONS=1` adds names and local text mentions on request. The 13 wrapper and comparison tests passed. The five command and hook bodies also passed in plain temporary directories. The worktree-dependent landing tests were excluded throughout this run to honour the no-worktree constraint.

**`1ea1783`, `c01dfa1` · [Local lint calibration](features/frontend-diagnostics/tasks/calibrate-frontend-lint.md).** Oxlint went from 68 to 66 errors before and stayed at zero after. Two reports fell away, the label on an item record and a clock-dependent effect. Review that effect for stale values. Actual toolbar flags and the derived emptiness copy still fail. Local dialog contexts now pass, so projects must identify app context paths outside the explicit restrictions. All 114 plugin tests passed after review. No severity changed.

**`0aa8631` · [Typed trial](features/frontend-diagnostics/typed-lint.md).** Keep both rules opt-in. In adopting projects, use errors for floating promises and warnings for unsafe assertions. The first rule added five reports before and none after. Three sends already catch request failures. Explicit `void` still lets a rejection escape. The second added two and three reports respectively. Check the JSON boundaries and DOM invariant. Combined median overhead was 18 and 15 ms. Project typecheck passed independently. Both typed controls passed, including the missing helper case.

**`93b1398`, `3280d1a` · [Project verification](features/frontend-diagnostics/tasks/verify-frontend-delivery.md).** The [adoption examples](../plugins/kit/templates/oxlint/README.md#project-verification) drive 14 tests. Compiler, lint, build and test failures block independently. Missing configuration and a missing required helper fail setup. A passing gate retained the callback advisory. JavaScript projects can use their own checks. Adopt the same command before commit, on rebase retries and in required CI. No hook or CI job was installed. Git behaviour is unchanged.

**`c49cdbb`, `6b969b1` · [Standalone TSX tracer](features/frontend-diagnostics/tasks/trace-forwarded-props.md#prototype-evidence).** [Run the fixtures](../plugins/kit/evals/sources/prop-tracing/README.md) to see a renamed path and clean direct wiring. Nine tests and fixture typecheck passed. One project compiler program loads the surrounding sources. File arguments filter the displayed paths. Review `incomplete` even when `paths` is empty. No workflow invokes the prototype.

**`1d13a93` · [Trace evaluation at `c49cdbb`](../plugins/kit/evals/results-summaries/composer-prop-traces.md).** Full results contained 92 and 87 paths, including 39 and 49 with unknown endpoints. Filtering on ThreadPanel gave five and four. The unchanged MessageList edit check survives filtering. The close path reaches IconButton and then needs inspection of its spread. Both original mute routes are real, but a DM guard hides one control. Median cost was 325 and 323 ms. Eric accepted revision. Routine integration is still open.

**`7bc21c6`, `2cdcb49` · [Spread evidence](features/frontend-diagnostics/tasks/resolve-prop-spreads.md) and [grouped review](features/frontend-diagnostics/tasks/group-prop-routes.md).** On the reworked panel the index locates the author comparison at MessageList:29 and native button at IconButton:11. Inspect site and binding references in JSON for all variants. Distinguish a syntactic read from runtime behaviour.

**`a218f6c` · [Enforcement assessment](features/frontend-diagnostics/enforcement-gaps.md).** File previews and root config do not prove which rules ran. Three spaced paths lost their repeated-switch reports. Denying read access to an enum file made the scan appear clean. Stricter floating promise checks find both unhandled typing requests but miss concise arrows. No defaults changed.

**`94c10d2` · [Advisory Oxlint scan](features/frontend-diagnostics/tasks/replace-shell-scan.md).** All six toolbar cases now match the design verdicts. The 90-file scan went from 1,670 ms to 122 ms median and points at the actual provider value. Project lint retained 66 and zero errors. A missing tool, read failure or missing completion marker leaves the scan incomplete. The wrapper preserves the independent project command's status.

**`5d83ab8` · [Promise audit](features/frontend-diagnostics/tasks/audit-promise-handling.md).** The stricter typed pair caught four of six escaped rejections in 13 controls. It missed a concise `void` callback and a handler that rethrew. It found the failing typing request in both composers. A syntax warning and block callbacks each added the same four sites that already delegate request failure handling. Keep the stricter pair available for project audits. Test the failure path before asking a caller to duplicate error handling.

**`8fbd67e` · [Portability audit](features/frontend-diagnostics/portability-audit.md).** Covers 16 template rules, 17 scan signals including the optional inventory, typed checks and standalone evidence. Prettier preserved file and rule counts on 17 controls. Local exceptions reduced template errors from 22 to 17 and left 25 scan candidates. The focus rule found a missed Tab stop. The label rule missed the collapsed direct-message button's lost name. See the [ranked gaps](features/frontend-diagnostics/portability-audit.md#highest-value-gaps).

### Review and verification

**[Accessible names and keyboard operation](features/frontend-diagnostics/tasks/test-composer-accessibility.md#verification-and-limits).** The 86 selected script tests, 13 browser tests and 114 plugin tests passed without skips. All 37 composer tests passed together three times. The original failed seven browser cases and the rewrite at `43ecd62` failed two. Every isolated change passed typecheck and template lint with the same advisory scan. Hard-coding the Button wrapper's type removed a warning and stopped Confirm submitting.

**[Async behaviour and shortcuts](features/frontend-diagnostics/tasks/test-composer-async.md#verification-and-limits).** All 86 selected script tests and 114 plugin tests passed without skips. All 24 composer tests passed together on three consecutive runs. The original failed 13 async tests. The rewrite at `981802b` failed four. All eight isolated async regressions passed typecheck and template lint with no extra dependency warnings and unchanged scan output. The six write regressions still failed as expected. The tracer fixture passed typecheck.

**[Composer writes](features/frontend-diagnostics/tasks/test-composer-writes.md#verification-and-limits).** All 70 selected script tests including eight write cases and all 114 plugin tests passed without skips. Both composers, six changed copies and the tracer fixture passed typecheck. The original failed seven write cases, including two that stopped at the same enabled Send button during a pending request. All six changed copies passed plain template lint and matched the rewrite's scan byte for byte. The tests use DOM events in jsdom. Native browser behaviour remains a separate check.

**[Review policy](features/frontend-diagnostics/tasks/align-scan-review.md#verification).** Checked six pairs of examples, both composer trees, the five audit tests and Forward with an optional note. All 62 selected script tests and 114 plugin tests passed. Removing the regex left 14 unchanged graders. No paid run tested agent compliance.

**Revision, `af1953e`.** Two independent Codex reviews found displaced inputs, mutated references, sampling and budget problems. The [spread repairs](features/frontend-diagnostics/tasks/resolve-prop-spreads.md#independent-review) and [guard repairs](features/frontend-diagnostics/tasks/group-prop-routes.md#independent-review) passed the reviewers’ original examples. The four-row panel index took 324 ms median against 321 ms for the previous JSON. [Measurements](../plugins/kit/evals/results-summaries/revised-prop-traces.md#coverage-and-cost-against-6b969b1) separate resolved reads, omitted direct wiring, unknowns, possible routes and total output.

**Portability verification.** The [five scratch tests](features/frontend-diagnostics/tasks/audit-frontend-diagnostics.md#run-the-behaviour-checks) passed on the rewrite and reproduced the expected failures in four separate copies. Replayed the documented tests and controls. All 62 selected script tests and 114 plugin tests passed without skips. Both composers and the tracer fixture passed typecheck. No worktree cases, downstream projects, hosted CI or paid runs.

**Promise verification.** All 62 selected script tests including 24 tracer tests, 114 plugin tests and five isolated command and hook-body checks passed without skips. The [test commands](#verify-enforcement) use scratch dependencies. Both composers, their block callback copies and the tracer fixture passed typecheck. The earlier tracer revision also checked the independent comparison controls. Focused Oxlint and the diff check passed. The nine worktree tests remain excluded. No hosted CI, downstream usage, paid evaluation or routine tracer invocation.

**Original review through `6b969b1`.** Two independent Codex reviewers examined correctness, structure, performance and the five frontend decisions. All reported issues received fixes and regression checks.

- **Local rules, `c01dfa1`.** Follow JSX returns inside control flow and defaulted parameters. Resolve merged types separately from value bindings, recognize React’s default-as import and leave DOM ref measurements in effects. Both composer runs retained the same 66 and zero diagnostics.
- **Package verification, `3280d1a`.** Pin the intended TS config so a parent project cannot mask its absence. Allow Oxlint to discover nested rules while still failing if the root config is missing. Removing typecheck now breaks the fixture even with a successful transpile-only build.
- **Trace reliability, `6b969b1`.** Invalid compiler options and missing root files fail. Closure aliases resolve in either declaration order. A named function contributes one component. Skip branches unrelated to the selection. Repeated renders share a budget of 8,192 path steps and reads, counting copied prefixes. A truncated run keeps completed paths and marks analysis incomplete. The budget limits expansion and never decides ownership. [Repeat measurements](features/frontend-diagnostics/tasks/validate-prop-traces.md#verification) gave 318 and 325 ms median. Full results and both file filters matched the original JSON exactly on both trees.

**Verification through `6b969b1`.** [Run the checks](#verify-enforcement). All 38 script tests and 114 plugin tests passed without skips. The tracer fixture and both composers passed typecheck. Five isolated checks of project commands and the fixture hook bodies passed in plain temporary directories. The nine tests that create disposable Git worktrees were excluded for this session. Landing code was unchanged. No hosted CI or downstream adoption was tested. The attention script flagged no disabled checks. The narrower prop, effect, context and link rules and opt-in declaration inventory are intentional policy changes.

### Generation and review walkthrough

This was a manual pass through the [UI skill](../plugins/kit/skills/ui/SKILL.md#composition) and [TSX rules](../plugins/kit/rules/tsx.md#components), then [Composed](../plugins/kit/skills/review/references/composed.md#ui-composition), [web frontend](../plugins/kit/skills/review/references/web-frontend.md) and the main review skill’s [Fix parts](../plugins/kit/skills/review/SKILL.md#steps) check. The last column checks each proposed repair against the same next edit. The examples describe intended behaviour. No editor was built or run and no model evaluation was performed.

| Change | Generate | Review and recheck the repair |
|---|---|---|
| [Move Save](../plugins/kit/references/frontend-engineering.md#start-with-explicit-behaviour) | Place `<Button disabled={!draft.canSave} onClick={draft.save}>Save</Button>` in the footer. Wire the shortcut to the same action. | Move the button to the toolbar. Remove any layout `onSave`, `canSave` or `showSave` props, including a bundled `config`. The draft still guards invalid and pending writes from both entry points. A shortcut alone needs no provider. |
| [Keep both controls](../plugins/kit/references/frontend-engineering.md#share-a-draft-across-independently-placed-parts) | Put `<Draft.Save>Save changes</Draft.Save>` in the toolbar and `<Draft.Save>Save</Draft.Save>` in the footer under one `DocumentDraftProvider` per editor. | Replace a ref into the fields or mirrored validity with the nearest shared draft. Trace both controls to that instance. A page-wide singleton would let saving one editor affect another. Placement and copy stay with the caller. |
| [Require contract approval](../plugins/kit/references/frontend-engineering.md#give-business-rules-a-home) | Compose `Draft.Fields`, `Contract.ApprovalStatus`, `Contract.RequestApproval` and `Draft.Save` under `ContractDraftProvider`. | Replace a shared `requiresApproval` flag or button-only check with the contract owner’s eligibility rule and save operation. A stricter approval rule changes that owner alone. Ordinary documents and the shared draft interface stay unchanged. Similar provider wiring is fine. |
| [Change forwarding](../plugins/kit/references/frontend-engineering.md#let-each-file-explain-its-own-decisions) | Scope `ForwardMessageProvider` around `ForwardMessageComposer`, preview and `DialogFooter`. Write Copy Link, Save Draft and Forward inside the footer. The provider owns the recipient and optional note. | Replace a named footer slot or opaque `ForwardMessageDialogActions` with the explicit footer and actions, even in a single fixed dialog. Removing Save Draft edits only the dialog. Adding formatting edits only the composer. Its readability justifies extraction. Picker and submit coordinate through the provider. Layout alone needs none. |

**Forwarding props.** In the existing [panel](../plugins/kit/evals/sources/composer/after/src/thread/ThreadPanel.tsx), follow [both props](../plugins/kit/evals/sources/composer/after/src/thread/ThreadConversation.tsx) to their uses. Moving Close preserves the panel’s `onClose` contract. The [message list](../plugins/kit/evals/sources/composer/after/src/message/MessageList.tsx) compares `currentUserId` to the author. Move that decision to the editing owner so allowing moderators leaves the panel alone. The two props cross the same boundary and deserve different answers.

**Extraction.** [Build](../plugins/kit/skills/build/SKILL.md#rules) and [Modular](../plugins/kit/skills/review/references/modular.md) judge UI extraction by responsibility and readability. Keeping [plain table cells with headings](../plugins/kit/references/frontend-engineering.md#keep-related-changes-easy-to-see) makes a column move local. Extract `EditableDocumentTitle` when focus, validation and cancellation belong together. [TSX](../plugins/kit/rules/tsx.md#components) follows project file conventions. Where placement is open, ask whether the new name and location help the reader.

### Composition lint audit

**Historical baseline.** The following audit records the conflicts before [local calibration](features/frontend-diagnostics/tasks/calibrate-frontend-lint.md). Use the [implementation results](#implementation-results) for current advice and counts.

The checkout’s [temporary project helper](../plugins/kit/scripts/frontend-fixture.mjs) copied the [unchanged template](../plugins/kit/templates/oxlint/.oxlintrc.json). Oxlint 1.98.0 reported 16 rules with `--print-config`. For each temporary group, [check-frontend.sh](../plugins/kit/scripts/check-frontend.sh) ran the scan followed by `oxlint -f json GROUP`. These were syntax checks on snippets. All 14 script tests and 40 plugin tests in the [existing suites](#verify-enforcement) also passed.

- **Accepted.** Nine TSX snippets passed lint. They covered local and shared Save, contract approval, the forwarding dialog, its composer, footer and fixed action, a generic button and delegated Close. All six scan candidates were declaration counts for files serving one concept each.
- **Rejected as expected.** Four files produced five errors. The prop rules caught dialog `title: string`, `footer: ReactNode` and toolbar `showSave: boolean`. The explicit footer with children satisfies [`kit/no-content-props`](../plugins/kit/templates/oxlint/kit-lint/no-content-props.mjs). `react/no-multi-comp` caught two components in one file. The ref handle was flagged with the repair caveat below.
- **Still needs review.** Four counterexamples passed lint with only declaration counts from the scan. They were `requiresApproval: boolean`, Save wiring bundled in `config`, an unrelated `currentUserId` pass-through and a wrapper hiding the dialog actions. The [original forwarding dialog](../plugins/kit/evals/sources/composer/before/src/forward/ForwardDialog.tsx) also passed in isolation despite calling `composerRef.current?.submit()`. The handle rule checks the definition. Following the call to its owner is essential.

| Remaining conflict | Reproduced example | Review consequence |
|---|---|---|
| [`kit/no-imperative-handle`](../plugins/kit/templates/oxlint/kit-lint/no-imperative-handle.mjs) | `useImperativeHandle(ref, () => ({save}))` fails. The diagnostic always recommends a provider. | Remove the handle. Wire the local action directly when the editor owns both controls. Use a scoped provider when independent parts coordinate. |
| [Prop rules](../plugins/kit/templates/oxlint/kit-lint/props.mjs) | A contract data type in TSX triggered `kit/no-text-props` on `title: string`, `kit/no-content-props` on `lineItems: LineItem[]` and `kit/no-flag-props` on `showPrices: boolean`. The same type in `.ts` passed. | Check whether the member is even a component prop before recommending a UI change. |
| [`kit/ui-boundary`](../plugins/kit/templates/oxlint/kit-lint/ui-boundary.mjs) | `src/ui/DialogTrigger.tsx` importing `./DialogContext` failed for a dialog-local open action. Naming the module `DialogControls` passed. | The default `*Context` path pattern can mistake local interaction state for app state. Check what the module owns. |
| [`kit/no-derived-state`](../plugins/kit/templates/oxlint/kit-lint/no-derived-state.mjs) | `useEffect(() => setFocus(field), [field])` failed even when `setFocus` called only `field.focus()`. | The setter name alone misclassified a DOM effect. Computing a value during render would lose the focus behaviour. |

Keep lint failures visible and verify suggested fixes against ownership. No scanner, lint rule, configuration or fixture changed.

### Verify enforcement

**Current checks.** Use the [combined scratch install](features/frontend-diagnostics/tasks/test-composer-accessibility.md#run) in a temporary directory. The 13 browser tests run separately with esbuild, agent-browser and local Chrome. The typed controls and project verification examples have separate entry points. Both require the typed helper for their positive controls. Run the tests from the repository root with a system temp directory outside the installation tree.

```sh
export PATH="$scratch/node_modules/.bin:$PATH"
node --test plugins/kit/scripts/{check-frontend.test,frontend-comparison.test,typed-lint,verify-frontend,trace-props.test,composer-writes,composer-async}.mjs
node --test plugins/kit/scripts/composer-accessibility.mjs
tsc --noEmit -p plugins/kit/evals/sources/prop-tracing
copy=$(mktemp -d "$scratch/plugin.XXXXXX")
cp -R plugins/kit/templates/oxlint/. "$copy"
(cd "$copy" && node --test kit-lint/rules.test.mjs)
```

**Baseline at `f9ab8fb`.** The original suite below includes disposable Git worktrees. Its counts, fixture diagnostics and audit descriptions through [the scan fix](#what-the-scan-fix-verified) refer to the earlier versions. See [current project verification](features/frontend-diagnostics/tasks/verify-frontend-delivery.md) for the new command and workflow guidance.

The baseline required Bash, Git, Node 22+ and npm. The first run needs npm registry access or cached tools. With both pinned tools on `PATH`, the `node --test` portion works offline.

```sh
npm exec --yes --package=oxlint@1.98.0 --package=typescript@5.9.3 -- node --test plugins/kit/scripts/*.test.mjs
```

The original script suite covered [six wrapper regressions](../plugins/kit/scripts/check-frontend.test.mjs), [six comparisons](../plugins/kit/scripts/frontend-comparison.test.mjs) and [five enforcement cases and four landing controls](../plugins/kit/scripts/frontend-enforcement.test.mjs). All three use [temporary projects](../plugins/kit/scripts/frontend-fixture.mjs). The comparisons need access to the TypeScript package behind `tsc`. Run the [plugin tests](../plugins/kit/templates/oxlint/kit-lint/rules.test.mjs) with `node --test kit-lint/rules.test.mjs` in a temporary template copy with Oxlint installed.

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

Each disposable repository contains one `Draft.tsx` in the TypeScript project. The test runs `npm run --silent typecheck -- --listFiles`, `npm run --silent lint -- -f json Draft.tsx` and [check-frontend.sh](../plugins/kit/scripts/check-frontend.sh) with that lint command after `--`. It compares the scan with the former standalone `scan.sh`. The scan exited **0** every time.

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
- **Advisory review.** [UI](../plugins/kit/skills/ui/SKILL.md#done-when) and [Review](../plugins/kit/skills/review/SKILL.md#extra-lenses) request read-only project lint when available, including without kit-lint. Inspect each candidate separately and group dismissals by reason. A dismissal cannot clear a project error. The wrapper runs only the command supplied after `--`. No agent evaluation tested compliance, and downstream hooks and CI were outside scope.

#### Type-aware lint audit

The [adoption instructions](../plugins/kit/templates/oxlint/README.md#adopt) recommend `"lint": "oxlint"`. With Oxlint 1.98.0, `oxlint --print-config` showed 16 enabled rules and the default correctness category disabled in the [config](../plugins/kit/templates/oxlint/.oxlintrc.json). Matching the six built-ins against `oxlint --rules -f json` showed `type_aware: false` for both React rules, both JSX accessibility rules and TypeScript's `no-explicit-any` and `no-non-null-assertion`. The ten [kit rules](../plugins/kit/templates/oxlint/kit-lint/index.mjs) use syntax, paths and settings. Neither the template nor the wrapper enables compiler diagnostics. The separate compiler run comes from the project or agent.

Separate controls used `oxlint-tsgolint@7.0.2008` alongside Oxlint in a temporary copy. The five-case command needs no type-aware helper.

- On the bad assignment, `oxlint --type-aware -f json Draft.tsx` exited 0. Adding `--type-check` exited 1 with `typescript(TS2322)`. Without the helper, type-aware mode failed to start. `--type-check` alone required type-aware mode.
- On `Promise.resolve(1)`, the template passed. Adding just `--type-aware` or just `-D typescript/no-floating-promises` also passed. Using both exited 1 with `typescript(no-floating-promises)`, confirming that a typed rule could run.
- Changing the direct boolean to `type Visible = boolean` and `showToolbar: Visible` passed plain and type-aware lint. [no-flag-props](../plugins/kit/templates/oxlint/kit-lint/no-flag-props.mjs) checks for a literal `TSBooleanKeyword`.

### What the scan fix verified

At `24395fe`, review skipped the scan when kit-lint ran. The [coverage inventory](../plugins/kit/templates/oxlint/README.md#scan-coverage) found 2 fully covered checks, 10 partially covered and 5 missing. The missing checks are `mode-prop`, `mirror-callback`, `setter-in-context`, `declarations` and `repeated-switch`.

[Review](../plugins/kit/skills/review/SKILL.md) and [UI](../plugins/kit/skills/ui/SKILL.md) now use [check-frontend.sh](../plugins/kit/scripts/check-frontend.sh). It runs the [advisory scan](../plugins/kit/scripts/scan.mjs) first, then the optional project command after `--`. It preserves lint output and exit status. Distinct scan checks on one line survive. Review counts each pass separately, groups findings by cause and groups dismissals by reason.

The original [scan regression tests](../plugins/kit/templates/oxlint/README.md#test-scan-and-lint-together) originally passed with Node 26.15.0 and Oxlint 1.98.0. They cover lint violations, scan without kit-lint, passing lint with scan candidates, clean input and a broken config. The [enforcement command](#verify-enforcement) includes those tests.

| Composer target | Lint errors | Scan candidates | Observation |
|---|---:|---:|---|
| `before/src/composer/MessageComposer.tsx` alone | 15 | 21 | One `mirror-callback` at line 42. [ForwardDialog](../plugins/kit/evals/sources/composer/before/src/forward/ForwardDialog.tsx#L38) passes `setIsNoteEmpty`, confirming the caller copies state. |
| `before/src` | 68 | 99 | Both callback declarations surfaced, one in the composer and one in its provider. |
| `after/src` | 0 | 91 | 90 declaration counts and one `setter-in-context` candidate in `ThreadComposerProvider.tsx`. |

For both trees, lint diagnostics matched standalone Oxlint and scan-only output matched `scan.sh`. The counts measure evidence for review. No paid model run tested whether agents follow the new reporting instructions or group duplicates correctly.

### Which tool should do the work?

**Agreed direction.** Use the [17-check inventory](../plugins/kit/templates/oxlint/README.md#scan-coverage) to move routine syntax checks into lint. Keep project typecheck and behaviour tests independent. Prototype a separate read-only TypeScript command only for questions where knowing the binding or consumer changes the answer. Keep Git operations and [the wrapper](../plugins/kit/scripts/check-frontend.sh) small. No production command, lint rule or configuration changed in this comparison.

**Evidence.** The [six cases](features/frontend-diagnostics/comparison.md#six-boolean-cases) reproduce the earlier experiment at `d14ad84`. The scan missed three toolbar flags and flagged a comment and a data field. Lint missed the alias and flagged the data field. Resolving every boolean member still flagged the data field. Asking about a *known* component parameter distinguished all six and found imported props. Recognizing an arbitrary component and judging what its caller should own remain open.

The [composer rerun](features/frontend-diagnostics/comparison.md#cost-on-both-composer-trees) reproduced 99 and 91 scan candidates. On the 90-file tree, lint took 84 ms, two extra typed rules brought it to 110 ms, a separate TypeScript member query took 251 ms and the scan took 1,802 ms. Typed lint found unchecked JSON even though ordinary lint and typecheck passed. The [effect comparison](features/frontend-diagnostics/comparison.md#effects) shows why neither built-in should automatically replace kit's rule.

#### Agreed architecture

Eric approved these choices on 18 December. Use built-ins for proven local checks and custom Oxlint rules for the remaining syntax and binding questions. Trial typed rules independently. Keep optional dependencies optional and use project enforcement for required checks. The decision covers a standalone advisory tracer and its evaluation. Routine integration still requires a verdict.

| Choice | Alternatives and decision | Evidence that would change the choice |
|---|---|---|
| How to run advisory checks | **Updated 18 December.** Eric retired the shell fallback. Use [Oxlint warnings](../plugins/kit/templates/oxlint/README.md#scan-coverage) and shared rules. Keep Bash for command orchestration. | Reassess individual rules against fixtures and real review feedback. |
| Where typed analysis belongs | Plain lint plus `tsc` misses aliased prop roles. Typed Oxlint already checks unsafe assertions and floating promises. **Trial those rules separately and reserve a dedicated project command for custom questions** such as who receives `currentUserId`. A single custom TypeScript tool for all checks would reimplement working lint and exclude some JS projects. | Drop the extra command if symbol paths do not improve decisions enough to justify setup and runtime. Compare against reading the diff with lint alone. |
| What can stop delivery | Instructions and an optional gate leave gaps. **Have adopting projects define one required verification command** covering typecheck where applicable, selected blocking lint and tests. Run that same command before commit and on gate retries. Use project CI or hooks for enforcement independent of the agent. Keep speculative ownership evidence advisory. | Projects select their required checks and exceptions. The existing landing marker remembers pending verification but cannot attest that the correct command ran. No new hook or landing policy has been approved. |

#### Migration and remaining limits

[Baseline](features/frontend-diagnostics/comparison.md), [current results](#implementation-results) and [task history](features/frontend-diagnostics/frontend-diagnostics.md#sequence) show what changed. The [Node runner](../plugins/kit/scripts/scan.mjs) runs all 16 default signals through Oxlint. Its completion marker identifies files visited in this pass. It does not attest to every rule or to coverage by an arbitrary project command.

**Integrate only proven coverage.** Verify rule enablement, files actually analyzed, versions and project exceptions before dropping overlap. A config file or exit 0 alone cannot establish this. Preserve raw project diagnostics and status. Report completed passes with counts, skipped optional checks, partial results with reasons and unavailable checks separately. Fail required commands on missing prerequisites. Group matching reports by cause. Validate the [revision](features/frontend-diagnostics/tasks/reassess-prop-traces.md) with Eric before routine use.

**Portability and upkeep.** Provide Node 22+ and local Oxlint or a binary on PATH for frontend scanning. No automatic installs. Missing tools and partial coverage must stay visible. Preserve independent project lint without kit-lint. The advisory pass needs no TypeScript compiler. Git workflows need neither Node nor Oxlint. Test copied templates across Oxlint upgrades because the JS plugin interface can change.

**Vue later.** Reuse the questions, evidence format and review criteria. Evaluate project Vue lint and typecheck first. Add paired single-file component fixtures and a Vue-aware parser for `<script setup>`, `defineProps`, template bindings, `v-bind`, slots and provide/inject. Map generated positions back to source. Mark dynamic flows unknown. Neither the current extension filter nor these TSX probes establish Vue template coverage.

**Still judgment.** Test isolation and invalid writes through real controls. Ask the reviewer whether `onClose` belongs to the panel and `currentUserId` belongs with editing. Keep compound parts explicit even for fixed layouts. A reader can justify extracting the composer while keeping actions visible. Counts alone cannot choose an owner, provider or extraction. The checked routes provide no general precision estimate. Agent compliance, downstream CI and editor usability remain untested.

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
| [UI skill](../plugins/kit/skills/ui/SKILL.md), [TSX rules](../plugins/kit/rules/tsx.md), [composition review](../plugins/kit/skills/review/references/composed.md) | Compare generation and proposed fixes with the [walkthrough](#generation-and-review-walkthrough). All three prefer explicit compound regions over named slots. |
| [Oxlint template](../plugins/kit/templates/oxlint/README.md#scan-coverage), [combined command](../plugins/kit/scripts/check-frontend.sh), [regression tests](../plugins/kit/scripts/check-frontend.test.mjs) | The inventory records where lint overlaps the scan. The tests show how to run both in a temporary project and preserve failures. |
| [Review profile](../plugins/kit/skills/review/references/profile.md), [setup](../plugins/kit/skills/setup/SKILL.md) | Reuse the existing Exemplars section for project examples and exceptions. Setup copies rules into projects. The installed Codex UI skill in this session lacked newer layer and state ownership guidance from source. Check versions before attributing differences to the model. |
| [Deterministic cognitive layer idea](ideas/deterministic-cognitive-layer-for-claude-code.md) | Reuse the idea of recording verdicts and corrections. A few fixture decisions in Markdown are enough to begin. |

### Exploratory scan

A read-only TypeScript AST probe inspected named function components, collected prop references used only as direct JSX attributes, and joined simple paths by component and prop names. Manual inspection confirmed these examples. That temporary probe preceded the [standalone tracer](../plugins/kit/scripts/trace-props.mjs).

- In `evals/sources/composer/before`, six props passed directly from `Workspace` to `Sidebar`. One path was `Workspace.onToggleMute → Sidebar.onToggleMute → ChannelList.onToggleMute → ChannelListItem.onToggleMute`. The accepted rewrite removed those six transfers.
- In `after`, `currentUserId` still travels through `ChannelView → ThreadPanel → ThreadConversation → MessageList`. The list uses it to decide whether a message can be edited. See [Scope state to the interaction](../plugins/kit/references/frontend-engineering.md#scope-state-to-the-interaction) for an alternative.
- In the review app, `assets` travelled through `ReviewSessionContent → NoteList → IssueDetails → MarkedPixels → Evidence`. Grouping by destination component name also flagged three playback callbacks wired to three different buttons. That is a useful false positive to guard against.

The probe could miss spreads, wrappers and aliases, and confuse unrelated declarations with identical names. Use these observations as fixture leads. A depth or prop-count limit alone would reward bundling values and moving everything into context.

## Proposed experiment — trace forwarded props

**Completed standalone experiment.** See [the CLI](../plugins/kit/evals/sources/prop-tracing/README.md) and [the revised evaluation](../plugins/kit/evals/results-summaries/revised-prop-traces.md). The original experiment design follows for context.

1. **Write fixtures first.** Extract a small TSX example with the mute callback crossing intermediate components. Include a renamed prop, an unrelated component with the same name, direct button wiring, and a component that actually uses the value. Use `currentUserId` as a calibration case. Include a component that reads a value for a key or class and also forwards it.
2. **Build one read-only check.** Start with a Node script under `plugins/kit/scripts/` using the TypeScript compiler API. Document how it finds TypeScript in a project or fixture. Resolve imports and lexical bindings. Trace unchanged prop transfers. Record any local reads alongside the transfers so a key or class name cannot silently hide a path. Mark unsupported flows such as unresolved spreads as unknown. Analyse the surrounding project so a changed file can be the middle of a path.
3. **Report evidence.** Emit a stable check name, file and line per hop, consumer, and any uncertainty. Show one path once. In normal use, prioritise new paths that touch the diff. Include a short remediation question such as “Could the owner place this control directly, or does it belong to a shared interaction?” Keep results advisory.
4. **Verify without a model.** A local command should run fixtures from a clean checkout with documented dependencies. Assert the exact path and renamed endpoint, no joined path across same-named components, no drilling report for direct controls, and explicit incomplete coverage for unsupported cases. Test stable output and distinguish tool failure from a clean run.
5. **Try the real examples.** Run against both composer trees. Record misses, noisy reports and Eric’s verdicts. Only then decide whether integration into build and review is worth the cost. A TSX proof establishes no Vue coverage. Add a Vue template adapter and matching fixtures if Vue is a target.

**Done when** another session can run the check, reproduce one useful finding and one clean example, see its limitations, and explain what still needs judgment. No paid agent run is required to test this script.

## How the pieces would work together

This describes a possible integration after validation. See [what blocks today](#what-blocks-the-workflow) for current behaviour.

| Stage | What kit does | What proves it worked |
|---|---|---|
| Design | Read project exemplars and sketch the consumer API before implementing a substantial interaction. Identify the owner, actions, and parts the caller can move or omit. | A human can explain the feature and locate the rule that would change. |
| Build | Run the project’s type checker, lint and behavioural tests. Run cross-file analysis alongside lint. | Hard failures have commands, locations and fixes. Advisory output lists concrete paths. |
| Review | Give the reviewer the diff, relevant standards and analysis output. Ask whether the intermediary owns a decision and whether the proposed repair would hide a dependency. | Each finding cites the actual code, a consequence and a feasible change. A clean review is valid. |
| Learn | Record accepted and rejected findings, their scope and a counterexample. | Repeated objective failures become tested checks. Context-dependent decisions become examples or judgment evals. |

Keep each principle in one authoritative place. Link to it from generation and review. Put framework syntax in language rules and project-specific exceptions in project profiles. Introduce a separate standards directory only if it cuts duplication. A future `kit doctor` could compare source, installed skills, copied rules and enabled checks, while preserving deliberate project overrides.

### How to evaluate generation quality

The options below are background for a future comparison. The [completed dialog walkthrough](features/frontend-generation/tasks/review-dialog-composition.md#confirmed-design-c) used the project’s saved checks and review alongside isolated shortcut checks.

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
