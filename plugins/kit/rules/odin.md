---
paths:
  - "**/*.odin"
---

# Odin

How to write Odin that stays plain and lets compiler do checking. Project's `CLAUDE.md` wins where it differs: project that chose global state or single-file package on purpose keeps that choice.

## Memory

- **Group allocations by lifetime.** Give permanent data, per-frame data and per-batch data each an allocator (arena for short-lived ones) that is freed all at once. Short-lived work allocates from frame or temp allocator and frees nothing itself.
- **Pass allocators explicitly.** Procedure that allocates takes `allocator := context.allocator`. Struct that owns memory stores allocator it was given. Where package enforces it, `#+vet explicit-allocators` turns implicit allocation into vet failure.
- **Reset temp allocator in one known place**, such as end of frame. Code that relies on it trusts that reset and never calls `free_all` itself.
- **Change `context` for whole call tree** when thread has rules of its own. Audio thread sets `allocator = mem.panic_allocator()`, so allocation fails loudly.

## Let compiler check completeness

- **Full `switch` on unions and enums.** New variant then fails to compile until every switch handles it. Write `#partial switch` only where ignoring other cases is intent.
- **Tagged unions for things of several types**, such as events or commands: `Event :: union { Event_Key_Down, Event_Mouse_Move }`.
- **`#all_or_none` on structs of procedures** that backends fill in, so new procedure breaks every backend that hasn't implemented it.
- **`distinct` for IDs and handles.** `Texture :: distinct Handle` and `Sound :: distinct Handle` can't be swapped by mistake. For objects that are created and destroyed, use generational handles (`core:container/handle_map`) over pointers and array positions, so stale handle looks up as `nil`. Removing one object shifts positions, so late command hits its neighbour. In flat state that is saved or checksummed, `distinct u64` from counter also works, with 0 as none.
- **Shared field beside union.** When every variant needs same field, wrap union once: `World_Command :: struct { world: World, action: World_Action }`. Switch that digs field out of each variant misses next variant.
- **Enumerated arrays and `bit_set`** over maps and integer flags: `[Keyboard_Key]bool`, `bit_set[Load_Option]`, `if .Premultiply in options`. Add `#sparse` when enum's values aren't contiguous.

## Choose at compile time

- **Fixed per build.** When choice is fixed per build (platform, backend), select it with `#config` and `when`. Define chosen type directly (`when BACKEND == "gl" { Render_State :: GL_State }`). End chain with `#panic` naming valid values.
- **Runtime.** Keep runtime interface only where program really switches at runtime. Give it typed state, not `typeid` plus casts.

## Types and zero values

- **Make `{}` valid default.** Odin zero-initialises everything. Design structs whose zero value means "default" or "none", and take options as `options := Options{}`.
- **`Maybe(T)` when zero is itself real value**: `scissor: Maybe(Rect)`. Lookup that can miss returns `Maybe(T)` or `(value, ok)`. Bare `return {}` passes miss off as enum's first member.

## State and visibility

- **Pass state explicitly** in game and application code: `update :: proc(game: ^Game_State, ...)`. Package-level global is choice for library facade, made on purpose.
- **Pass typed data to callbacks.** Capture typed pointer when API allows it. `context.user_ptr` is last resort, for APIs with no other way in.
- **Visibility through attributes.** Use `@(private="package")`, `@(private="file")`, or `#+private package` at top of file. Leading `_` is only naming habit and still exports name.
- **Split files by feature.** Package is directory, so files cost nothing to split: `audio.odin`, `input.odin`, `text.odin`. Mark state that several files need `@(private="package")`, not file-private.
- **Sub-packages for parts that stand alone**, such as font cache, with their own allocator field, so they build and test in isolation.

## Changing state

- **Group state by lifetime.** Put everything that restart or load replaces in one struct, and what survives in another. Reset whole struct (`company^ = {}`), then initialise only parts whose start isn't zero. New field then resets by default. Keep GPU and audio resources outside it.
- **One owner per value.** Store each value once. Pass it read-only to rules that need it, or derive it on use. Never store second copy that other code must remember to refresh. Keep cached copy only when measurement shows gain, and one procedure both changes source and refreshes cache. Snapshot that must not follow its source, such as price already paid, counts as its own value.
- **Change all or nothing.** Build next value in copy, check it, then assign it: `next := hangar^`, edit, `hangar^ = next`. Load and check save before replacing running game.
- **One procedure answers and explains.** Procedure that decides whether action is allowed returns what is missing: `Eligibility{missing_skill, data_shortfall}`. Rule, button and hint all read that result. Compute total and its breakdown from same parts, and test that they add up.
- **Bind pending action to its target.** Hold, delayed confirm or multi-step attempt stores its target's ID, as `Maybe(Attempt)`. Bool or bare timer carries over to next target. Cancel attempt when target, selection or focus changes.
- **Wait for your own answer.** When simulation or host can refuse command, keep its player and sequence number, and match answer by them. Change client's own state only on acceptance. Handle every ending: accepted, refused, never queued, lost to resync or disconnect.

## Frames

- **Advance apart from drawing.** Timers, easing, spawned effects and signals advance in update procedure. Draw procedure only reads them. Tests can then skip drawing without changing result.
- **One order for screens.** List open screens bottom to top in one procedure. Give each its procedures in enumerated array: `[Screen]Screen_View`. Input goes to top screen. Drawing starts at topmost opaque one.

## Tests

- **Start at state under test.** Build it directly instead of simulating way there. Keep one test that takes real way.
- **One scenario per `@(test)`.** Runner spreads procedures over threads. Loop over scenarios inside one procedure runs on one.

## Errors

- **`@(require_results)`** where ignoring result is almost always bug: allocation, file I/O, parsing.
- **`#optional_ok`** only where failure is logged and returned value is safe to use anyway, such as zero texture handle that draws nothing.
- **`loc := #caller_location`** on procedures that assert, so failure points at caller's line.

## Small idioms

- **Remove while iterating.** `#reverse for` with `unordered_remove`.
- **Embedded asset.** `#load("file.png")` builds asset into binary.
- **No context.** `proc "contextless"` for procedures that need no `context`, such as ones called from C.
- **Nil backend.** Backend that does nothing, for headless tests and graceful fallback.
- **Unused import.** Delete it. Never silence it with `_ :: pkg`.
