import { useState } from "react";
import { Button } from "./Button";

type StationProps = { loom: string; yarn: "wool" | "linen" };

function skeinsFor(yarn: StationProps["yarn"], metres: number) {
  if (yarn === "wool") return Math.ceil(metres / 2);
  return metres;
}

function useOrder(loom: string, metres: number, skeins: number) {
  const [isPending, setPending] = useState(false);
  const [hasFailed, setFailed] = useState(false);

  async function order() {
    if (isPending) return;
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch("/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loom, metres, skeins }),
      });
      setFailed(!response.ok);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return { order, isPending, hasFailed };
}

function Station({ loom, yarn }: StationProps) {
  const [metres, setMetres] = useState(1);
  const skeins = skeinsFor(yarn, metres);
  const { order, isPending, hasFailed } = useOrder(loom, metres, skeins);

  return (
    <section>
      <p aria-live="polite">{loom} · {metres} m · Skeins {skeins}</p>
      <Button label={`Add ${loom}`} onClick={() => setMetres(metres + 1)} />
      <Button label={`Order ${loom}`} disabled={isPending} onClick={order} />
      {hasFailed && <p role="alert">Order failed. Try again.</p>}
    </section>
  );
}

export function Board() {
  return (
    <>
      <h1>Weaving studio</h1>
      <Station loom="Birch" yarn="wool" />
      <Station loom="Ash" yarn="wool" />
      <Station loom="Elm" yarn="linen" />
    </>
  );
}
