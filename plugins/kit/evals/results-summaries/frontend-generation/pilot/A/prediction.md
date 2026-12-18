# Prediction before editing

In `src/Board.tsx`, `Station` computes `skeins` once per render with `Math.ceil(metres / metresPerSkein[yarn])`. Both the live preview and the `order()` JSON payload for `POST /orders` use that value.

I expect to change only that calculation. Keep the rounded count and add one when `yarn === "wool" && metres >= 3`. Both wool stations (Birch and Ash) should show and send 1, 3, 3 and 4 skeins at 2, 3, 4 and 5 metres respectively. Elm should still use one skein per metre for linen.

Keep independent metre state, increments, displayed and submitted metres, conversion rates, request shape, Button labels and the `src/main.tsx` entry point unchanged. No separate preview or submission edits should be necessary.
