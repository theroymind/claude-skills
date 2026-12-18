---
type: task
status: completed
feature: frontend-diagnostics
scope: small
review: none
depends_on: [align-scan-review]
summary: "Exercise message writes through the channel and Forward controls, including Enter."
created_at: 2026-12-18T16:30:25Z
updated_at: 2026-12-18T16:38:15Z
---

# Test writes through the composer

The [eight Node tests](../../../../plugins/kit/scripts/composer-writes.mjs) pass on the [rewrite](../../../../plugins/kit/evals/sources/composer/after). They catch both [write regressions from the audit](audit-frontend-diagnostics.md#four-regressions) and four more changes to draft and recipient handling. Neither fixture changed during the write task. The [async follow-up](test-composer-async.md#what-failed-before-the-fixes) later fixed three issues in the rewrite.

## Run

From the checkout root, install the fixture dependencies and the audit's jsdom together in a temporary directory. The tests use the packages alongside npm's `tsc` on `PATH`. A scratch install from the [comparison](../comparison.md#reproduce-the-composer-measurements) also works if you include `jsdom@26.1.0` in that install. Tested with Node 26.15.1.

```sh
scratch=$(mktemp -d)
npm install --prefix "$scratch" --ignore-scripts --no-audit --no-fund --no-save \
  typescript@5.9.3 react@19.3.1 react-dom@19.3.1 @types/react@19.3.4 \
  @types/react-dom@19.3.0 zustand@5.1.0 jsdom@26.1.0
export PATH="$scratch/node_modules/.bin:$PATH"
node --test plugins/kit/scripts/composer-writes.mjs
```

Repeat the last command offline. The [shared composer harness](../../../../plugins/kit/scripts/composer-fixture.mjs) creates a fresh project for compilation and removes it after the suite. Each test mounts [ChannelView](../../../../plugins/kit/evals/sources/composer/after/src/channel/ChannelView.tsx) with one existing message. It edits the textarea through the DOM and opens [Forward](../../../../plugins/kit/evals/sources/composer/after/src/forward/ForwardDialog.tsx) from the message list. The tests stub HTTP and the event stream. Each message request waits for the test to resolve or reject it, with no sleeps or server.

## What the tests observe

- An empty or whitespace-only message disables Send and produces no request through click or Enter. With text, a click immediately followed by Enter in the same turn produces one POST.
- After rejection, the input still shows the draft, an alert appears and Send is available. Enter retries the same payload. Success clears the unchanged draft and the error.
- Edits during a request stay in the input. Send stays disabled and Enter cannot post again until the first request settles. After either success or failure, Send posts the newer text.
- The picker changes the recipient from `general` to `design`. Clicking Forward and pressing Enter in separate mounts each post the selected channel, original message ID and empty note once. Success closes the dialog. With no recipient, neither path sends or closes it, even after a note is entered.

## Reproduce the failures

These commands intentionally return a failing test status. Use the same shell as above. `COMPOSER_FIXTURE` selects the input for either composer suite.

```sh
composer="$PWD/plugins/kit/evals/sources/composer"
COMPOSER_FIXTURE="$composer/before" node --test plugins/kit/scripts/composer-writes.mjs
```

The original passed only the empty-message test. It sent twice, lost a rejected draft and enabled Send during a pending edit. Both pending-edit cases stopped at the enabled button. Forward required a note, ignored Enter with a recipient and enabled the button with a note but no recipient. These seven failing cases share causes.

For each row, start with a fresh copy and make **one** change inside it. The first four changes are in [composerStore.ts](../../../../plugins/kit/evals/sources/composer/after/src/composer/state/composerStore.ts) and the last two in [ForwardComposerProvider.tsx](../../../../plugins/kit/evals/sources/composer/after/src/forward/ForwardComposerProvider.tsx).

```sh
copy=$(mktemp -d "$scratch/case.XXXXXX")
cp -R "$composer/after/." "$copy"
# Apply one change from the table in "$copy/src".
(cd "$copy" && npm run typecheck)
COMPOSER_FIXTURE="$copy" node --test plugins/kit/scripts/composer-writes.mjs
```

| Change | Failed cases | First observable difference |
|---|---:|---|
| Remove `if (!selectCanSubmit(state)) return;` | 5 | Enter posted empty text and forwarded without a recipient. Click then Enter and both pending-edit cases made two requests. |
| Replace the submit catch update with `set({ text: '' });` | 2 | Rejection erased both an unchanged draft and a newer edit. |
| In the success update, replace the text comparison with `text: ''` | 1 | Completion erased “second”. |
| Add `text: state.text` to the submit catch update, keeping the error | 1 | Rejection restored “first” over “second”. The unchanged-draft retry still passed. |
| Use `canSubmit: ({ text }) => targetId !== '' && text.trim() !== ''` | 2 | Forward was disabled and Enter made no request with a recipient and no note. |
| Use `canSubmit: () => true` | 1 | Forward was enabled without a recipient. |

## Verification and limits

All six changed copies passed independent project typecheck and plain template lint. Each scan matched the unchanged rewrite byte for byte. The original and reworked fixtures passed typecheck and retained 66 and zero template errors, respectively. The [selected suites](../../../frontend-quality-handoff.md#verify-enforcement) passed 70 script tests including these eight and 114 plugin tests. The tracer fixture passed typecheck. A separate compiler error failed setup with its diagnostic and the temporary project was removed.

This is a local jsdom check of text writes and DOM events. Native keyboard behaviour, uploads, other surfaces and downstream projects remain untested here. The [async follow-up](test-composer-async.md#run) shares this setup and reran all six changes. No new gate, worktree test or paid evaluation.
