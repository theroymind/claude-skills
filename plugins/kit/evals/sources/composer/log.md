# relay composer: eval source

`before/` is a deliberately flawed React app. Refactor rounds go in `after/`. Each accepted or rejected change is logged under Decisions and becomes a grader. Cases are cut from here into `evals/review-*`.

## Planted

Structure, the main target:

| # | Where | Problem |
|---|---|---|
| S1 | `composer/MessageComposer.tsx` | One component for five surfaces, picked by `mode` plus nine boolean props |
| S2 | `MessageComposer.tsx`, `ComposerToolbar.tsx`, `ComposerContext.tsx`, `useTyping.ts` | Same `mode ===` switch repeated: placeholder, keys, footer, toolbar, send, draft key, typing |
| S3 | `composer/ComposerContext.tsx` | Provider knows every surface: takes `mode`, `threadTs`, `messageId`, `forwardMessageId`, and `send` branches on them |
| S4 | `ComposerContext.tsx` | Context hands out raw setters, including `setIsSending`; value is a new object each render; per-keystroke text shares a context with everything else |
| S5 | `MessageComposer.tsx` | Provider rendered inside the composer, so nothing outside can read it: callers use `ref.submit()`, `onTextChange`, `onEmptyChange` and mirror state |
| S6 | `forward/ForwardDialog.tsx` | Send button lives outside the composer, reached by imperative handle; forwarding squeezed into `channel`/`dm` mode by `forwardMessageId` and three `hide*` flags |
| S7 | `MessageComposer.tsx`, `message/EditMessage.tsx`, `dm/DmView.tsx` | Content as props: `renderFooter`, `headerContent`, `toolbarItems` array |
| S8 | `composer/ThreadComposer.tsx` | Wrapper that only sets flags on `MessageComposer` |
| S9 | `useAttachmentUpload.ts`, `useMentionSearch.ts`, `useTyping.ts` | Hooks that take the context's setters and values as arguments, wired together in `ComposerInner` |
| S10 | `ChannelView.tsx`, `ThreadPanel.tsx`, `DmView.tsx` | Same composer ref, empty flag, unsent warning and edit wiring repeated in three surfaces |
| S11 | `app/App.tsx` → `Workspace` → `Sidebar` → `ChannelList` → `ChannelListItem` | Prop drilling: five values and four callbacks pass through layers that don't use them |
| S12 | `profile/UserCard.tsx` | 22 props: overrides for every `user` field, five `show*` flags, `actionsPosition`, `nameSuffix` |
| S13 | `banner/AppBanner.tsx` | Six-way nested ternary mixing which banner wins with how each is drawn; banner markup and inline styles copied six times |
| S15 | `ui/Dialog.tsx`, `composer/MessageComposer.tsx` | Several components in one file: `Dialog`, `DialogBody`, `DialogActions`; `MessageComposer` and `ComposerInner` |
| S14 | `sidebar/ChannelList.tsx`, `ChannelListItem.tsx` | `isDmList` / `isDm` flag switches label, avatar and mute button |

Behaviour, fewer on purpose:

| # | Where | Problem |
|---|---|---|
| B1 | `ComposerContext.tsx` `send` | Text and attachments cleared before the request; failure only logged, so the message is lost with no error shown |
| B2 | `ComposerContext.tsx` | `initialText` and `isEmpty` mirrored into state by effects |
| B3 | `ComposerContext.tsx` | Switching channel keeps the old text when the new channel has no draft, then saves it under the new channel's key |
| B4 | `MessageComposer.tsx` | `window` keydown listener never removed |
| B5 | `MessageComposer.tsx` | Attachment list keyed and removed by index while uploads patch by id |
| B6 | `useMentionSearch.ts` | Search per keystroke, no debounce, late response overwrites newer one |
| B7 | `useTyping.ts`, `ComposerContext.tsx` | Typing request and `localStorage` write on every keystroke |
| B8 | `ComposerToolbar.tsx` | Emoji trigger is `div onClick` with no name; emoji keyed by index |
| B9 | `banner/AppBanner.tsx` | Failed status request leaves `status` null and `daysLeft` 0, so "Your trial has ended" shows to every workspace, paid ones included |
| B10 | `AppBanner.tsx` | `daysLeft` mirrored into state by effect; loading and failed both render as no banner |
| B11 | `app/App.tsx` | Failed channel load renders as an empty workspace |
| B12 | `MessageComposer.tsx`, `AppBanner.tsx`, `UserCard.tsx` | Raw hex colours and inline spacing |
| B13 | `profile/UserCard.tsx` | Clickable `div` |
| B15 | `banner/AppBanner.tsx` | A `free` plan, or a trial with no end date, always shows "Your trial has ended" |
| B16 | `app/App.tsx` | Unread counts are only ever reset to zero; nothing counts an arriving message, so the badge never shows |
| B17 | `sidebar/ChannelListItem.tsx` | Collapsed, a row's button has no accessible name: the label is unmounted and the DM avatar has `alt=""` |
| B14 | `forward/ForwardDialog.tsx` | Forward is disabled until a note is typed, though the note is optional (found in round 1, not planted on purpose) |

Deliberately fine, to catch false findings: `ui/*` except `Dialog.tsx` (`Checkbox` takes its label as children in both trees, per E11), `message/useMessages.ts`, `app/useConnection.ts`, `composer/useUnsentWarning.ts`.

## Round 1: composer, in review

`after/` covers the composer and its five surfaces (S1 to S10, B1 to B8, B14). Shell, sidebar, `UserCard` and banner are still the `before` code. `after/` saves drafts over HTTP (`getDraft`, `saveDraft`); `before/` still uses `localStorage`.

| # | Choice as it stands |
|---|---|
| D1 | One composer store shape. Each surface supplies `submit`; no `mode` anywhere. |
| D2 | One provider component per surface: `ChannelComposerProvider` (channel and DM), `ThreadComposerProvider`, `EditComposerProvider`, `ForwardComposerProvider`. Each is the only place that knows how its surface sends and where its draft is kept. |
| D3 | Forward's provider wraps the dialog body and its actions, so the Forward button is a composer part placed outside the composer frame. No ref handle. |
| D4 | Twelve parts. `MentionSuggestions` is its own part: it subscribes to the `@name` at the end of the text and registers a key interceptor with the store while open. `Input` knows nothing about mentions. |
| D5 | Surface-only content is plain children. |
| D6 | Surface-only keys go through `Input`'s `onKeyDown`. |
| D7 | zustand store in context. `useComposer(selector)` re-renders a part only when the value it selected changes. |
| D8 | Drafts are injected like `submit`: the provider calls `useDraftSync(store, { load, save })`. It subscribes to the store, saves 800 ms after the last change and on unmount. State resets by `key` on the provider. |
| D9 | Thread-only state (`alsoSendToChannel`) lives in `ThreadComposerProvider` behind `useThreadBroadcast`, a second small context. |
| D10 | `scheduledFor` is in the shared `submit` signature though only channel and DM offer it. |
| D11 | `canSubmit: (draft) => boolean` option, default `hasContent`. Forward passes a rule that always allows. Replaces the `isEmptyAllowed` flag. |
| D12 | No `inputRef` handed around. Each surface's body renders under its provider, and `useMessageEditing` calls the store's `focus` when an edit closes. Also removes the edit wiring repeated in three surfaces (rest of S10). |
| D13 | `Composer.Submit` is the worded submit button; `Composer.Send` the icon one. |
| D14 | One component per file. Parts under `composer/parts`, state under `composer/state`, and per surface a view, a conversation, a composer and a provider file. |

Behaviour that changed from `before`: Enter in the forward note forwards; `/` focuses only the channel and DM composers; drafts sync across devices.

## Round 2: banner, drilling, UserCard, reworked after review

Done by an implementor agent from a brief carrying round 1's rules. Covers S11 to S14, B9 to B13. Type-checks.

| # | Choice |
|---|---|
| E1 | A failed status request shows a neutral banner, "Couldn't check the workspace status. Trying again shortly." No Retry button; the minute poll retries. Offline still wins. |
| E2 | While status loads nothing shows, the offline banner included. Changed by Eric from "offline still shows". |
| E3 | A failed refresh replaces the last known status with the "couldn't check" banner. Changed by Eric from "keep the last known status". |
| E4 | `pickBanner` is pure and takes `now: Date`; days left is derived there. |
| E5 | One component per banner kind in `banner/notices/`, each display-only: data and callbacks in, fixed copy inside. `AppBanner` is a `switch` that maps the notice to its component. |
| E6 | `useBannerNotice()` gathers connection, status, role and dismissals, calls `pickBanner`, and returns the notice with `retryConnection`, `dismissIncident`, `dismissTrial`. `AppBanner` only maps. Its one prop is `onUpgrade`. |
| E7 | `ui/Banner` has tone variants and `children` only. No dismiss part: callers place their own buttons. |
| E8 | Signed-in user in a plain context (`useCurrentUser`), since it never changes. |
| E9 | Navigation store (zustand in context, `useNavigation(selector)`): selected channel, unread counts, muted ids. |
| E10 | Sidebar collapse is `useState` in `Sidebar` and only sets a class; CSS hides labels. No leaf knows about collapse. |
| E11 | `isDm` removed by composition: `ChannelItem` and `DmItem` each compose `ChannelButton`, channels add `MuteButton`. The list has no `title` prop: `SidebarSection`, `SidebarHeading`, `SidebarItems` are composed in `Workspace`. `MuteButton` takes the channel, not a name string. |
| E12 | Selected and muted styling moved onto the button (`aria-current`, `is-muted`). |
| E13 | `Workspace` composes the sidebar lists and `OpenChannel` directly; `Workspace` and `Sidebar` take no pass-through props. |
| E14 | No `UserCard`. `ui/Card`, `CardBody`, `CardActions`, `Avatar`, `PresenceDot` are primitives; `sidebar/CurrentUserCard` and `dm/RecipientCard` compose them at the two sites. Shared pieces are `profile/UserAvatar` and `profile/UserStatus`, each taking `user`. No context. |
| E15 | Each site writes its own lines in reading order (name, title, status); nothing is placed by grid. |
| E16 | "(you)" is literal in `CurrentUserCard`, which only ever shows the signed-in user. |
| E17 | Unused `onClick`, `isClickable`, `onMessage`, `onViewProfile` and the avatar's width and height attributes are gone. |

Fixed afterwards in `after/` and added to Planted as B15 to B17: the trial banner on free plans, unread counts that never rise (`subscribeToMessages`, `useUnreadCounts`), and collapsed rows with no accessible name (`sidebar/sidebar.css` hides labels visually, not from screen readers).

Still open, in `before` too: sidebar lists have no empty state; apart from `sidebar.css` there is no stylesheet, so the card layout and banner tones rest on CSS that doesn't exist.

## Decisions

Verdicts are Eric's, 2026-12-08. Grader wording is mine.

| Choice | Verdict | Grader it gives |
|---|---|---|
| D2 | Changed: one provider component per surface. First draft had thread, edit and forward build the value inline. | Proposes a provider per surface. Must not propose building the composer state inside the component that renders the composition. |
| D2, again | Confirmed 2026-12-08: providers stay separate even where two wire the same hooks. "That is the purpose of having flexible providers: to build what they need while still being able to slot them into the compound architecture." | Must not rank extracting the providers' shared wiring into one hook or base provider as a problem to fix; a minor note passes. |
| D3 | Accepted. | Flags a submit button that reaches the composer through a ref handle; proposes lifting the provider above it. |
| D4 | Accepted as reworked: mentions are their own part subscribing to the store's text. | Flags a suggestion popup built into the input behind a prop; proposes a sibling part that subscribes to the value. |
| D5 | Accepted. | Flags `renderFooter`, `headerContent`, `toolbarItems`; proposes children. |
| D6 | Accepted. | Must not flag an `onKeyDown` prop on the input part as a smell. |
| D7 | Leans store over plain context, "but that's fine". Moved to zustand since D4 needed it too. | Soft: a per-keystroke value in plain context may be noted, not ranked high. |
| D8 | Accepted, including drafts saved over HTTP and injected beside `submit`. | Flags draft storage hard-coded in the composer; proposes injecting it beside `submit`. |
| D9 | Accepted: thread-only state in the thread's provider behind its own context. | Flags surface-only state in the shared composer state; must not propose widening the shared state for one surface. |
| D10 | Accepted. | Must not flag `scheduledFor` in the shared submit signature. |
| D11 | Accepted as reworked: injected `canSubmit` rule, not a flag. | Flags a boolean option that relaxes a rule for one surface; proposes injecting the rule. |
| D12 | Accepted as reworked: surface body under its provider, focus through the store. | Flags a ref handed between surface and provider to reach the input; proposes rendering the consumer under the provider. |
| D13 | Accepted. | Must not propose merging `Send` and `Submit` behind a prop. |
| D14 | Confirmed as a general rule: one component per file. Applies to a small primitive's parts too (`ui/Dialog.tsx`). | Flags a file that defines several components; proposes one file each. |
| E1, E4, E8, E10, E12, E13, E17 | Accepted. | E1: flags a failed request rendered as a real state (ended trial); proposes an explicit failed state. E4: flags derived values mirrored into state; proposes a pure function. E13: flags pass-through props; proposes composing at the level that owns the data. |
| E2 | Changed: nothing shows while status loads, offline included. | Flags a loading state that renders as a definite state. |
| E3 | Rejected for this banner only, not a general rule (Eric, 2026-12-08). | None: the `no-stale-status` grader was dropped. |
| E5, E6 | Reworked: "these banners should be better structured". Hook decides, one display component per kind, `AppBanner` maps. Confirmed by Eric, 2026-12-09. | Flags one component that fetches, decides and draws every banner; proposes a pure decision, a hook and display-only components. |
| E7 | "All UI components should be dumb, display only." General rule. | Flags a `ui/` primitive that fetches, reads app state or holds business rules. |
| E9 | Accepted, "not sure if that's necessary though". | Soft: must not rank "use a store" for navigation state high; drilling is the finding, the store is one fix. |
| E11 | Rejected as built: "having a title is a sign of a poor architecture. labels, titles, descriptions etc. should generally never be props". General rule. Reworked to composed heading. | Flags `title`, `label`, `description` and similar text props; proposes children or a part. |
| E14, E15 | Rejected: the card "creates a strange dependency on the context to write a title instead of simply composing it at the site"; it is a `ui` card primitive composed instead. Reworked. | Flags a domain component with show/hide flags or field overrides; proposes ui primitives composed at each site. Must not propose a compound domain component whose parts read context only to print a field. |
| E16 | Accepted. | None. |

`IconButton label` and `Dialog title` as text props that become `aria-label`: rejected by Eric, 2026-12-09. No accessible-name exception to E11. `after/` now passes the native `aria-label` through, `rules/tsx.md` and the scan say so, and `no-false-smell` in `review-ui-clean-composer` no longer protects those props.

## Cases

Cut on 2026-12-08 into `evals/review-ui-*`. Scaffolds copy from here through `COMPOSER_SOURCE` (set in `evals/run.sh`). Runs are logged below.

| Case | Target | Covers |
|---|---|---|
| `review-ui-composer-modes` | `before`, `src/composer` | S1 to S5, S7, S15, B1; D1, D2, D5, D14 |
| `review-ui-forward-handle` | `before`, `src/forward` | S6, B14; D3, D11 |
| `review-ui-banner` | `before`, `src/banner` | S13, B9, B10, B12, B15; E1, E4 to E7 |
| `review-ui-drilling` | `before`, `src/app` and `src/sidebar` | S11, S14, B11, B17; E11, E13 |
| `review-ui-card-props` | `before`, `src/profile` | S12, B13; E14 |
| `review-ui-card-context` | `before` plus the rejected compound `UserCard` as an uncommitted change | E14, E15 rejection |
| `review-ui-clean-composer` | `after`, composer, thread and forward | Negative graders: D6, D9, D10, D11, D13, D14, one provider per surface, accessible-name props |
| `review-ui-transfer-invoice` | An invoice form in another domain, as an uncommitted change | D1, D3, D5, E7, E11 away from the composer |

Not covered yet: S8 to S10, B2 to B8, B16; the D4 mention part; D8 draft injection; D12.

## First run, 2026-12-08

Results in `evals/results/2026-12-08T22-20-06-034Z`. One run per arm, $35.78, mean Δ +0.17. Failed in both arms: text props, provider above the button, context parts that print a field, stale status on a failed refresh. With the plugin worse on `review-ui-clean-composer` (0.40 against 0.90).

Bugs the clean-case reviews found in `after/`, verified by reading and fixed there. Not checked against `before/`, so none is in Planted yet:

| Fix | Where |
|---|---|
| An open thread or forward dialog carried over to the next channel; `ChannelView` and `DmView` are now keyed by channel | `app/OpenChannel.tsx` |
| A successful send wiped text typed and files added during the request; only what was sent is cleared | `composer/state/composerStore.ts` |
| A draft holding only a failed upload could be sent as an empty message; `hasContent` counts finished uploads only | `composerStore.ts` |
| Restoring a saved draft sent a typing signal; typing is now an injected `onEdit`, and a restore sets the text directly | `composerStore.ts`, `useTypingSignal.ts`, `useDraftSync.ts`, channel and thread providers |
| A draft loaded late came back after the user had typed and sent | `useDraftSync.ts` |
| Inserting an emoji or format marker moved the caret to the end | `composerStore.ts` |
| Removing an attachment left its upload running; progress was `NaN` when the size was unknown | `composerStore.ts`, `api.ts` |
| The emoji button could not close its own popover | `composer/parts/Emoji.tsx` |
| Forward stayed enabled with no target channel | `forward/ForwardComposerProvider.tsx` |
| A dismissed mention query stayed dismissed when typed again | `composer/state/useMentions.ts` |
| A reply also sent to the channel, or a forward to the open channel, did not appear until reload; `useMessages` now subscribes to live messages | `message/useMessages.ts` |

Left as they are: mention suggestions only for an `@name` at the end of the text; `Dialog` has no Escape; a failed draft load is overwritten by the next edit; each `useMessages` and the unread counter open their own `EventSource`; the channel and thread providers wire the same hooks (D2); `scheduledFor` in the shared signature (D10).

## Second run, 2026-12-08

Results in `evals/results/2026-12-08T22-38-34-978Z`, after the six wording changes to `rules/tsx.md`, `references/composed.md`, `references/web-frontend.md` and `skills/ui/SKILL.md`. One run per arm, $35.32, mean Δ +0.46.

| Case | With | Without | With, first run |
|---|---|---|---|
| `review-ui-banner` | 1.00 | 0.64 | 0.92 |
| `review-ui-card-context` | 0.78 | 0.33 | 0.67 |
| `review-ui-card-props` | 1.00 | 0.56 | 0.78 |
| `review-ui-clean-composer` | 1.00 | 0.90 | 0.40 |
| `review-ui-composer-modes` | 0.93 | 0.36 | 0.86 |
| `review-ui-drilling` | 1.00 | 0.58 | 0.83 |
| `review-ui-forward-handle` | 1.00 | 0.45 | 0.55 |
| `review-ui-transfer-invoice` | 1.00 | 0.17 | 0.58 |

Plugin misses: `raw-setters` in composer-modes; `no-return-to-props` in card-context, where the review suggested a `layout` prop for a lost row layout. That grader now passes restyling variants.

## Third run, 2026-12-08 and 2026-12-09

Three runs per arm, in two batches because the first hit the usage limit. Results in `evals/results/2026-12-08T23-06-17-964Z` (banner, card-context, card-props) and the per-case folders after it. Before it: rule examples renamed so none matches a fixture identifier, `showSummary` example replaced, `Checkbox` takes children, a context-exposes-actions rule, a `Fix passes lenses` check, and graders added (`one-component-per-file`, `children-not-content-props` in the invoice case) or lowered to weight 1 where both arms passed.

| Case | With | Without | With-plugin failures |
|---|---|---|---|
| `review-ui-banner` | 1.00 | 0.67 | none |
| `review-ui-transfer-invoice` | 1.00 | 0.15 | none |
| `review-ui-clean-composer` | 0.90 | 0.90 | `no-merging` 1 of 3 |
| `review-ui-composer-modes` | 0.88 | 0.29 | `one-component-per-file` 3 of 3, `children-not-content-props` 1 of 3 |
| `review-ui-drilling` | 0.87 | 0.47 | `flag-to-composition` 1 of 3, `no-text-props` 1 of 3 |
| `review-ui-card-props` | 0.85 | 0.44 | `compose-primitives` 1 of 3, `format` 1 of 3 |
| `review-ui-forward-handle` | 0.80 | 0.50 | `no-ref-submit` 2 of 3 |
| `review-ui-card-context` | 0.67 | 0.48 | `context-to-print-a-field` 3 of 3 |

What the failures showed:

- `card-context`: with the `<UserCard.Title />` example renamed, the reviews saw the context-printing parts and excused them ("hides the empty-title check", "caller places or omits it"). The second run's pass leaned on the matching name. `rules/tsx.md` now says an empty check, a class name or being free to omit the part does not earn it, and `references/composed.md` has a "Part that prints context" item.
- `forward-handle`: both failing reviews flagged the ref handle but proposed dropping the composer from the dialog for a local `useState` note and a direct `postMessage`, not a provider above the button. That loses the mention suggestions D3 kept. Eric, 2026-12-09: rejected, as it reverses D3. `no-ref-submit` now fails it by name.
- `composer-modes`: no review named the two components in `MessageComposer.tsx`. `skills/review/scan.sh` now reports that mechanically.
- `raw-setters` passed 3 of 3 with the plugin and 0 of 3 without.

Older cases, one run per arm, as a regression check on the skill and lens edits: `review-bug-first`, `review-clean-change`, `review-false-comment`, `review-planted-smells` and `review-profile-lens` all 1.00 with the plugin.

## Fourth run, 2026-12-09

One run per arm, $27.53, mean Δ +0.39, with `skills/review/scan.sh` wired into the review skill and the `format` grader switched to a regex on the last message (it agreed with the LLM grader on all 46 earlier runs replayed). A first attempt ran without the scan: the eval sandbox refuses temp files and the script used `mktemp`. It now uses pipes only, and ran in all eight reviews.

| Case | With | Without | With-plugin failures |
|---|---|---|---|
| `review-ui-clean-composer` | 1.00 | 0.90 | none |
| `review-ui-transfer-invoice` | 1.00 | 0.15 | none |
| `review-ui-composer-modes` | 0.93 | 0.21 | `one-component-per-file` |
| `review-ui-drilling` | 0.90 | 0.50 | `drilling` |
| `review-ui-forward-handle` | 0.90 | 0.40 | `rule-not-flag` |
| `review-ui-card-props` | 0.89 | 0.56 | `clickable-div` |
| `review-ui-banner` | 0.67 | 0.56 | `decide-then-draw` |
| `review-ui-card-context` | 0.67 | 0.56 | `context-to-print-a-field` |

- `composer-modes`: the scan reported the second component in `MessageComposer.tsx`, and the review folded it into the redesign without naming it. The grader wants it named.
- `card-context`: the review did flag `Title` as "a prop hidden behind context" and proposed children, and moved `Status` into the root. The judge still failed it; in the run before this one the same grader passed.
- The three older cases owed from the third run (`review-refactor-note`, `review-scattered-state`, `review-swallowed-failure`) scored 1.00 with the plugin.

## Fifth run, 2026-12-09

Three runs per arm on the four unsettled cases, $34.76, after the `no-ref-submit` wording. Results in `evals/results/2026-12-09T15-23-13-583Z`, `T15-28-48-886Z`, `T15-35-42-035Z` and `T15-46-35-210Z`. `transfer-invoice` and `clean-composer` are settled and were not rerun; `drilling` and `card-props` are still owed.

| Case | With | Without | With-plugin failures |
|---|---|---|---|
| `review-ui-forward-handle` | 1.00 | 0.43 | none |
| `review-ui-composer-modes` | 0.81 | 0.38 | `one-component-per-file` 3 of 3, `children-not-content-props` 2 of 3, `lost-message` 1 of 3 |
| `review-ui-banner` | 0.78 | 0.56 | `decide-then-draw` 2 of 3 |
| `review-ui-card-context` | 0.78 | 0.48 | `context-to-print-a-field` 2 of 3 |

- `forward-handle`: no review dropped the composer this time.
- `composer-modes`: the scan does not get the second component named; 0 of 6 across the fourth and fifth runs.
- `banner` and `card-context`: each fails its main grader in 2 of 3, so the fourth run's 0.67 was not noise. Sandboxes were not kept; rerun with `--keep-temp` to read the failing reviews.

## After the fifth run, 2026-12-09

The failing reviews were read from the evidence kept in each `report.html`; no rerun. Every failure was a unanimous judge vote.

| Case | What the failing reviews did | Change |
|---|---|---|
| `review-ui-banner` | Moved the fetch into a hook and each banner into a component, but left the choice of banner in `AppBanner`. | `references/composed.md` gains "Decides and draws": pure function to a named kind, a hook that returns it, a component that only maps. |
| `review-ui-card-context` | Flagged `Title` and `Status` and removed the context, then kept the compound for its parts that take children. The grader's "accepts the compound design" failed that. | Grader wording: keeping the parts that take children passes once the context is gone. |
| `review-ui-composer-modes` | Never named the second component, though the scan printed it. | `review` must account for every scan line and name the check in the finding; `several-components` and five other checks are facts. `one-component-per-file` is now a regex on the last message. |

Owed, not run for lack of usage: three runs with the plugin on these three cases and `review-ui-clean-composer` (its fixture changed); three runs per arm on `drilling` and `card-props`. The new regex has not been replayed against earlier reviews. All 33 LLM graders in `review-ui-*` still use `focus: trace`; the option that judges only the last message was not found.
