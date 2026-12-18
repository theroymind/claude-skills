---
name: ui
description: Builds UI by composition from small agnostic primitives, theme tokens and variants, in any framework or engine. Use when creating, changing or reviewing UI code, such as components, layout, styling or theme.
---

# UI

Build UI **composed**: small primitives that know nothing about domain, assembled at call site into what screen needs. Take look from shared **defaults**, theme tokens and variants, so element file specifies structure and content, never its own spacing, colour or type.

Concrete primitives, token files, variant tool and lint gates belong to project; its `CLAUDE.md` or project UI skill names them. Read two or three existing primitives before inventing shape, and follow the shape they share.

**Language rule.** Before writing, for each file you will touch whose path matches kit [language rule](../../rules/) by its `paths` frontmatter, read project's copy in `.claude/rules/kit/` when it has one, else kit's. It holds framework's form of what follows, and its rules bind as these do.

## Composition

**Case-or-part test.** Before adding to component, ask: is this *case* or *part*?

- **Case.** Another value that changes which styles apply. Make it **variant** in component's variant layer (`cva`, theme variant table), never markup conditional.
- **Part.** Another region, block or decoration. Make it **sibling component** caller composes, never prop, flag or named slot.

```
Card                                    Card { title, has_footer, footer_text, header_size }
  CardHeader                              ← a form to fill in, structure hidden behind props
    CardTitle  "Tasks"
  CardContent
    TaskList   tasks
```

- **Agnostic primitives.** Slot draws bordered box; bar draws ratio. Build domain compositions (item slot = slot + icon + count + cooldown) in app or game layer, from primitives. Primitive displays what it's given: no fetch, no app state, no business rule.
- **Decorations as siblings.** Layer decorations as siblings in tree (depth stack, `zstack`, overlapping children), not as callbacks or render props (`overlay_fn`, `content_fn`) injected into primitive. Everything that draws is visible node.
- **Children over content props.** Pass content as children. Prop holding markup, or array of objects each rendering chunk, is subcomponent caller writes in loop.
- **Shared state through context.** Compound parts share state through context (`provide`/`inject`, context object, parent handle). Parent provides read-only state plus mutator functions; each part reads it. Call site stays pure structure.
- **Part is not prop in disguise.** Part that takes no children and reads shared state only to print value caller already holds hides content behind context. Caller writes value itself, as children.
- **Decide, then draw.** When which of several things shows depends on data and state, keep three jobs apart: pure function from data to named outcome; state holder (hook, store, controller) that gathers data and local state and returns that outcome with its actions; and element that only maps outcome to display-only element. Display-only element takes data and callbacks, and calls no API.
- **Generic by default.** Put new primitives in shared UI kit, theme-driven, with no product content baked in. Keep element local only when it's bound to one feature's mechanics.

### Extraction triggers

Any one means split now. They are smells, not metrics:

- Boolean prop that toggles layout or presence, not styling.
- Branch that swaps whole subtree.
- Named slot standing in for part.
- Same style cluster repeated in one file.
- Markup you scroll to read, or nesting deep enough to lose track of which element a close belongs to.
- Three or more boolean props: variant when they only restyle, subcomponents when they change structure.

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

- **Owner above readers.** State several elements read lives in holder above all of them, which they reach through context. When caller needs to drive child's state, lift that state to holder above both. Child exposes no handle for it: no exposed method, no ref to its instance, no callback that mirrors its state out.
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

- **Boolean props.** Name them as questions: `is_selected`, `has_footer`, `can_recall`.
- **Events.** Name them as bare verbs or nouns (`select`, `confirm`, `delete`). Two-way bindings use framework's update convention.
- **Types.** Declare every prop and event with types. Make prop optional only when component renders correctly without it, and give it default.
- **Style override.** Primitives accept caller style override and merge it through project's merge helper, so caller wins over variant default.

## Done when

- Every new part is composed sibling, every new case is variant, and no extraction trigger remains.
- Element files carry no raw spacing, colour or type values; any new value is theme token.
- No import points at layer above, and no screen imports another screen.
- No component writes state it doesn't own, and no effect keeps state in sync.
- Every list keys on domain id, and markup holds no logic past single call.
- Language rule for every touched file was read, and no part prints shared state caller holds.
- Whatever decides what shows is pure function you could test without rendering, and nothing that draws fetches or decides.
- For touched `.ts`, `.tsx` or `.jsx` files, always run `bash "<skill folder>/../../scripts/check-frontend.sh" PATH...`. Use `${CLAUDE_SKILL_DIR}` for `<skill folder>`, or folder holding this file when unexpanded. Append `--` and project's lint command when available, even with `kit-lint`. Fix each scan candidate or explain why it doesn't apply. Group duplicate reports by cause and dismissals by reason.
- Project's lint and check gates pass. Report any gate that couldn't run and why.
- User verifies visuals, and you tell them so.
