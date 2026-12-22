---
name: ui
description: Builds UI by composition from small agnostic primitives, theme tokens and variants, in any framework or engine. Use when creating, changing or reviewing UI code, such as components, layout, styling or theme.
---

# UI

Build UI **composed**: small primitives that know nothing about domain, assembled at call site into what screen needs. Take look from shared **defaults**, theme tokens and variants, so element file specifies structure and content, never its own spacing, colour or type.

Before writing, read project's UI rules in `CLAUDE.md` or its UI skill, and Exemplars and Exceptions in `.claude/kit/review.md` when it exists. Read two or three nearby primitives and their callers, and follow shape they share. Project's rules win over this skill.

## Language rules

This skill holds every rule needed to build. For web UI, read worked examples in [frontend engineering standard](../../references/frontend-engineering.md) only when adding component with several regions, or state shared by parts in different places. For each file, follow every [kit rule](../../rules/) matching its `paths`, with one exception. Select [React](../../rules/tsx.md) for React components and hooks only, regardless of path. Check imports and calls (including custom hooks in `.ts` or `.js`) or the file's JSX runtime, which can supply React implicitly. A `use` prefix, JSX alone or React elsewhere in the project is insufficient.

Read each selected rule from `.claude/rules/kit/` when present, otherwise from kit. Respect documented project overrides, including changes to scope. An old copy's broader globs alone don't establish intent. Flag stale conflicts and leave copies untouched.

## Composition

- **Planned sketch.** When feature's Design holds caller sketch, build it: its parts, what caller shows and who owns each rule. When code can't take that shape, stop and report. With no sketch, make change in caller as it stands. List structural problem you see there in report, and leave it.
- **Suggest.** Look for [boundary problems](../../references/frontend-engineering.md#suggest-the-better-boundary) in each design you show and each change you report. Name better option and reason unasked.
- **New surface.** Write call site first, then parts it needs.
- **Cases in variants.** Put style choices in component's variant layer (`cva`, theme variant table). When same classes repeat, or condition picks between class strings, add variant to shared component.
- **Regions in caller.** Let caller place header, body, footer and decorations as parts. Prefer compound parts over named slots, even for one caller with fixed layout. `DialogFooter` owns spacing; caller shows where it sits and what it holds.
- **Actions in caller.** Show which actions surface offers, and their order, where surface is defined. Wrapper that only hides list of actions makes removing one harder. Loop over records and other uniform rows directly.
- **Rows in list.** Write row's contents inside its `map`, from small parts that do work. Make row its own component when it holds state or editing. When page gets long, cut by region of screen, rows included.
- **Page of regions.** Write page as short list of regions, each in own file. When most regions share records, filters or actions, put one provider around whole page. Replace same prop on every region with it. Let provider take route's inputs and hold loaded source and shared actions. Pages and regions then take no props. Let region work out what it shows.
- **Values to print.** Component that takes loose values only to print them belongs inline, or takes one thing it describes. Instance carries its own action: `<ResumeDraft draft={draft} />`.
- **Fixed choices.** Place each choice of small fixed set by name, in order, even when surface always offers all: `<PriorityButton priority="High" />`. Give wording, tone, selected state, disabled state and handler to that one specific button. Keep `map` over choices and inline toggle wiring out of caller.
- **One instance.** Give region one named working instance that holds state and named actions: `<InvoiceEditor invoice={invoice} />`. Replace long prop list, loose options object and spread with it. When several sibling parts need same instance, pass it once to provider. Let hook or module that holds state build instance. Object literal or helper that gathers old props is same prop list, and so is hook with long argument list.
- **How far to split.** Give one name to controls caller never arranges separately, such as `InvoiceDraft.BillingAddress`. List surface's own actions, as children of frame that holds them. Split group when caller places its controls apart, layouts differ or second consumer arrives. Each part owns behaviour, rule or shared styling.
- **Visible origin.** Pass provider named instance, so caller shows where parts get data. Write condition for optional part inline in caller.
- **Caller content.** Give generic button its label and icon as children, in caller's order. Specific action such as `ForwardButton` owns its fixed wording, icon and behaviour.
- **Simple values.** Print field caller already holds inline. Part earns its place when it owns interaction, such as profile preview.
- **Agnostic primitives.** Slot draws bordered box; bar draws ratio. Build domain compositions (item slot = slot + icon + count + cooldown) in app or game layer, from primitives. Primitive displays what it's given: no fetch, no app state, no business rule.
- **Generic names.** Give shared primitive and its tokens UI names: `success`, `warning`, `neutral`, not `paid` or `overdue`. Map app status to variant in feature with [plain function](../../references/frontend-engineering.md#translate-app-meaning-at-the-edge). Check what status means before choosing variant.
- **Decorations as siblings.** Layer decorations as siblings in tree (depth stack, `zstack`, overlapping children), not as callbacks or render props (`overlay_fn`, `content_fn`) injected into primitive. Everything that draws is visible node.
- **Generic by default.** Put new primitives in shared UI kit, theme-driven, with no product content baked in. Keep element local only when it's bound to one feature's mechanics.

### Extraction

Extract when name clarifies responsibility or makes parent easier to read, even with one caller and no new logic. Nesting, repetition and size are reasons to look closer, never reasons alone.

- **Extract.** `ForwardMessageComposer` groups recipient picking, formatting and input that obscure dialog. `EditableDocumentTitle` owns focus, validation, Enter and Escape.
- **Keep inline.** Table's headings and plain cells stay together, so moving column is one edit.
- **Name.** Name part for what it shows, so name leads to edit. `DialogBody` gives no such lead.
- **Decide, then draw.** When several inputs decide what shows, put decision in pure function that returns named outcome. Element maps outcome to display.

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

- **Direct wiring.** Keep state with nearest owner that can connect controls clearly. Second button in same component takes same props and needs no provider.
- **Shared wiring.** When parts caller places separately need same state, put provider at their narrowest common ancestor. Expose read-only state and named actions. Two instances side by side stay independent.
- **Reaching in.** Lift state above its readers. Never reach into child by ref, or copy its state out through callback.
- **Guarded action.** Check eligibility and pending state inside action, since shortcut and bulk action call it too. Bind each shortcut once, in action's owner.
- **Business rules.** Give rule that several workflows must honour one owner, on first use. Similar layouts and wiring may repeat.
- **Collections.** When batch action and total cover same items, feed both from one list of members.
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

- **Forwarded props.** Keep prop that belongs to component's own job, such as `onClose` on panel. When component only passes prop through for unrelated child, let caller place child, or let child's owner read value. Bundling props in `config` changes nothing.
- **Boolean props.** Name state as a predicate (`is_selected`, `can_recall`). Let callers place or omit regions directly.
- **Events.** Name them as bare verbs or nouns (`select`, `confirm`, `delete`). Two-way bindings use framework's update convention.
- **Types.** Declare every prop and event with types. Make prop optional only when component renders correctly without it, and give it default.
- **Style override.** Primitives accept caller style override and merge it through project's merge helper, so caller wins over variant default.

## Requests and input

Applies to UI that loads data, saves or takes input.

- **Request states.** Keep loading, failed and empty apart. Failed load never shows as zero total or blank record.
- **Writes.** Block second submit while first is pending, show it on control, and allow retry after failure. Skip lock when requirement is one request per click.
- **Late answers.** Cancel or ignore result that arrives after its input changed. Save that lands after user moved on finishes, but leaves item now open alone.
- **Latest values.** Decide from owner's current values when save starts, not copy on screen from before wait.
- **Silent actions.** Give each action you add or touch test that fails when it does nothing, including close, retry and dismiss.
- **Distinct choices.** When choices share handler, test each through its control: value it sends, and which choices show in what order.
- **Access.** Use native controls with accessible names and visible focus. Reach and work each one by keyboard.

## Done when

- Design's caller sketch is built, or change sits in caller as it stood.
- Caller shows its regions and actions, and style cases use variants.
- Element files carry no raw spacing, colour or type values; any new value is theme token.
- No import points at layer above, and no screen imports another screen.
- No component writes state it doesn't own, and no effect keeps state in sync.
- Lists of domain records use stable IDs as keys, and markup holds no logic past single call.
- Every applicable [language rule](#language-rules) was read before writing.
- Touched files went through [scan and project lint](#scan-and-project-lint), and each match is fixed or dismissed with reason.
- User verifies visuals, and you tell them so.

## Scan and project lint

Run available read-only project lint across all relevant files, including Vue and JavaScript, even without `kit-lint`. Include typed lint only when selected by the project.

For `.ts`, `.tsx` or `.jsx`, run `bash "<skill folder>/../../scripts/check-frontend.sh" PATH...`. Use `${CLAUDE_SKILL_DIR}` for `<skill folder>`, or the skill's directory when unexpanded. Append `--` and the lint command with its full scope, even for mixed changes. Run lint directly when there's no scan or it fails to launch lint. Report coverage gaps separately.

- **Coverage.** When Node or Oxlint is missing, report scan unavailable and inspect files yourself. Name any file scan skipped.
- **Matches.** Fix each match that breaks project requirement. For advisory match, change code only when you can name behaviour at risk or edit that gets easier. Otherwise keep code and give reason in one line.
