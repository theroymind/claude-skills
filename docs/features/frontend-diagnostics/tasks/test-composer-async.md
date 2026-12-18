---
type: task
status: completed
feature: frontend-diagnostics
scope: small
review: none
depends_on: [test-composer-writes]
summary: "Test overlapping requests, load failures and keyboard ownership through the composer."
created_at: 2026-12-18T16:43:00Z
updated_at: 2026-12-18T17:16:10Z
---

# Test stale responses and shortcut cleanup

The [16 Node tests](../../../../plugins/kit/scripts/composer-async.mjs) found three bugs in the rewrite at `981802b`. They now pass on `after` and catch the two remaining [audit regressions](audit-frontend-diagnostics.md#four-regressions) plus six additional changes in isolated copies. The deliberately flawed `before` tree is unchanged.

## Run

Use the [composer write setup](test-composer-writes.md#run) from the checkout root. For the lint comparison, use the [pinned comparison install and copy loop](../comparison.md#reproduce-the-composer-measurements) with `jsdom@26.1.0` in the same install. Put the scratch binaries first on `PATH`.

```sh
kit="$PWD/plugins/kit"
composer="$kit/evals/sources/composer"
export PATH="$scratch/node_modules/.bin:$PATH"
node --test "$kit/scripts/composer-async.mjs" "$kit/scripts/composer-writes.mjs"
```

Both suites use the [same fixture helper](../../../../plugins/kit/scripts/composer-fixture.mjs). It compiles the selected tree in a disposable project. Each test gets a new jsdom window, so even a leaked listener cannot affect the next test. The tests render the real App or ChannelView and drive the sidebar, textareas, recipient picker, Reply and Send. The harness stubs the event stream and HTTP. Tests take pending requests by URL in arrival order, choose when each settles and advance Node's clock through the 150 ms search delay and one-minute poll.

## What failed before the fixes

| Tree | Async tests passed | Write tests passed | Typecheck | Template errors | Extra dependency warnings |
|---|---:|---:|---|---:|---:|
| Original | 3/16 | 1/8 | Passed | 66 | 7 |
| Rewrite at `981802b` | 12/16 | 8/8 | Passed | 0 | 0 |
| Corrected rewrite | 16/16 | 8/8 | Passed | 0 | 0 |

These commands intentionally fail. Extract the old source into a temporary directory to keep using today's tests.

```sh
prior=$(mktemp -d "$scratch/prior.XXXXXX")
git archive 981802b:plugins/kit/evals/sources/composer/after | tar -x -C "$prior"
COMPOSER_FIXTURE="$prior" node --test "$kit/scripts/composer-async.mjs"
COMPOSER_FIXTURE="$composer/before" node --test "$kit/scripts/composer-async.mjs"
```

The original kept the previous channel's draft, returned obsolete members, consumed slash after unmount and claimed the trial expired when an online lookup failed. Rejections also escaped from search and channel loading. Several tests expose the same causes.

Reproduced each problem below before editing the rewrite. Restoring just the corresponding old files in separate corrected copies reproduced one, two and one failures respectively.

- **Forward.** Type `@a`, receive Ada in general and pick design. The search restarted but the previous results still matched the text. Tab inserted `@ada` while design was loading. [ForwardDialog](../../../../plugins/kit/evals/sources/composer/after/src/forward/ForwardDialog.tsx) now keys just the suggestions by recipient. Changing recipient releases the previous keyboard handler and keeps the note.
- **Workspace status.** Let a minute pass before the first answer. The second poll reported read-only. A late success cleared the warning and a late failure replaced it with uncertainty. The mounted flag covered both requests. [useWorkspaceStatus](../../../../plugins/kit/evals/sources/composer/after/src/banner/useWorkspaceStatus.ts) now ignores answers older than the last one displayed. A slow answer can still help while the next request is pending. A failed current refresh still shows the [agreed uncertainty message](../../../../plugins/kit/evals/sources/composer/log.md#round-2-banner-drilling-usercard-reworked-after-review).
- **Thread replies.** Send in thread 1 and open thread 2 before the POST returns. The request named thread 1 correctly, but its completion inserted the message in thread 2. The reply list lived above the keyed composer. [ChannelView](../../../../plugins/kit/evals/sources/composer/after/src/channel/ChannelView.tsx) now keys the whole [ThreadPanel](../../../../plugins/kit/evals/sources/composer/after/src/thread/ThreadPanel.tsx) by the root timestamp. The second draft stays intact and its own send appears in that thread.

## Reproduce the planted regressions

Start each row from a fresh corrected copy with the template installed by the comparison loop. Paths are relative to `src`. Run each command separately. Expect the test command to fail.

```sh
copy=$(mktemp -d "$scratch/case.XXXXXX")
cp -R "$scratch/after/." "$copy"
# Make one change from the table in "$copy/src".
(cd "$copy" && npm run typecheck)
(cd "$copy" && bash "$kit/scripts/check-frontend.sh" src)
(cd "$copy" && oxlint -f json src)
(cd "$copy" && oxlint -f json -W react/exhaustive-deps src)
COMPOSER_FIXTURE="$copy" node --test "$kit/scripts/composer-async.mjs"
```

| Change | Failed cases | Observable difference |
|---|---:|---|
| Remove the success guard `if (!isCurrent) return` in `composer/state/useMentions.ts` | 2 | Late `@a` cleared the visible `@ab` result. When the same query was typed twice, Ada replaced Abby. |
| Drop `isCurrent &&` from the rejection callback there | 1 | A late rejection cleared the newer suggestion. |
| Remove the cleanup returned in `composer/state/useSlashFocus.ts` | 2 | Slash was still consumed after unmount, including after a switch to a DM. |
| Remove the `useSlashFocus()` call in `dm/DmComposer.tsx` | 1 | Slash stopped focusing the selected DM. |
| Remove the active-element check in `useSlashFocus.ts` | 2 | Slash was consumed in focused DM and thread inputs. |
| Change `return interceptKeys(` to `interceptKeys(` in `composer/parts/MentionSuggestions.tsx` | 1 | Tab was still intercepted after the old options disappeared. |
| Return `{ kind: 'trialEnded', canUpgrade: false }` on failure in `banner/pickBanner.ts` | 1 | The banner announced an expired trial. |
| Replace the failure update in `app/useChannels.ts` with `setState({ status: 'loaded', channels: [] })` | 1 | Channel loading finished with no error shown. |

All eight passed typecheck and plain template lint with zero extra dependency warnings. Each scan matched the corrected rewrite byte for byte. The tests also switch channels and threads during loads, verify a late reply list cannot hide a current error, and choose independent suggestions with Tab in the channel and its open thread. Slash from the page still focuses the channel while that thread is open.

## What exhaustive-deps adds

The fixture declares typecheck only. The unmodified template does not enable `react/exhaustive-deps`. The comparison above adds it as a warning for one invocation of Oxlint 1.98.0. Both passes covered 30 files in the original and 90 in the rewrite.

- On the original, seven warnings covered typing, mention search, autofocus, draft restore and save, and two callbacks. In `composer/useMentionSearch.ts`, replacing `[text]` with `[text, isDisabled, channelId, setMentionQuery, setMentionResults]` removed one warning and restored the new recipient's request. A late result still overwrote the new one. The same 13 tests failed.
- On separate corrected copies, omitting `query` from the search effect produced one warning and six failures. Searches no longer started on typing. Omitting `channelId` instead, or replacing `[focus]` with `[]` in the slash effect, each produced one warning with all 16 tests passing. The exercised owners remount on identity changes and the focus action stays stable within a store. Keep the dependencies for consumers that can change those values in place.
- Use existing project warnings to inspect when an effect should run again. The rule did not detect missing cleanup, stale completions or incorrect error messages. Keep project lint independent and leave shared defaults alone.

## Verification and limits

The [selected suites](../../../frontend-quality-handoff.md#verify-enforcement) passed 86 script tests and 114 plugin tests without skips. The six [write regressions](test-composer-writes.md#reproduce-the-failures) still failed the expected cases. The tracer fixture passed typecheck. The rewrite retained one advisory about the thread checkbox setter. The checkbox passes a boolean directly and none of these failures involves that update.

The tests check DOM focus, canceled events, requests and rendered results. The stylesheet import is stubbed in the compiled copy. Native browser defaults, visual accessibility, real networking and downstream behaviour remain outside this evidence. No new delivery gate or paid evaluation. The [browser follow-up](test-composer-accessibility.md#run) loads the actual CSS and checks names, Tab order and activation.
