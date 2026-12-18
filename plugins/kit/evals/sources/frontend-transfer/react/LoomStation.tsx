import { Button } from "./Button";
import type { Yarn } from "./orders";
import { useStation } from "./useStation";

type Props = { loom: string; yarn: Yarn };

export function LoomStation({ loom, yarn }: Props) {
  const station = useStation(loom, yarn);
  return (
    <section>
      <p aria-live="polite">{station.loom} · {station.metres} m · Skeins {station.skeins}</p>
      <Button label={`Add ${station.loom}`} onClick={station.add} />
      <Button label={`Order ${station.loom}`} onClick={station.order} />
    </section>
  );
}
