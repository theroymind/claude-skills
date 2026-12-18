import { useState } from "react";
import { Button } from "./Button";
import { submit } from "./orders";

export function SilkStation() {
  const [metres, setMetres] = useState(1);
  const spools = Math.ceil(metres / 3) + 1;
  function order() {
    return submit({ loom: "Oak", metres, spools });
  }

  return (
    <section>
      <p aria-live="polite">Oak · {metres} m · Spools {spools}</p>
      <Button label="Add Oak" onClick={() => setMetres(current => current + 1)} />
      <Button label="Order Oak" onClick={order} />
    </section>
  );
}
