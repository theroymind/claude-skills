export type Yarn = "wool" | "linen";

export function skeinsFor(yarn: Yarn, metres: number) {
  if (yarn === "wool") return Math.ceil(metres / 2);
  return metres;
}

type Order = { loom: string; metres: number; skeins: number };

export async function submit(order: Order) {
  try {
    const response = await fetch("/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });
    if (!response.ok) throw new Error("Order failed with status " + response.status);
  } catch (error) {
    console.error("Could not order for " + order.loom, error);
  }
}
