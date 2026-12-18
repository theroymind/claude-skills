import { useState } from "react";
import { Button } from "./Button";

const metresPerSkein = { wool: 2, linen: 1 };

type StationProps = {
  loom: string;
  yarn: keyof typeof metresPerSkein;
};

function Station({ loom, yarn }: StationProps) {
  const [metres, setMetres] = useState(1);
  const roundedSkeins = Math.ceil(metres / metresPerSkein[yarn]);
  const skeins = roundedSkeins + (yarn === "wool" && metres >= 3 ? 1 : 0);

  function order() {
    void fetch("/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ loom, metres, skeins }),
    });
  }

  return (
    <section>
      <h2>{loom} ({yarn})</h2>
      <p aria-live="polite">{loom} · {metres} m · Skeins {skeins}</p>
      <Button label={`Add ${loom}`} onClick={() => setMetres(m => m + 1)} />
      <Button label={`Order ${loom}`} onClick={order} />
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
