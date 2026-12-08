# Performance

Static reasoning about what code does at scale. Name in every finding the scale that makes it matter. When fix is trade-off, recommend measuring, not asserting.

- **Work in hot path.** Allocation, string building, regex compilation, logging or synchronous I/O inside per-frame, per-request or per-row loop.
- **Shape mismatch.** Lookup in list where map is due, nested loops over same collection, sort or full scan inside loop, recomputation of value loop doesn't change.
- **Chatty boundary.** One call per item across process, network or database boundary (N+1). Propose batch, join or prefetch. Loop may be in another file, where callee makes call for each item its caller hands it.
- **Unbounded growth.** Cache with no eviction, listener never removed, collection that only grows, retry with no cap.
- **Needless copies.** Cloning structure to read it, serialising to compare, converting between representations at every step instead of once at edge.
- **Serial waits.** Independent async work awaited one after other. Blocking work on main or event thread.
