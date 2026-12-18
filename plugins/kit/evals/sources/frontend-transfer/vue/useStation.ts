import { computed, reactive, ref } from "vue";
import { skeinsFor, submit, type Yarn } from "./orders";

export function useStation(loom: string, yarn: Yarn) {
  const metres = ref(1);
  const skeins = computed(() => skeinsFor(yarn, metres.value));

  function add() {
    metres.value++;
  }

  function order() {
    return submit({ loom, metres: metres.value, skeins: skeins.value });
  }

  return reactive({ loom, metres, skeins, add, order });
}
