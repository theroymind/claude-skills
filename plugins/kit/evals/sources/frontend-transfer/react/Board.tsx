import { LoomStation } from "./LoomStation";

export function Board() {
  return (
    <>
      <h1>Weaving studio</h1>
      <LoomStation loom="Birch" yarn="wool" />
      <LoomStation loom="Ash" yarn="wool" />
      <LoomStation loom="Elm" yarn="linen" />
    </>
  );
}
