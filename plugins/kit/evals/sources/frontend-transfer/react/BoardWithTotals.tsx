import { Button } from "./Button";
import { LoomStation } from "./LoomStation";
import { boardOrders } from "./batch";
import { useStation } from "./useStation";

export function Board() {
  const stations = {
    birch: useStation("Birch", "wool"),
    ash: useStation("Ash", "wool"),
    elm: useStation("Elm", "linen"),
  };
  const batch = boardOrders(stations);

  return (
    <>
      <h1>Weaving studio</h1>
      <LoomStation station={stations.birch} />
      <LoomStation station={stations.ash} />
      <LoomStation station={stations.elm} />
      <p>All looms · {batch.metres} m · Skeins {batch.skeins}</p>
      <Button label="Order all" onClick={batch.orderAll} />
    </>
  );
}
