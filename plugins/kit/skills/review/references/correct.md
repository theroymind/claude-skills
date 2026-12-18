# Correct

Does code do what its callers assume, for every input they can send, including ones today's data never sends. Trace each candidate on concrete input before it becomes finding.

- **Holds only today.** Code that is right because constant is 1, list has one element, level is only level, or enum has its current members. Examples: loop that ignores its index, index or field code is handed and never reads, lookup that returns first match, height that assumes one floor. Name constant or data that makes it pass, and what breaks when it changes. Propose real handling, or assertion that fails loudly when assumption breaks.
- **Two definitions of one rule.** Fact computed in two places (count, threshold, "can this happen" check) with different conditions in each, so the two can disagree. Trace one input through both.
- **Edges.** Empty, one, boundary value, last index, negative, zero, maximum. For each loop and slice, say what happens at ends.
- **Order of operations.** Fallible step before branch that doesn't need it. Check after write it should guard. State read before update that changes it.
- **Races.** Async work whose answer can arrive after its input changed and overwrite newer one. Single-submit action that can start again while the first is in flight. In-flight flag that failure path never clears. Name the two events and order that breaks it.
- **Bypassed guard.** New code that calls layer beneath existing guard (gate hook, policy, permission check) because it needs field guard doesn't return. It skips guard's other conditions and misses every later change to guard. Read guard as it is on base now, not as it was when branch started. Propose calling guard too, or extending it to return what's needed.
- **Timer as sequencing.** Fixed delay standing in for event (animation's end, navigation, server write). It is right only on fast machine. Propose waiting on event itself, and clearing any timer that outlives its owner.
- **State.** For each state machine or lifecycle: transition that isn't handled, state nothing resets, resource nothing releases.
- **Swallowed failure.** Caught error that carries on as if work succeeded: empty `catch`, `rescue` returning `nil`, error branch mapped to `:ok`. Ask what caller should see when it fails. Propose one: rethrow, return typed error, tell user, or report it and say why continuing is safe. Catch only expected error. Guard fails closed.
- **Numbers.** Float equality, depth or z values that coincide, integer division, unit mismatches, overflow at project's actual sizes.
- **Tests sized to risk.**
  - **Wrong reason.** Test that passes for wrong reason: it asks for n and checks element 0, or it mocks thing under test.
  - **Missing test.** Logic with branching that tests never reach. Name realistic failure each missing test would catch, or don't ask for it. Anchor it to line of branch it would cover.
  - **Faked data contract.** Test that fakes data contract its unit depends on (stubbed client, repository or scope, hand-written return of generated query hook or composable) cannot catch wrong query or missing field. Propose seeding database, network or data provider with real data.
  - **Redundant.** Tests change adds that would all fail for one bug, or that prove what cheaper test already proves. Propose merging only when merged test catches every failure originals did.
