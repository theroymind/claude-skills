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
- **`distinct` for IDs and handles.** `Texture :: distinct Handle` and `Sound :: distinct Handle` can't be swapped by mistake. For objects that are created and destroyed, use generational handles (`core:container/handle_map`) over pointers, so stale handle looks up as `nil`.
- **Enumerated arrays and `bit_set`** over maps and integer flags: `[Keyboard_Key]bool`, `bit_set[Load_Option]`, `if .Premultiply in options`. Add `#sparse` when enum's values aren't contiguous.

## Choose at compile time

- **Fixed per build.** When choice is fixed per build (platform, backend), select it with `#config` and `when`. Define chosen type directly (`when BACKEND == "gl" { Render_State :: GL_State }`). End chain with `#panic` naming valid values.
- **Runtime.** Keep runtime interface only where program really switches at runtime. Give it typed state, not `typeid` plus casts.

## Types and zero values

- **Make `{}` valid default.** Odin zero-initialises everything. Design structs whose zero value means "default" or "none", and take options as `options := Options{}`.
- **`Maybe(T)` when zero is itself real value**: `scissor: Maybe(Rect)`.

## State and visibility

- **Pass state explicitly** in game and application code: `update :: proc(game: ^Game_State, ...)`. Package-level global is choice for library facade, made on purpose.
- **Pass typed data to callbacks.** Capture typed pointer when API allows it. `context.user_ptr` is last resort, for APIs with no other way in.
- **Visibility through attributes.** Use `@(private="package")`, `@(private="file")`, or `#+private package` at top of file. Leading `_` is only naming habit and still exports name.
- **Split files by feature.** Package is directory, so files cost nothing to split: `audio.odin`, `input.odin`, `text.odin`. Mark state that several files need `@(private="package")`, not file-private.
- **Sub-packages for parts that stand alone**, such as font cache, with their own allocator field, so they build and test in isolation.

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
