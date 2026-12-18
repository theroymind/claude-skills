---
type: task
status: completed
feature: frontend-diagnostics
scope: small
review: none
depends_on: [test-composer-async]
summary: "Check accessible names, keyboard navigation, activation and form submissions in Chrome."
created_at: 2026-12-18T17:03:00Z
updated_at: 2026-12-18T17:18:14Z
---

# Test composer accessibility and keyboard operation

At `6758efe` the [13 browser tests](../../../../plugins/kit/scripts/composer-accessibility.mjs) caught [14 isolated regressions](#reproduce-the-planted-regressions). They also exposed two unnamed dialogs in the rewrite. Neither picker offered keyboard cancellation. The rewrite now names both and returns focus to the opener on Escape. The deliberately flawed original stays available for comparison.

**Recommendation.** Keep the current defaults. The [rule comparison](#what-oxlint-found) gives projects useful places to look. The strongest evidence came from following the focus, reading the name Chrome exposed in that state and observing what the action did. One broken form produced fewer warnings than the working form.

## Run

Start in the checkout root with `agent-browser` and a local Chrome available. This run used agent-browser 0.45.0, Chrome for Testing 159.0.8154.59 and Node 26.15.1 on macOS arm64. The single scratch install below also supports the DOM suites and the comparison commands.

```sh
kit="$PWD/plugins/kit"
composer="$kit/evals/sources/composer"
scratch=$(mktemp -d)
npm install --prefix "$scratch" --ignore-scripts --no-audit --no-fund --no-save \
  typescript@5.9.3 react@19.3.1 react-dom@19.3.1 @types/react@19.3.4 \
  @types/react-dom@19.3.0 zustand@5.1.0 jsdom@26.1.0 esbuild@0.28.2 \
  oxlint@1.98.0 oxlint-tsgolint@7.0.2008
export PATH="$scratch/node_modules/.bin:$PATH"
node --test "$kit/scripts/composer-accessibility.mjs"
node --test "$kit/scripts/composer-writes.mjs" "$kit/scripts/composer-async.mjs"
```

The suites share the [disposable project](../../../../plugins/kit/scripts/composer-project.mjs) and `COMPOSER_FIXTURE` selection. The [DOM harness](../../../../plugins/kit/scripts/composer-fixture.mjs) still compiles with TypeScript and stubs CSS. Only the browser suite needs esbuild and agent-browser. It bundles the [test page](../../../../plugins/kit/evals/sources/composer/browser/page.jsx) beside the selected source, loads its CSS and opens local files in a dedicated session. It waits for the textarea or form, uses real key presses and reads scoped accessibility snapshots, including `:focus`. The API and event stream are stubbed. Each test opens a fresh document. No server or fixed sleeps.

## What failed before the fixes

| Fixture | Browser tests passed | Observed failures |
|---|---:|---|
| Original | 6/13 | Two cases reached unnamed collapsed rows. Four reached Mention instead of Emoji. Schedule opened an unnamed dialog. |
| Rewrite at `43ecd62` | 11/13 | Emoji and Schedule opened unnamed dialogs. Both tests stopped at the name check. |
| Corrected rewrite | 13/13 | Both pickers have names, and Escape works on the opener and inside the choices. |

Recheck the earlier trees with today's tests. Expect both test commands to exit 1.

```sh
prior=$(mktemp -d "$scratch/prior.XXXXXX")
git archive 43ecd62:plugins/kit/evals/sources/composer/after | tar -x -C "$prior"
COMPOSER_FIXTURE="$prior" node --test "$kit/scripts/composer-accessibility.mjs"
COMPOSER_FIXTURE="$composer/before" node --test "$kit/scripts/composer-accessibility.mjs"
```

- **Navigation.** With zero unread messages, the original [row](../../../../plugins/kit/evals/sources/composer/before/src/sidebar/ChannelListItem.tsx) unmounted both labels on collapse. The decorative avatar supplied no name. The rewrite's [CSS](../../../../plugins/kit/evals/sources/composer/after/src/sidebar/sidebar.css) keeps “#general” and “Sam” in the tree and removes Mute. Shift+Tab from the channel input reaches Sam, Mute, #general and Collapse. Forward Tab reverses that order. Collapse skips Mute. Enter on Sam when expanded and Space when collapsed each open the “Message Sam” textbox.
- **Toolbar.** The original clickable Emoji div was skipped after Code. On the rewrite, Enter opens Emoji and Tab reaches the first choice. Space inserts it, closes the picker and focuses the draft. A filled draft also exercises the full sequence from Bold through Schedule.
- **Dismissal.** After the name repair, Escape on either first choice still left one dialog open. Eric chose keyboard cancellation and focus return for both. [Emoji](../../../../plugins/kit/evals/sources/composer/after/src/composer/parts/Emoji.tsx) and [Schedule](../../../../plugins/kit/evals/sources/composer/after/src/composer/parts/Schedule.tsx) now pass native names to [Popover](../../../../plugins/kit/evals/sources/composer/after/src/ui/Popover.tsx) and expose expanded state. Each picker handles Escape only on its button and panel. Canceling preserves the draft. Escape on Code leaves Code focused and the picker open. The independent compiler caught the missing ref type on [IconButton](../../../../plugins/kit/evals/sources/composer/after/src/ui/IconButton.tsx) even though React already passed the ref through at runtime.
- **Forms.** The [audit controls](../../../../plugins/kit/evals/sources/composer/browser/Controls.tsx) deliberately mix valid and broken cases. The form records clicks and submit events separately and prevents navigation. Click, Enter and Space each activate every button once. Close and the real Cancel edit and Dismiss wrappers never submit. Save, Publish and the explicit Confirm override submit once each. The planted untyped Cancel also submits once each time.

## What Oxlint found

Compare the same [controls](../../../../plugins/kit/evals/sources/composer/browser/Controls.tsx) that run in Chrome. The template already checks static clicks and missing key handlers. Add the other six rules as warnings for one command. Run the checks independently and inspect the JSON even on exit 1. The original and controls have expected lint errors. The fixture declares typecheck only.

```sh
for tree in before after; do
  cp -R "$composer/$tree" "$scratch/"
done
mkdir -p "$scratch/controls/src"
cp "$composer/browser/Controls.tsx" "$scratch/controls/src/"
cp "$composer/after/tsconfig.json" "$scratch/controls/"
for tree in before after controls; do
  cp -R "$kit/templates/oxlint/kit-lint" "$kit/templates/oxlint/.oxlintrc.json" "$scratch/$tree/"
done

# Run this block for each copy, changing dir.
dir="$scratch/after"
(cd "$dir" && tsc --noEmit -p tsconfig.json)
(cd "$dir" && bash "$kit/scripts/check-frontend.sh" src)
(cd "$dir" && oxlint -f json src)
(cd "$dir" && oxlint -f json -W jsx-a11y/interactive-supports-focus \
  -W jsx-a11y/control-has-associated-label -W jsx-a11y/alt-text \
  -W jsx-a11y/label-has-associated-control -W jsx-a11y/no-noninteractive-element-interactions \
  -W react/button-has-type src)
```

| Source | Files in each lint pass | Scan candidates | Template errors | Additional warnings |
|---|---:|---:|---:|---:|
| Original | 30 | 76 | 66 | 3 |
| Rewrite before and after the fixes | 90 | 1 | 0 | 3 |
| Audit controls | 1 | 5 | 4 | 12 |

In the original, four template errors concern two click sites. Tab skipped Emoji. The [UserCard](../../../../plugins/kit/evals/sources/composer/before/src/profile/UserCard.tsx) div only receives a handler when the caller enables it. The two tested callers leave it inactive. Check the caller before treating that pair as another unreachable action.

The three extra reports on each composer concern the same two button wrappers and the Dialog mouse-down guard. Neither lint pass distinguished the popover fixes. The rewrite's one advisory is still the thread checkbox setter. None of these failures involves that setter.

| Rule | What it caught | Misses and reports to check against the browser |
|---|---|---|
| `jsx-a11y/interactive-supports-focus` | The button role with no Tab stop. | Accepted `tabIndex={-1}`. Direct focus worked, but Tab skipped it. The focusable no-op also passed. No unnecessary report in this sample. |
| `jsx-a11y/control-has-associated-label` | Empty button, hidden SVG alone and an empty-alt image alone. | Missed the bare input, hidden span, collapsed names and missing name at an IconButton call. Reported the title-only Details button despite its Chrome name. That name alone says little about visible labeling. |
| `jsx-a11y/alt-text` | The image missing an alternative appeared as an unnamed image. | Accepted `alt=""` for decoration and inside an otherwise unnamed button. A meaningful image alternative named Settings. Reported `role="presentation"` without alt as a preference for native markup. Chrome omitted both decorations. |
| `jsx-a11y/label-has-associated-control` | The orphan label. | Missed the wrong `htmlFor` and bare input. Reported City nested through two spans even though Chrome named it. The direct Email association and nested Phone input passed. |
| `jsx-a11y/no-static-element-interactions` | The pointer-only div and original Emoji trigger lacked roles. | A button role silenced it even when Tab skipped the control. It also flagged the delegation wrapper around a native button. |
| `jsx-a11y/click-events-have-key-events` | The same two pointer-only examples lacked keyboard handlers. | An empty handler passed. It also reported the delegation wrapper. Enter and Space each performed the delegated action once. Adding another handler risks duplicating it. |
| `jsx-a11y/no-noninteractive-element-interactions` | The list item with click and empty key handlers. The click-only scan also found it. | Missed the inert button role. The broader default also flagged the mouse-down propagation guard inside each Dialog. The guard stops the backdrop closing on an inside press. |
| `react/button-has-type` | The unintended Cancel submit. | Also flagged the intended implicit Publish and both safe dynamic wrappers. Explicit Save and Close passed. Hard-coding a non-submit type silenced a warning and broke Confirm. |

Check existing project coverage first. A focus warning deserves a Tab test. For labels, inspect the accessible name after the state change. For buttons, observe the form event and the intended action. Group the two template reports on the same click target. Respect a project's explicit-type convention even when submission is intentional.

## Reproduce the planted regressions

Start each row from a fresh corrected copy with the comparison setup above. Paths are relative to `src`. Make one change, rerun the four independent commands with `dir` set to that copy and expect the browser command to fail.

```sh
dir=$(mktemp -d "$scratch/case.XXXXXX")
cp -R "$scratch/after/." "$dir"
# Edit one file in "$dir/src" using a row below.
COMPOSER_FIXTURE="$dir" node --test "$kit/scripts/composer-accessibility.mjs"
```

| Isolated change | Failed tests | Consequence |
|---|---:|---|
| Append `.sidebar-collapsed img + .channel-item-label { display: none }` to `sidebar/sidebar.css` | 2 | Only the collapsed DM loses its name. |
| Add `aria-hidden="true"` to the label span in `sidebar/DmItem.tsx` | 3 | Sam loses the name while expanded too. |
| Replace `display: none` with `opacity: 0` on Mute in the CSS | 2 | Invisible Mute remains in the tree and takes Tab before Sam. |
| Add `tabIndex={-1}` to the button in `sidebar/ChannelButton.tsx` | 2 | Shift+Tab reaches Mute instead of Sam. |
| Add `tabIndex={1}` to the IconButton in `sidebar/MuteButton.tsx` | 2 | Shift+Tab from Sam reaches #general instead of Mute. |
| In ChannelButton replace the button and its type with a div with `role="button" tabIndex={0} onKeyDown={() => {}}`, keeping the click handler | 2 | Focus reaches Sam. Neither key opens the DM. |
| On the native ChannelButton prevent the keydown default only for `event.key === ' '` | 1 | Enter still opens Sam. Space leaves focus on the row. |
| Remove `aria-label` from the Emoji trigger in `composer/parts/Emoji.tsx` | 4 | The next Tab stop after Code is unnamed. |
| Remove the default for `type` from `ui/Button.tsx` | 1 | Cancel edit submits. |
| Default `type` to `'submit'` in `ui/IconButton.tsx` | 1 | Dismiss submits. |
| Replace `type={type}` with `type="button"` in `ui/Button.tsx` | 1 | Confirm no longer submits. |
| Remove `trigger?.focus()` in `ui/Popover.tsx` | 2 | Both dialogs close with no control focused. |
| Remove the trigger keydown registration there | 2 | Escape on a choice works but Escape on the opener fails. |
| Move the trigger keydown registration and cleanup to `document` | 1 | Escape on Code moves focus to Emoji. |

All 14 copies passed independent typecheck and plain template lint. Each scan matched the corrected rewrite byte for byte. The warning trial kept the same rule, file, line and message on 13 copies. The Confirm regression removed one warning. File counts stayed at 90.

## Verification and limits

All 37 composer tests passed together on three consecutive runs. The [selected checks](../../../frontend-quality-handoff.md#verify-enforcement) passed 86 script tests including the 24 DOM tests, plus the 13 browser tests and 114 plugin tests, without skips. Both composer trees, the audit controls and the standalone tracer fixture passed typecheck. The nine worktree tests were excluded.

The browser tests check this fixture's English names, keyboard paths and the observed snapshot format in one Chrome version. Some cases deliberately assert the failures of audit controls. The results do not establish screen-reader output, visible focus styling, full dialog accessibility or behaviour in other browsers or downstream projects. No paid evaluation or change to lint, scan or delivery defaults. [Hook ordering and list identity](../portability-audit.md#highest-value-gaps) come next, followed by malformed boundary data.
