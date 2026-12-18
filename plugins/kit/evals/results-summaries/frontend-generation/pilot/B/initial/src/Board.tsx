import { Button } from "./Button";
import { useYarnOrder } from "./useYarnOrder";

export function Board() {
  const birch = useYarnOrder("Birch");
  const ash = useYarnOrder("Ash");
  const elm = useYarnOrder("Elm");

  return (
    <>
      <h1>Weaving studio</h1>
      <fieldset>
        <legend>Birch · {birch.yarn}</legend>
        <p aria-live="polite">{birch.summary}</p>
        <Button label="Add Birch" onClick={birch.add} />{" "}
        <Button label="Order Birch" onClick={birch.order} />{" "}
        <output>{birch.message}</output>
      </fieldset>
      <fieldset>
        <legend>Ash · {ash.yarn}</legend>
        <p aria-live="polite">{ash.summary}</p>
        <Button label="Add Ash" onClick={ash.add} />{" "}
        <Button label="Order Ash" onClick={ash.order} />{" "}
        <output>{ash.message}</output>
      </fieldset>
      <fieldset>
        <legend>Elm · {elm.yarn}</legend>
        <p aria-live="polite">{elm.summary}</p>
        <Button label="Add Elm" onClick={elm.add} />{" "}
        <Button label="Order Elm" onClick={elm.order} />{" "}
        <output>{elm.message}</output>
      </fieldset>
    </>
  );
}
