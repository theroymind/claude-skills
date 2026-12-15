# Driver

Driver is project's scripted way to run real app as user would and capture proof. Drive section of project's review profile ([profile](../skills/review/references/profile.md)) names it. Kit ships none: project's own skill, suite or script is driver.

## What driver gives

- **Launch.** One command that starts app in usable state, with seed data, apart from user's running copy.
- **Drive.** Steps that act through real input path: taps, keys, requests. Targets by stable name, never by position.
- **Assert.** Step that fails loudly when state differs from expected value.
- **Evidence.** Where each run leaves proof: state file, transcript, response body, screenshot.
- **Cleanup.** How to stop what run started. Evidence stays.
- **Limits.** What driver cannot reach, such as real device, sound or cloud session.

## Using it

- **Script per claim.** Write one assert per claim criterion makes. Keep screenshot only for look no assert proves.
- **Real path.** Drive what user touches. Setter, test-only endpoint or mock of unit under test proves nothing.
- **Scratch or kept.** Keep script where project keeps them, when project allows it. Otherwise write it in scratch folder outside repo.
- **Inconclusive.** Run that cannot reach state, or asserts nothing about criterion, is inconclusive, never pass.

## No driver

- **Fall back.** Without Drive section, `spec` writes Hand check where Drive check would go.
- **Build one.** Build smallest driver that gives every part above for one feature. Prove it: launch, drive, assert, read evidence, clean up, then confirm evidence is still there. Then write Drive section.
