import { Button } from "./Button";
import { useStation } from "./useStation";

export function BirchStation() {
  const station = useStation("Birch", "wool");
  return (
    <section>
      <Button label="Order Birch" onClick={station.order} />
      <p aria-live="polite">Birch · {station.metres} m · Skeins {station.skeins}</p>
      <Button label="Add Birch" onClick={station.add} />
    </section>
  );
}
