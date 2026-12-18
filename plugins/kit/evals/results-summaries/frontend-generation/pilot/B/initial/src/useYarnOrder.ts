import { useRef, useState } from "react";

const yarnByLoom = { Birch: "wool", Ash: "wool", Elm: "linen" } as const;
type Loom = keyof typeof yarnByLoom;

const metresPerSkein = { wool: 2, linen: 1 };

function skeinsNeeded(loom: Loom, metres: number) {
  return Math.ceil(metres / metresPerSkein[yarnByLoom[loom]]);
}

export function useYarnOrder(loom: Loom) {
  const [metres, setMetres] = useState(1);
  const [message, setMessage] = useState("");
  const latestOrder = useRef(0);
  const skeins = skeinsNeeded(loom, metres);

  function add() {
    setMetres(current => current + 1);
  }

  async function order() {
    const id = ++latestOrder.current;
    setMessage(`Ordering ${metres} m…`);
    try {
      const response = await fetch("/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loom, metres, skeins }),
      });
      if (!response.ok) throw new Error("Order failed");
      if (id === latestOrder.current) setMessage(`Ordered ${metres} m.`);
    } catch {
      if (id === latestOrder.current) setMessage(`Could not confirm order for ${metres} m.`);
    }
  }

  return {
    yarn: yarnByLoom[loom],
    summary: `${loom} · ${metres} m · Skeins ${skeins}`,
    message,
    add,
    order,
  };
}
