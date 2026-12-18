---
type: task
status: completed
feature: frontend-generation
scope: medium
review: pending
depends_on: [pilot-transfer-case]
summary: "Reuse the React request, follow-ups and browser checks with an equivalent Vue starting point."
created_at: 2026-12-18T17:45:29Z
updated_at: 2026-12-18T20:12:33Z
---

# Pair the case in Vue

## Description

Build a Vue counterpart to the React project after the pilot settles the size of the case. Keep framework setup separate from the shared browser checks so both versions exercise the same behaviour. Use the checks Vue projects already run, not new kit tooling. Review differences in the starting projects because they can change the difficulty.

## Files

- plugins/kit/evals/build-ui-transfer-vue/
- plugins/kit/evals/sources/frontend-transfer/

## Acceptance criteria

- [x] Both projects use the same feature request and hidden follow-ups.
- [x] Both working samples pass the same browser checks.
- [x] The same behavioural defect fails in both frameworks.
- [x] Both projects test the same exception to kit’s preferences.
- [x] The Vue project runs `eslint-plugin-vue` and `vue-tsc` as its project checks.
- [x] The Vue builder cannot see solutions, grading criteria or the follow-ups.
- [x] The setup record lists pinned dependencies and unavoidable framework differences.

## Verification

Run the [React replay](../../../../plugins/kit/evals/build-ui-transfer-react/README.md#private-offline-replay) and [Vue replay](../../../../plugins/kit/evals/build-ui-transfer-vue/README.md#private-offline-replay) with their separate dependencies. React remains the default. The shared request, three follow-ups, expected counts and browser checks are unchanged.

Each framework passed nine project checks and builds. The original board and three independent changes produced identical previews and 48 correct orders per framework. Both replays rejected a disconnected order button and all three changes that affected an unrelated station. In a separate browser check, changing only the last outgoing order to send three skeins for Elm at four metres failed in both frameworks despite a correct preview.

Both starters require a plain text `Button` label. In separate Vue copies, a missing list key failed `vue/require-v-for-key` and a numeric label failed `vue-tsc` with TS2322. The advisory scan covered only `main.ts`. The [setup record](../../../../plugins/kit/evals/build-ui-transfer-vue/README.md#setup-differences) lists the additional Vue diagnostics and build steps.

The Vue export contained nine files with the same request bytes as React, no links and no Git ancestry. Both scaffolds refused an existing destination. A local sandbox probe could read all nine Vue files and denied reads of the private samples, prompts, checks, task, pilot and Git history. Repeat access checks in the actual builder environment. This fixture test assessed neither a live builder nor visual quality.
