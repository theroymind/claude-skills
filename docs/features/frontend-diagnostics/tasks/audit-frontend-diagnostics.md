---
type: task
status: completed
feature: frontend-diagnostics
scope: medium
review: none
depends_on: [audit-promise-handling]
summary: "Audit portable frontend diagnostics against alternative designs and observable failures."
created_at: 2026-12-18T15:09:00Z
updated_at: 2026-12-18T17:17:15Z
---

# Audit frontend diagnostics across projects

[Recommendations by check](../portability-audit.md) · Local baseline `c06f86e` · 18 December 2026

**Scope.** Compare all template rules, scan signals, optional typed checks and how review uses the results. Test reasonable alternatives, deliberate overrides and realistic failures in scratch copies. See the [subsequent decision and checks](align-scan-review.md). Keep the agreed [design choices](../../frontend-guidance/tasks/settle-composition-examples.md#discussion), independent project checks, opt-in typed lint and standalone tracer.

## Results on the composer

| Independent pass | Original | Reworked |
|---|---:|---:|
| Project typecheck | Passed | Passed |
| Advisory scan | 76 candidates / 30 files | 1 candidate / 90 files |
| Template | 66 errors | 0 errors |
| Opt-in typed additions | 5 floating, 2 assertions | 0 floating, 3 assertions |
| Ten extra built-ins, warnings only | 10 additional reports | 3 additional reports |

The scan excluded one CSS file in the rewrite. Both scans completed. Plain and typed lint returned 1 on the original and 0 on the rewrite. Counts overlap. The scan covers neither the two derived-state reports nor project import policy. Its sole remaining candidate was the setter at [ThreadComposerProvider:41](../../../../plugins/kit/evals/sources/composer/after/src/thread/ThreadComposerProvider.tsx#L41).

### Four regressions

Start each change from a fresh copy of `after`. All paths below are in [src/composer/state](../../../../plugins/kit/evals/sources/composer/after/src/composer/state/). The five [checks below](#run-the-behaviour-checks) passed on the unchanged copy. Each change failed only the expected checks.

| Change in one copy | Observed failure |
|---|---|
| Remove `if (!selectCanSubmit(state)) return` in `composerStore.ts`. | Enter sent one empty draft despite the disabled button. A click and Enter before resolution sent two requests instead of one. |
| Replace the submit catch block's error update in `composerStore.ts` with `set({ text: '' })`. | The input lost “keep me” on rejection. The unchanged store retained the text, set an error, allowed retry and kept a newer edit when that retry resolved. |
| Remove the returned cleanup in `useSlashFocus.ts`. | A cancelable slash keydown still had its default prevented after unmount. |
| Remove the success callback's `if (!isCurrent) return` in `useMentions.ts`. | Resolving “a” after “ab” cleared the displayed “ab” result. The query comparison hid the stale value but the newer result was lost. |

All four passed independent typecheck. Scan output matched the reworked baseline byte for byte. Plain, opt-in typed and ten-rule trial runs each covered 90 files. Within each pass the rule, file, span, message and severity matched the baseline, including the existing warnings. These examples show why changing the number of rules would be a poor success criterion.

### Other observed behaviour

These were separate scratch probes. Use the same React environment as below, stub requests and mount the indicated components. Inputs and expected differences follow.

| Probe | Original | Reworked |
|---|---|---|
| Render `ForwardDialog` for a message with one target and no note. Click Forward and inspect the request. | Disabled, zero requests despite the optional note. | One request with the target, empty text and message ID. Disabled with no target. |
| Reject an online member's first status lookup in `AppBanner`. Supply the current user and online connection. | After loading, incorrectly said the trial had ended. | Reported that it couldn't check workspace status. |
| Set text through the original `ComposerProvider` and record commits with a child layout effect. Send, then return HTTP 500. Compare the reworked store's failed send. | “keep me” committed first with `isEmpty=true`, then false. Failure cleared text and left the error field null. | The store kept the draft and reported the failure. |
| Resolve two mention requests in reverse order. Dispatch slash after unmounting the shortcut owner, using a fresh DOM for the leaking case. | `useMentionSearch` showed the old result. After unmounting `MessageComposer`, slash was consumed. | `useMentions` kept the new result. Unmounting the `useSlashFocus` consumer released slash. |
| Remove Emoji only from replies using the [two one-line edits](../portability-audit.md#why-this-order). Render a thread and a channel with React's `renderToStaticMarkup`. | The `icon-emoji` class remained only in the channel. One extra shared branch, same 76 scan candidates and 66 errors. | Same rendering result. Only reply composition changed. Same 1 candidate and 0 errors. |

For list identity, render uncontrolled inputs for A and B, change A's value to “edited”, then reverse the array. With index keys the edit stayed at the first position, now B. With stable IDs the edit followed A. This demonstrates a risk for stateful rows. It establishes no defect in the fixed emoji array.

## Existing capabilities

The extra flags below exercised the installed Oxlint 1.98.0 rules against the existing template. Both composer trees and the [controls](#portability-controls) also ran through plain lint. The warnings below are additions. `jsx-a11y/no-noninteractive-element-interactions` used its built-in defaults here. The existing scan selects only clicks.

| Trial | Original / reworked | Independent control and limitation |
|---|---:|---|
| `react/rules-of-hooks` | 0 / 0 | Detected a second hook after an early return. Switching from false to true threw an order error in React. |
| `react/exhaustive-deps` | 7 / 0 | Included missing channel and mode inputs. Adding dependencies blindly could resubscribe or trigger more requests. The stale-response and listener changes above stayed clear. |
| `react/jsx-key` | 0 / 0 | Caught a missing key in a map. A fresh random key still passed. |
| `react/button-has-type` | 2 / 2 | Caught Cancel inside a form. Also flagged both Button and IconButton wrappers in each tree, although each defaults to `type="button"`. |
| `jsx-a11y/interactive-supports-focus` | 0 / 0 | Caught a button role with click and key handlers but no Tab stop. |
| `jsx-a11y/control-has-associated-label` | 0 / 0 | Caught an empty button and a button containing only a hidden SVG. Missed a bare input and the collapsed button below. |
| `jsx-a11y/alt-text` | 0 / 0 | Caught a missing image alternative. Accepted an explicit empty alternative for decoration. |
| `jsx-a11y/label-has-associated-control` | 0 / 0 | The associated label passed. A bare input had no label to inspect. These cases alone do not establish recall. |
| `jsx-a11y/no-noninteractive-element-interactions` | 1 / 1 | Caught the list item. Also reported the mouse-down propagation guard in each Dialog. |
| `oxc/no-const-enum` | 0 / 0 | Reported the const enum only. The template also rejects ordinary string enums. |

A separate `--type-aware -W typescript/no-unsafe-return` trial added zero reports on either composer. On the controls it reported the explicit `any` function and the implicit JSON return. Passing a number for `name` in the `any` and double-assertion cases, passing null for the asserted string and trimming the result of parsing `{}` each produced a TypeError. Independent typecheck passed.

### Browser observations

Chrome 159 through agent-browser 0.45.0, isolated local pages. The [repeatable browser suite](test-composer-accessibility.md#run) now exercises these cases in the workspace and [compares the rendered controls with Oxlint](test-composer-accessibility.md#what-oxlint-found). The original observations follow.

- In order, place a clickable div, a div with `role="button"`, click and empty key handlers, and a native button. Tab from the page start skipped both divs. Enter then Space on the native button incremented the click count to one then two.
- In a form, prevent navigation and count submit events. Click Cancel with no type, Close with `type="button"`, then Save with `type="submit"`. Counts were 1, 1 and 2. An intentionally submitting button is valid.
- Render the original [ChannelListItem](../../../../plugins/kit/evals/sources/composer/before/src/sidebar/ChannelListItem.tsx) for a direct message with recipient Sam, zero unread, expanded then collapsed. Compare [DmItem](../../../../plugins/kit/evals/sources/composer/after/src/sidebar/DmItem.tsx) under a NavigationContext with an empty navigation store. Apply the reworked sidebar CSS and collapsed class. The accessibility snapshot showed “Sam”, an unnamed button, then “Sam”. The label rule produced no report in either tree.

## Reproduce

Use the [pinned composer setup](../comparison.md#reproduce-the-composer-measurements) through the copy loop only. Add `jsdom@26.1.0 prettier@3.5.3` to the same scratch install. Run from the repository root with `kit` and `scratch` still set. Node 26.15.1, React 19.3.1, TypeScript 5.9.3, Oxlint 1.98.0 and oxlint-tsgolint 7.0.2008 on macOS arm64. No dependencies belong in the checkout.

Run these commands separately in each copy. Expect lint errors on the original. Check JSON file counts, diagnostics and status before comparing additions.

```sh
export PATH="$scratch/node_modules/.bin:$PATH"
cd "$scratch/after"
tsc --noEmit -p tsconfig.json
bash "$kit/scripts/check-frontend.sh" src
oxlint -f json src
oxlint --type-aware -D typescript/no-floating-promises -W typescript/no-unsafe-type-assertion -f json src
oxlint -f json -W react/rules-of-hooks -W react/exhaustive-deps -W react/jsx-key \
  -W react/button-has-type -W jsx-a11y/interactive-supports-focus \
  -W jsx-a11y/control-has-associated-label -W jsx-a11y/alt-text \
  -W jsx-a11y/label-has-associated-control -W jsx-a11y/no-noninteractive-element-interactions \
  -W oxc/no-const-enum src
```

### Run the behaviour checks

For ongoing work, [run the composer suites](test-composer-accessibility.md#run). The [write tests](test-composer-writes.md) and [async tests](test-composer-async.md) exercise all four regressions through rendered controls. The scratch probes below record the original audit.

In each disposable reworked copy, save the following as `writes.test.cjs`. The tests mount real Input and Send controls. They change the store to seed text, inject the submit operation, and mock fetch and timers for mention search. These are local checks for this audit. No application script, fixture or gate was installed.

<details>
<summary>Five Node tests for the four changes</summary>

```js
const { test, afterEach } = require('node:test')
const assert = require('node:assert/strict')
const { JSDOM } = require('jsdom')
const { window } = new JSDOM('<main></main>')
Object.assign(global, { window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true })
const { act, createElement: h } = require('react')
const { createRoot } = require('react-dom/client')
const { ComposerContext } = require('./out/composer/ComposerContext')
const { createComposerStore } = require('./out/composer/state/composerStore')
const { useMentions } = require('./out/composer/state/useMentions')
const { useSlashFocus } = require('./out/composer/state/useSlashFocus')
const { Send } = require('./out/composer/parts/Send')
const { Input } = require('./out/composer/parts/Input')

const main = document.querySelector('main')
const root = createRoot(main)
const render = element => act(async () => root.render(element))
afterEach(async () => { await render(null) })

function press(target, key) {
  const event = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  target.dispatchEvent(event)
  return event.defaultPrevented
}

async function composer() {
  const calls = []
  const store = createComposerStore(() => ({
    submit() {
      const request = Promise.withResolvers()
      calls.push(request)
      return request.promise
    }
  }))
  await render(h(ComposerContext.Provider, { value: store }, h(Input), h(Send)))
  const field = main.querySelector('textarea')
  const send = main.querySelector('button')
  const enter = () => press(field, 'Enter')
  const edit = text => act(async () => store.getState().change(text))
  return { calls, store, field, send, enter, edit }
}

test('Enter respects an empty draft', async () => {
  const { calls, send, enter } = await composer()
  assert.ok(send.disabled)
  await act(async () => { enter() })
  assert.equal(calls.length, 0)
})

test('a click followed by Enter submits once', async () => {
  const { calls, send, enter, edit } = await composer()
  await edit('hello')
  await act(async () => { send.click(); enter() })
  assert.equal(calls.length, 1)
  await act(async () => calls[0].resolve())
})

test('failed submission preserves a retryable draft', async () => {
  const { calls, store, field, send, edit } = await composer()
  await edit('keep me')
  await act(async () => send.click())
  await act(async () => calls[0].reject(Error('offline')))
  assert.equal(field.value, 'keep me')
  assert.ok(store.getState().error)
  assert.equal(send.disabled, false)
  await act(async () => send.click())
  await edit('next')
  await act(async () => calls[1].resolve())
  assert.equal(field.value, 'next')
})

test('unmount releases the shortcut', async () => {
  function Shortcut() { useSlashFocus(); return null }
  const store = createComposerStore(() => ({ submit: async () => {} }))
  await render(h(ComposerContext.Provider, { value: store }, h(Shortcut)))
  assert.equal(press(window, '/'), true)
  await render(null)
  assert.equal(press(window, '/'), false)
})

test('late search cannot replace the current result', async t => {
  const requests = []
  t.mock.timers.enable({ apis: ['setTimeout'] })
  t.mock.method(global, 'fetch', () => {
    const request = Promise.withResolvers()
    requests.push(request)
    return request.promise
  })
  function Search({ query }) { return useMentions(query, 'general').users[0]?.name }
  for (const query of ['a', 'ab']) {
    await render(h(Search, { query }))
    t.mock.timers.tick(150)
  }
  assert.equal(requests.length, 2)
  for (const [i, name] of [[1, 'new'], [0, 'old']]) {
    await act(async () => requests[i].resolve({ ok: true, json: async () => [{ name }] }))
    assert.equal(main.textContent, 'new')
  }
})
```

</details>

Run after each change. The output directory needs CommonJS because the fixture's package uses ES modules.

```sh
tsc -p tsconfig.json --noEmit false --outDir out --module commonjs --moduleResolution node &&
  printf '%s\n' '{"type":"commonjs"}' > out/package.json &&
  node --test writes.test.cjs
```

### Portability controls

Copy the template and the reworked `tsconfig.json` into a fresh directory next to the composer copies. The 17 small files below passed strict typecheck. They deliberately mix good and bad code. Run the same commands there, adding `-W typescript/no-unsafe-return` to the typed pass only.

| Copy | Scan | Template | Ten extra built-ins, total with template | Typed trial, total with template |
|---|---:|---:|---:|---:|
| Original controls | 25 | 22 | 31 | 25 |
| After `prettier --write --single-quote --no-semi --print-width 45 src` | 25 | 22 | 31 | 25 |

Sorted file and check names, including multiplicities, matched in every column. This tests one formatter configuration. In a separate copy of the original controls, allowing `title`, `lineItems` and `showNegative` in `settings.kit.allowProps` and turning off `kit/no-enum` reduced lint errors to 17. The scan was byte-identical. A project exception can therefore leave a scan report that needs no code change.

The invoice alone accounts for six scan reports and three template errors. Its `lineItems` are numbers, `showNegative` changes the sign displayed, `noWrap` controls whitespace and `mode` is a currency. The callback reports a native disclosure event. None of these facts establishes a misplaced layout decision or copied state. Compare the [original toolbar](../../../../plugins/kit/evals/sources/composer/before/src/composer/ComposerToolbar.tsx#L14), where flags do determine the rendered controls.

<details>
<summary>Create the 17 controls with Bash inside the disposable template copy</summary>

```bash
mkdir -p src/{theme,ui,modules/billing,pages/{account,home}}
cat > src/Controls.tsx <<'TS'
export function Controls() {
  function act() {}
  return (
    <>
      <div onClick={act}>Action</div>
      <div role="button" onClick={act} onKeyDown={() => {}}>
        Looks like a button
      </div>
      <button type="button" onClick={act}>
        Action
      </button>
      <form>
        <button>Cancel</button>
        <button type="button">Close</button>
        <button type="submit">Save</button>
      </form>
      <button type="button">
        <svg aria-hidden="true" />
      </button>
      <button type="button" aria-label="Search">
        <svg aria-hidden="true" />
      </button>
      <button type="button" />
      <input />
      <label htmlFor="email">Email</label>
      <input id="email" />
      <img src="a.png" />
      <img alt="" src="decorative.png" />
      <ul>
        <li onClick={act} onKeyDown={act}>
          Action
        </li>
      </ul>
    </>
  );
}
TS
cat > src/Effects.tsx <<'TS'
import { useEffect, useState } from "react";
export function Effects({ name }: { name: string }) {
  const [draft, edit] = useState(name);
  const [empty, setEmpty] = useState(false);
  useEffect(() => edit(name), [name]);
  useEffect(() => setEmpty(draft.trim() === ""), [draft]);
  return (
    <input aria-label="Name" aria-invalid={empty} value={draft} onChange={(e) => edit(e.target.value)} />
  );
}
TS
cat > src/Focus.tsx <<'TS'
import { useRef, useImperativeHandle, type Ref } from "react";
export function Focus({ ref }: { ref: Ref<{ focus: () => void }> }) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => ({
    focus() {
      input.current?.focus();
    },
  }));
  return <input ref={input} aria-label="Query" />;
}
TS
cat > src/Hook.tsx <<'TS'
import { useState } from "react";
export function Hook({ ready }: { ready: boolean }) {
  const [title] = useState("Ready");
  if (!ready) return null;
  const [value] = useState("Hi");
  return (
    <p>
      {title}
      {value}
    </p>
  );
}
TS
cat > src/Identity.tsx <<'TS'
export function Identity({ rows }: { rows: string[] }) {
  return (
    <>
      {rows.map((row, i) => (
        <input key={i} defaultValue={row} />
      ))}
      {rows.map((row) => (
        <input key={row} defaultValue={row} />
      ))}
      {rows.map((row) => (
        <input defaultValue={row} />
      ))}
      {rows.map((row) => (
        <input key={Math.random()} defaultValue={row} />
      ))}
      {Array.from(rows, (row, i) => (
        <input key={i} defaultValue={row} />
      ))}
      {Array.from({ length: 3 }, (_, i) => (
        <span key={i} aria-hidden="true" />
      ))}
    </>
  );
}
TS
cat > src/Props.tsx <<'TS'
export function Invoice(p: {
  title: string;
  lineItems: number[];
  showNegative: boolean;
  noWrap: boolean;
  mode: "usd" | "eur";
  onOpenChange: (open: boolean) => void;
}) {
  const amount = p.lineItems.reduce((a, b) => a + b, 0);
  return (
    <details onToggle={(e) => p.onOpenChange(e.currentTarget.open)}>
      <summary style={{ whiteSpace: p.noWrap ? "nowrap" : "normal" }}>{p.title}</summary>
      {p.mode}
      {p.showNegative ? amount : Math.abs(amount)}
    </details>
  );
}
TS
cat > src/Spacing.tsx <<'TS'
export function Spacing() {
  const hash = "#abc";
  return (
    <a href={hash} style={{ gap: "var(--space-2)", padding: 0, marginTop: 14, color: "rgb(1,2,3)" }}>
      Go
    </a>
  );
}
TS
cat > src/Status.ts <<'TS'
export enum Status {
  Paid = "paid",
  Open = "open",
}
export const enum Phase {
  Start,
  End,
}
export function icon(kind: "post" | "audio" | "image" | "link") {
  if (kind === "post") return "p";
  if (kind === "audio") return "a";
  if (kind === "image") return "i";
  return "l";
}
TS
cat > src/Types.ts <<'TS'
export function name(data: any) {
  return data.name.trim();
}
export function user(data: unknown) {
  return (data as unknown as { name: string }).name.trim();
}
export function channel(input: string | null) {
  return input!.trim();
}
export function fromJson(raw: string): string {
  return JSON.parse(raw).title;
}
export function invariant(values: Map<string, string>, id: string) {
  if (values.has(id)) return values.get(id)!.trim();
}
TS
cat > src/api.ts <<'TS'
export type User = { name: string };
export function load() {
  return { name: "test" };
}
TS
echo 'export {page} from "../../pages/home/route"' > src/modules/billing/load.ts
echo 'export {page} from "../home/route"' > src/pages/account/route.ts
echo 'export const page=1' > src/pages/home/route.ts
echo 'export const ink="#abc"' > src/theme/tokens.ts
echo 'export {load} from "../api.js"' > src/ui/Extension.ts
echo 'export {load} from "../api"' > src/ui/Load.ts
echo 'import type {User} from "../api"; export const name=(u:User)=>u.name' > src/ui/Type.ts
```

</details>

## Verification and limits

The [selected suites](../../../frontend-quality-handoff.md#verify-enforcement) passed all 62 script tests and 114 plugin tests without skips. The tracer fixture also passed typecheck. The nine worktree cases were excluded. The existing [comparisons](../../../../plugins/kit/scripts/frontend-comparison.test.mjs) cover local aliases, derived state, shadowing and the optional declaration inventory. The [earlier promise controls](audit-promise-handling.md) remain the evidence for stricter callbacks.

The two related fixtures, temporary controls and one local browser establish specific examples only. No downstream project, hosted CI, paid evaluation, editor fixture or installed skill changed. Future policy changes need separate agreement.
