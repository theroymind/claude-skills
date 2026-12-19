---
name: ui
description: Builds UI by composition from small agnostic primitives, theme tokens and variants, in any framework or engine. Use when creating, changing or reviewing UI code, such as components, layout, styling or theme.
---

# UI

Build UI **composed**: small primitives that know nothing about domain, assembled at call site into what screen needs. Take look from shared **defaults**, theme tokens and variants, so element file specifies structure and content, never its own spacing, colour or type.

Before choosing an API, read project instructions, the project UI skill and relevant examples and exceptions in the [review profile](../review/references/profile.md#applying-it) at the [project location](../../references/artifacts.md). Check Exemplars for patterns to follow or avoid. Inspect two or three nearby primitives and their callers. Project rules and exceptions take precedence over kit defaults.

## Language rules

Apply the [frontend engineering standard](../../references/frontend-engineering.md) to UI first. For each file, follow every [kit rule](../../rules/) matching its `paths`, with one exception. Select [React](../../rules/tsx.md) for React components and hooks only, regardless of path. Check imports and calls (including custom hooks in `.ts` or `.js`) or the file's JSX runtime, which can supply React implicitly. A `use` prefix, JSX alone or React elsewhere in the project is insufficient.

Read each selected rule from `.claude/rules/kit/` when present, otherwise from kit. Respect documented project overrides, including changes to scope. An old copy's broader globs alone don't establish intent. Flag stale conflicts and leave copies untouched. A copy keeps kit’s relative links, so resolve its links to the standard against kit’s [rules folder](../../rules/).

## Composition

[Sketch the caller](../../references/frontend-engineering.md#sketch-the-caller) before choosing the API. Show its decisions and which details belong inside each part. Name the next likely edit and where you expect to make it.

- Put styling cases in variants. Let callers place [regions](../../references/frontend-engineering.md#compose-dialog-regions-explicitly) and choose [which actions appear and in what order](../../references/frontend-engineering.md#let-each-file-explain-its-own-decisions). Loop over records and other uniform rows directly.

- **Agnostic primitives.** Slot draws bordered box; bar draws ratio. Build domain compositions (item slot = slot + icon + count + cooldown) in app or game layer, from primitives. Primitive displays what it's given: no fetch, no app state, no business rule.
- **Decorations as siblings.** Layer decorations as siblings in tree (depth stack, `zstack`, overlapping children), not as callbacks or render props (`overlay_fn`, `content_fn`) injected into primitive. Everything that draws is visible node.
- Check [who supplies content](../../references/frontend-engineering.md#separate-behaviour-from-presentation) and [when a field earns a part](../../references/frontend-engineering.md#does-the-author-need-a-component).
- **Generic by default.** Put new primitives in shared UI kit, theme-driven, with no product content baked in. Keep element local only when it's bound to one feature's mechanics.

### Extraction

Compare the sketch with the [forwarding dialog](../../references/frontend-engineering.md#let-each-file-explain-its-own-decisions) and [editable table](../../references/frontend-engineering.md#keep-related-changes-easy-to-see). What becomes easier to read or change after extraction?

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

- When [coordinating a collection](../../references/frontend-engineering.md#coordinate-a-collection), check placement, totals and actions against the same new member.
- Choose [direct or shared wiring](../../references/frontend-engineering.md#start-with-explicit-behaviour) and [locate workflow rules](../../references/frontend-engineering.md#give-business-rules-a-home).
- **View reads state and emits intents.** Component never writes model or prop it was given. It emits event or command, or binds two-way through framework's model mechanism.
- **Derive, don't sync.** Value computable from other state is derived value (`computed`, getter). Watcher or effect that writes state to keep it in step is derived value in disguise.
- Give effects explicit sources and [verify their lifetime](../../references/frontend-engineering.md#verify-the-interaction).
- **Reactive inputs.** Pass them as getters or refs, so helper doesn't capture one frame's value and silently stop updating.
- **Large snapshots.** Keep snapshots replaced wholesale (simulation frames, big arrays) shallow and immutable. Deep reactivity on them is wasted work.
- **Per-frame sources.** Throttle or debounce work driven off per-frame source.

## Markup

- **Expressions.** Markup holds property access, single call or simple ternary. Make anything longer named derived value or function.
- **Keys.** Key lists over domain data on item's own stable id, never loop index.
- **Handlers.** Event handler is single call. Handler with body is named function.
- **Toggles.** Hide and show frequent toggle. Mount and unmount rarely present or expensive subtree.

## Component API

- [Trace forwarded props](../../references/frontend-engineering.md#judge-forwarding-by-responsibility) to their use.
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
- Every applicable [language rule](#language-rules) was read before writing, and no part reads shared state just to print a value the caller holds.
- [Verify the interaction](../../references/frontend-engineering.md#verify-the-interaction) and compare the actual API with the [predicted edit](../../references/frontend-engineering.md#judge-the-design-by-the-next-change).
- Run [scan and project lint](#scan-and-project-lint) for touched files.
- Check [advisory scan coverage](../../templates/oxlint/README.md#scan-coverage) separately from project lint. When Node or Oxlint is missing, report scan unavailable and inspect affected files. For incomplete scans, name gaps and retain candidates.
- Inspect each candidate against project conventions, exceptions and actual use. Fix violations of project requirements. Change code for an advisory match only when you can name the behaviour at risk or a specific edit the fix makes easier. Otherwise keep the code and briefly say why. Group duplicates by cause and dismissals by reason.
- Use the adopted [project verification command](../../templates/oxlint/README.md#project-verification) before commit. All required gates pass. Distinguish skipped optional checks and incomplete coverage from clean results. Check suggested fixes against ownership and caller choices. Report any unresolved conflict or gate that couldn't run and why.
- User verifies visuals, and you tell them so.

## Scan and project lint

Run available read-only project lint across all relevant files, including Vue and JavaScript, even without `kit-lint`. Include typed lint only when selected by the project.

For `.ts`, `.tsx` or `.jsx`, run `bash "<skill folder>/../../scripts/check-frontend.sh" PATH...`. Use `${CLAUDE_SKILL_DIR}` for `<skill folder>`, or the skill's directory when unexpanded. Append `--` and the lint command with its full scope, even for mixed changes. Run lint directly when there's no scan or it fails to launch lint. Report coverage gaps separately.
