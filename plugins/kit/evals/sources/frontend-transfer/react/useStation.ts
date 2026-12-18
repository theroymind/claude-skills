import { useState } from "react";
import { skeinsFor, submit, type Yarn } from "./orders";

export function useStation(loom: string, yarn: Yarn) {
  const [metres, setMetres] = useState(1);
  const skeins = skeinsFor(yarn, metres);

  function add() {
    setMetres(current => current + 1);
  }

  function order() {
    return submit({ loom, metres, skeins });
  }

  return { loom, metres, skeins, add, order };
}
