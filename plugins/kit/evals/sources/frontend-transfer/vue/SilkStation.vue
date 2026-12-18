<script setup lang="ts">
import { computed, ref } from "vue";
import Button from "./Button.vue";
import { submit } from "./orders";

const metres = ref(1);
const spools = computed(() => Math.ceil(metres.value / 3) + 1);
function order() {
  return submit({ loom: "Oak", metres: metres.value, spools: spools.value });
}
</script>

<template>
  <section>
    <p aria-live="polite">Oak · {{ metres }} m · Spools {{ spools }}</p>
    <Button label="Add Oak" @click="metres++" />
    <Button label="Order Oak" @click="order" />
  </section>
</template>
