import { Button } from "./Button";
import { LoomStation } from "./LoomStation";
import { useStation } from "./useStation";

export function Board() {
  const birch = useStation("Birch", "wool");
  const ash = useStation("Ash", "wool");
  const elm = useStation("Elm", "linen");

  return (
    <>
      <h1>Weaving studio</h1>
      <div>
        <Button label="Order Birch" onClick={birch.order} />
        <Button label="Order Ash" onClick={ash.order} />
        <Button label="Order Elm" onClick={elm.order} />
      </div>
      <LoomStation station={birch} />
      <LoomStation station={ash} />
      <LoomStation station={elm} />
    </>
  );
}
