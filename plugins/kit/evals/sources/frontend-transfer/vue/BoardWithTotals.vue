<script setup lang="ts">
import { computed } from "vue";
import Button from "./Button.vue";
import LoomStation from "./LoomStation.vue";
import { boardOrders } from "./batch";
import { useStation } from "./useStation";

const stations = {
  birch: useStation("Birch", "wool"),
  ash: useStation("Ash", "wool"),
  elm: useStation("Elm", "linen"),
};
const batch = computed(() => boardOrders(stations));
</script>

<template>
  <h1>Weaving studio</h1>
  <LoomStation :station="stations.birch" />
  <LoomStation :station="stations.ash" />
  <LoomStation :station="stations.elm" />
  <p>All looms · {{ batch.metres }} m · Skeins {{ batch.skeins }}</p>
  <Button label="Order all" @click="batch.orderAll" />
</template>
