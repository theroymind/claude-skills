import type { clip } from "./clips";

export function reel(cuts: ReturnType<typeof clip>[]) {
  const ready = cuts.filter(cut => cut.eligible);
  const seconds = ready.reduce((sum, cut) => sum + cut.seconds, 0);

  async function sendAll() {
    for (const cut of ready) await cut.send();
  }

  return { count: ready.length, seconds, sendAll };
}
