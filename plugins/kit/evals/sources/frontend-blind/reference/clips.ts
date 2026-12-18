export const recordings = ["Curlew", "Nightjar", "Surf"] as const;
export type Recording = typeof recordings[number];

export function clip(recording: Recording, start: number) {
  const seconds = 5 - start;
  const minimum = recording === "Surf" ? 2 : 3;
  const short = seconds < minimum;
  const eligible = !short;

  async function send() {
    if (!eligible) return;
    const response = await fetch("/clips", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recording, start, seconds }),
    });
    if (!response.ok) throw new Error("Export failed");
  }

  return { recording, start, seconds, short, eligible, send };
}
