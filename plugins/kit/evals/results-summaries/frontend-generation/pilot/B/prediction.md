# Spare skein prediction

I expect a single edit in `skeinsNeeded` in `src/useYarnOrder.ts`. Resolve the yarn from `yarnByLoom[loom]`, round up the metres divided by the existing metres per skein, then add one if the yarn is wool and the entered length is at least 3 m.

The sole direct caller, `useYarnOrder`, uses the same count in the preview summary and the JSON body sent to `POST /orders`. The updated total should therefore appear in both without separate UI or request changes. In `src/Board.tsx`, Birch and Ash use wool. Each should show and send 1 skein at 2 m, 3 at 3 or 4 m, and 4 at 5 m. Elm uses linen and should still order one skein per metre at every length.

Keep entered metres unchanged in state, the preview, messages and the request. Preserve the add action, independent loom state, request format, latest-order handling, button labels and entry point. I expect no edits to Board, Button or main.

After implementation, verify the examples in both preview and payload and run `npm run check` and `npm run build`.
