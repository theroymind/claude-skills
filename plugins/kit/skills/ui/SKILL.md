---
name: ui
description: Builds UI by composition from small agnostic primitives, theme tokens and variants, in any framework or engine. Use when creating, changing or reviewing UI code, such as components, layout, styling or theme.
---

# UI

Build UI **composed**: small primitives that know nothing about domain, assembled at call site into what screen needs. Take look from shared **defaults**, theme tokens and variants, so element file specifies structure and content, never its own spacing, colour or type.

Concrete primitives, token files, variant tool and lint gates belong to project; its `CLAUDE.md` or project UI skill names them. Read two or three existing primitives before inventing shape, and follow the shape they share.

**Language rule.** Before writing, for each file you will touch whose path matches kit [language rule](../../rules/) by its `paths` frontmatter, read project's copy in `.claude/rules/kit/` when it has one, else kit's. It holds framework's form of what follows, and its rules bind as these do.

## Composition

Read the [frontend engineering standard](../../references/frontend-engineering.md). Sketch the call site first. What should the caller be free to change? Which rules must every caller get right?

- **Case.** Put style choices in the component's variant layer (`cva`, theme variant table).
- **Part.** Let the caller place regions and decorations explicitly. Prefer compound parts over named slots even for one caller with a fixed layout. A `DialogFooter` can own spacing while the caller shows where it sits and which actions it contains. Structure alone needs no provider.

```
Card                                    Card { title, has_footer, footer_text, header_size }
  CardHeader                              ← a form to fill in, structure hidden behind props
    CardTitle  "Tasks"
  CardContent
    TaskList   tasks
```

- **Agnostic primitives.** Slot draws bordered box; bar draws ratio. Build domain compositions (item slot = slot + icon + count + cooldown) in app or game layer, from primitives. Primitive displays what it's given: no fetch, no app state, no business rule.
- **Decorations as siblings.** Layer decorations as siblings in tree (depth stack, `zstack`, overlapping children), not as callbacks or render props (`overlay_fn`, `content_fn`) injected into primitive. Everything that draws is visible node.
- **Caller content.** Give a generic button its label and icon as children in the caller's order. Let the caller loop over parts instead of configuring markup with props or an array of renderers. A specific action like `ForwardButton` can own its fixed wording, icon and behaviour.
- **Simple values.** Print a field the caller already holds inline or as children. Reading context just to display it adds a lookup. A profile preview can earn an author part even when its trigger is plain text.
- **Decide, then draw.** When which of several things shows depends on data and state, keep three jobs apart: pure function from data to named outcome; state holder (hook, store, controller) that gathers data and local state and returns that outcome with its actions; and element that only maps outcome to display-only element. Display-only element takes data and callbacks, and calls no API.
- **Generic by default.** Put new primitives in shared UI kit, theme-driven, with no product content baked in. Keep element local only when it's bound to one feature's mechanics.

### Extraction

Ask where the next change belongs. Nesting, repetition, branching and size are reasons to look closer. Extract when a name clarifies a responsibility or makes the parent easier to read.

- **Forwarding.** Group recipient picking, formatting and input in `ForwardMessageComposer` when they obscure the dialog. Readability alone can earn the file, even with one caller and no new logic. Keep Copy Link, Save Draft and Forward visible in the dialog so removing an action is a local edit.
- **Table.** Keep headings and plain cells together so a column move stays local. Extract `EditableDocumentTitle` when it owns focus, validation and cancellation.

## Layers

Sort source by what file is. Each layer imports only from itself and layers below it. Project's names for layers win; direction stays.

1. **App.** Entry, router or scene switch, shell, and providers every screen needs.
2. **Screens.** One folder per route or screen. Screen composes modules and primitives. Screen never imports another screen.
3. **Modules.** Domain code several screens share: state holders, rules and domain compositions.
4. **Primitives.** Shared UI with no domain knowledge.

- **Shared by two screens.** When second screen needs file from first, move file down to module both import.
- **Needs something from above.** When lower layer needs value or behaviour from higher one, higher one passes it in: as children, as input, or through context lower layer defines.

## Defaults and tokens

- **Tokens.** Use theme's spacing, sizing, colour and type tokens, and design scale's steps. Add missing step as new token in theme, used everywhere.
- **Wrong defaults.** When defaults look wrong for element, fix primitive or theme, so every element benefits.
- **One-off styling.** When user asks for one-off styling on single element, name existing token that covers it, or propose new theme token, before hand-tuning that element.
- **Colour.** Take colour from semantic tokens (`primary`, `muted`, `danger`), never raw palette value.

## State

- **Direct wiring.** Keep state with the nearest owner that can connect the controls clearly. A button and shortcut in the same editor can both call `draft.save`. Check eligibility and pending state in the action. Moving the button should only change layout.
- **Shared behaviour.** When independently placed parts need to coordinate, scope a provider to their narrowest common ancestor. Toolbar and footer Save controls read the nearest editor's draft through context or `provide`/`inject`. Expose read-only state and named actions. Keep editors independent. Avoid reaching into a child by ref or copying its state out through a callback.
- **Business rules.** A rule can deserve an owner on first use. Let a contract provider supply approval checks and saving through the shared draft interface. Keep approval status and requests local to contracts.
- **View reads state and emits intents.** Component never writes model or prop it was given. It emits event or command, or binds two-way through framework's model mechanism.
- **Derive, don't sync.** Value computable from other state is derived value (`computed`, getter). Watcher or effect that writes state to keep it in step is derived value in disguise.
- **Effects.** Give effects explicit sources. Clean up what they start: timers, listeners, subscriptions, animation loops.
- **Reactive inputs.** Pass them as getters or refs, so helper doesn't capture one frame's value and silently stop updating.
- **Large snapshots.** Keep snapshots replaced wholesale (simulation frames, big arrays) shallow and immutable. Deep reactivity on them is wasted work.
- **Per-frame sources.** Throttle or debounce work driven off per-frame source.

## Markup

- **Expressions.** Markup holds property access, single call or simple ternary. Make anything longer named derived value or function.
- **Keys.** Key lists over domain data on item's own stable id, never loop index.
- **Handlers.** Event handler is single call. Handler with body is named function.
- **Toggles.** Hide and show frequent toggle. Mount and unmount rarely present or expensive subtree.

## Component API

- **Forwarding.** Trace a prop to its use. Keep `onClose` on a panel that delegates its close button. Let the owner of message editing resolve the user for edit eligibility. Even one unrelated layout should be free of Save props. Wrapping them in `config` preserves the dependency. Path length alone decides nothing.
- **Boolean props.** Name state as a predicate (`is_selected`, `can_recall`). Let callers place or omit regions directly.
- **Events.** Name them as bare verbs or nouns (`select`, `confirm`, `delete`). Two-way bindings use framework's update convention.
- **Types.** Declare every prop and event with types. Make prop optional only when component renders correctly without it, and give it default.
- **Style override.** Primitives accept caller style override and merge it through project's merge helper, so caller wins over variant default.

## Done when

- Caller choices are visible, style cases use variants and each extraction makes a responsibility or the parent easier to understand.
- Element files carry no raw spacing, colour or type values; any new value is theme token.
- No import points at layer above, and no screen imports another screen.
- No component writes state it doesn't own, and no effect keeps state in sync.
- Lists of domain records use stable IDs as keys, and markup holds no logic past single call.
- Language rule for every touched file was read, and no part reads shared state just to print a value the caller holds.
- Whatever decides what shows is pure function you could test without rendering, and nothing that draws fetches or decides.
- For touched `.ts`, `.tsx` or `.jsx` files, run `bash "<skill folder>/../../scripts/check-frontend.sh" PATH...`. Use `${CLAUDE_SKILL_DIR}` for `<skill folder>`, or folder holding this file when unexpanded. Append `--` and project's read-only lint command whenever available.
- Check [advisory scan coverage](../../templates/oxlint/README.md#scan-coverage) separately from project lint. When Node or Oxlint is missing, report scan unavailable and inspect affected files. For incomplete scans, name gaps and retain candidates.
- Inspect each candidate against project conventions, exceptions and actual use. Fix violations of project requirements. Change code for an advisory match only when you can name the behaviour at risk or a specific edit the fix makes easier. Otherwise keep the code and briefly say why. Group duplicates by cause and dismissals by reason.
- Use the adopted [project verification command](../../templates/oxlint/README.md#project-verification) before commit. All required gates pass. Distinguish skipped optional checks and incomplete coverage from clean results. Check suggested fixes against ownership and caller choices. Report any unresolved conflict or gate that couldn't run and why.
- User verifies visuals, and you tell them so.
