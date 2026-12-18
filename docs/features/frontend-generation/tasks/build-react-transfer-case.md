---
type: task
status: completed
feature: frontend-generation
scope: medium
review: pending
depends_on: [grade-frontend-builds, scope-react-guidance]
summary: "Share one rule across callers, with a local convention and three hidden follow-ups."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T19:23:57Z
---

# Build the unfamiliar React case

## Description

Create a synthetic React project and feature request outside kit’s teaching examples, after both guidance commits exist. Drive browser controls and observe requests so the Vue counterpart can share the checks. Give one business rule at least two callers, so a drilled value or a duplicated rule can fail a follow-up. Review the builder’s inputs because revealing a follow-up would invalidate the comparison.

## Files

- plugins/kit/evals/build-ui-transfer-react/
- plugins/kit/evals/sources/frontend-transfer/

## Acceptance criteria

- [x] The initial request and domain are absent from the teaching examples of both kit conditions.
- [x] The project documents one convention that differs from a kit preference.
- [x] At least two callers apply one business rule in the working sample.
- [x] The working sample with direct wiring passes the browser checks, and a broken interaction fails them.
- [x] The builder cannot see the follow-ups, grading criteria or sample solutions.
- [x] Each of three hidden follow-ups tests a changed rule and an unaffected caller.
- [x] The local replay records behaviour before and after each follow-up without model calls.

## Verification

Run the [offline replay](../../../../plugins/kit/evals/build-ui-transfer-react/README.md#private-offline-replay) with local Chrome and the pinned dependencies. The current kit revision is `d9f531e`. Both guidance commits, `76f9c3a` and `904b0e8`, precede this case. Neither condition teaches this domain. Both prefer button content as children. The project requires a text label for translation extraction.

The [builder handoff](../../../../plugins/kit/evals/build-ui-transfer-react/README.md#builder-handoff) contained seven files, with no links, Git history, checks for the answers or sample solution. Export to an existing directory failed. Keep the preparation host and kit evals outside the builder's workspace. No live builder was given access.

The direct sample applied one calculation at three stations. The browser checked all previews and 12 orders per passing board. Disconnecting the order action failed on missing traffic. In a separate typechecked copy, a correct preview with an incorrect final request failed on the body. Each independent follow-up passed for both changed and unaffected stations. Each deliberately overbroad change failed on an unaffected station.

The starter and controls passed typecheck and build. The advisory scan covered four TSX files. The label follows the project convention and the private station stays beside its callers. The project has no lint command. No model, pilot or visual assessment was part of this check.
